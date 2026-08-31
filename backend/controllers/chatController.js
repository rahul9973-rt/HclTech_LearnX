const { GoogleGenerativeAI } = require('@google/generative-ai');
const User = require('../models/User');
const Chat = require('../models/Chat');
const LearningPathModel = require('../models/LearningPath');
const Memory = require('../models/Memory');
const Conversation = require('../models/Conversation');

const genAI = process.env.GEMINI_API_KEY ? new GoogleGenerativeAI(process.env.GEMINI_API_KEY) : null;

// ─────────────────────────────────────────────
// Build a concise, relevant learner profile summary
// ─────────────────────────────────────────────
function buildLearnerContext(user, memories) {
  const lines = [];

  // Name & background
  if (user.preferredName || user.name) {
    lines.push(`Learner name: ${user.preferredName || user.name}`);
  }
  if (user.educationOrRole) {
    lines.push(`Background: ${user.educationOrRole}`);
  }

  // Active goal
  if (user.activeGoal?.title) {
    lines.push(`\nActive goal: ${user.activeGoal.title}`);
    if (user.activeGoal.description) lines.push(`Goal detail: ${user.activeGoal.description}`);
    if (user.activeGoal.motivation) lines.push(`Motivation: ${user.activeGoal.motivation}`);
    if (user.activeGoal.timeline) lines.push(`Timeline: ${user.activeGoal.timeline}`);
  }

  // Skills
  if (user.skills?.length > 0) {
    lines.push('\nSkills:');
    user.skills.forEach(s => {
      const conf = s.source === 'self-reported' ? ' (self-reported)' : '';
      lines.push(`  - ${s.name}: ${s.level}${conf}`);
    });
  }

  // Learning history
  const completed = user.learningHistory?.filter(h => h.status === 'completed') || [];
  const inProgress = user.learningHistory?.filter(h => h.status === 'in-progress') || [];
  if (completed.length > 0) {
    lines.push('\nCompleted:');
    completed.forEach(h => lines.push(`  - ${h.title} (${h.type})`));
  }
  if (inProgress.length > 0) {
    lines.push('\nCurrently studying:');
    inProgress.forEach(h => lines.push(`  - ${h.title}`));
  }
  if (user.topicsStudiedButUncertain?.length > 0) {
    lines.push('\nStudied but not confident in:');
    user.topicsStudiedButUncertain.forEach(t => lines.push(`  - ${t}`));
  }

  // Struggles
  const activeStruggles = user.struggles?.filter(s => !s.resolved) || [];
  if (activeStruggles.length > 0) {
    lines.push('\nRepeated struggles:');
    activeStruggles.forEach(s => lines.push(`  - ${s.topic} (mentioned ${s.count}x)`));
  }

  // Preferences
  if (user.preferences) {
    const p = user.preferences;
    const prefParts = [];
    if (p.learningStyle?.length) prefParts.push(`style: ${p.learningStyle.join(', ')}`);
    if (p.hoursPerWeek) prefParts.push(`${p.hoursPerWeek} hrs/week available`);
    if (p.explanationLength) prefParts.push(`prefers ${p.explanationLength} explanations`);
    if (p.theoryVsPractical) prefParts.push(p.theoryVsPractical);
    if (prefParts.length) lines.push(`\nPreferences: ${prefParts.join(' | ')}`);
  }

  // Constraints
  if (user.constraints?.budget === 'free-only') {
    lines.push('Constraint: Prefers free resources only');
  }
  if (user.constraints?.schedule) {
    lines.push(`Schedule constraint: ${user.constraints.schedule}`);
  }

  // Behavioral traits (high-confidence only)
  const highConfTraits = user.behavioralTraits?.filter(t => t.confidence !== 'low') || [];
  if (highConfTraits.length > 0) {
    lines.push('\nObserved behavior:');
    highConfTraits.forEach(t => lines.push(`  - ${t.trait}`));
  }

  // Relevant memories (recent, high-confidence, active)
  if (memories?.length > 0) {
    lines.push('\nAdditional context from memory:');
    memories.forEach(m => lines.push(`  - [${m.category}] ${m.fact}`));
  }

  return lines.join('\n');
}

// ─────────────────────────────────────────────
// Extract new learner facts from the conversation using AI
// ─────────────────────────────────────────────
async function extractAndSaveFacts(userId, message, aiReply, model) {
  try {
    const extractPrompt = `
You are a fact extractor for a learning assistant system.
Analyze this learner message and identify NEW, USEFUL facts about the learner that should be remembered.

Learner said: "${message}"

Extract ONLY concrete, useful facts about the learner (not general statements).
Facts should relate to: goals, skills, learning history, preferences, constraints, projects, struggles, background.

Return a JSON array of facts. Each fact should be:
{
  "fact": "string describing what we learned",
  "category": one of ["goal", "skill", "preference", "history", "struggle", "constraint", "project", "feedback", "personal"],
  "confidence": "low" | "medium" | "high",
  "tags": ["relevant", "keywords"]
}

Return [] if no meaningful new facts are present.
Return ONLY valid JSON, no markdown, no explanation.
`;

    const result = await model.generateContent(extractPrompt);
    const raw = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();

    let facts = [];
    try { facts = JSON.parse(raw); } catch { return; }

    if (!Array.isArray(facts) || facts.length === 0) return;

    // Save to Memory collection
    const memoryDocs = facts.map(f => ({
      userId,
      fact: f.fact,
      category: f.category || 'personal',
      confidence: f.confidence || 'medium',
      source: 'conversation',
      tags: f.tags || [],
      isActive: true
    }));

    await Memory.insertMany(memoryDocs);

    // Also try to update structured user profile from inferred facts
    await updateUserProfileFromFacts(userId, facts);

  } catch (err) {
    // Non-critical — just log
    console.error('Memory extraction error:', err.message);
  }
}

// ─────────────────────────────────────────────
// Update structured User fields based on extracted facts
// ─────────────────────────────────────────────
async function updateUserProfileFromFacts(userId, facts) {
  const user = await User.findById(userId);
  if (!user) return;

  let changed = false;

  for (const f of facts) {
    // Detect goal changes
    if (f.category === 'goal' && f.confidence !== 'low') {
      const factLower = f.fact.toLowerCase();
      const changeKeywords = ['changed', 'now want', 'switched', 'instead', 'no longer', 'decided to'];
      if (changeKeywords.some(k => factLower.includes(k))) {
        // Archive old goal
        if (user.activeGoal?.title) {
          user.previousGoals = user.previousGoals || [];
          user.previousGoals.push({ ...user.activeGoal.toObject(), changedAt: new Date(), reason: f.fact });
        }
        // Update active goal (partial — full override only if clear)
        user.activeGoal = user.activeGoal || {};
        user.activeGoal.description = f.fact;
        changed = true;
      }
    }

    // Detect time constraint
    if (f.category === 'constraint' && f.fact.toLowerCase().includes('hour')) {
      const match = f.fact.match(/(\d+)/);
      if (match) {
        user.preferences = user.preferences || {};
        user.preferences.hoursPerWeek = parseInt(match[1]);
        changed = true;
      }
    }

    // Detect learning style preference
    if (f.category === 'preference') {
      const fl = f.fact.toLowerCase();
      const stylesMap = {
        'video': 'videos', 'watch': 'videos',
        'project': 'projects', 'build': 'projects', 'hands-on': 'projects',
        'read': 'reading', 'book': 'reading',
        'exercise': 'exercises', 'practice': 'exercises',
        'quiz': 'quizzes'
      };
      let matchedStyle = null;
      for (const [keyword, style] of Object.entries(stylesMap)) {
        if (fl.includes(keyword)) { matchedStyle = style; break; }
      }
      if (matchedStyle) {
        user.preferences = user.preferences || {};
        user.preferences.learningStyle = user.preferences.learningStyle || [];
        if (!user.preferences.learningStyle.includes(matchedStyle)) {
          user.preferences.learningStyle.push(matchedStyle);
          changed = true;
        }
      }
    }

    // Detect project mentions
    if (f.category === 'project' && f.confidence !== 'low') {
      user.learningHistory = user.learningHistory || [];
      const alreadyExists = user.learningHistory.some(h => h.title === f.fact && h.type === 'project');
      if (!alreadyExists) {
        user.learningHistory.push({ title: f.fact, type: 'project', status: 'completed' });
        changed = true;
      }
    }

    // Detect struggle
    if (f.category === 'struggle') {
      user.struggles = user.struggles || [];
      const existing = user.struggles.find(s => s.topic.toLowerCase() === f.fact.toLowerCase());
      if (existing) {
        existing.count += 1;
        existing.lastOccurred = new Date();
      } else {
        user.struggles.push({ topic: f.fact, count: 1 });
      }
      changed = true;
    }

    // Detect background/education
    if (f.category === 'personal' && !user.educationOrRole && f.confidence === 'high') {
      user.educationOrRole = f.fact;
      changed = true;
    }
  }

  if (changed) {
    user.lastActiveAt = new Date();
    await user.save();
  }
}

// ─────────────────────────────────────────────
// Retrieve relevant memories for the current question
// ─────────────────────────────────────────────
async function getRelevantMemories(userId, message) {
  // Pull all active memories for this user (capped at 50, most recent first)
  const memories = await Memory.find({ userId, isActive: true })
    .sort({ lastConfirmedAt: -1 })
    .limit(50);

  if (memories.length === 0) return [];

  // Simple keyword relevance filter — return top 10 most relevant
  const words = message.toLowerCase().split(/\s+/);
  const scored = memories.map(m => {
    const factLower = m.fact.toLowerCase();
    const tagMatch = m.tags.some(t => words.includes(t.toLowerCase()));
    const factMatch = words.filter(w => w.length > 3 && factLower.includes(w)).length;
    const catPriority = ['goal', 'skill', 'struggle', 'preference'].includes(m.category) ? 2 : 1;
    return { mem: m, score: (tagMatch ? 3 : 0) + factMatch + catPriority };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(s => s.mem);
}

// ─────────────────────────────────────────────
// Build the recent chat context (last N messages, not everything)
// ─────────────────────────────────────────────
function buildRecentChatContext(chatHistory, limit = 8) {
  return chatHistory.slice(-limit).map(m =>
    `${m.role === 'user' ? 'Learner' : 'Mentor'}: ${m.text}`
  ).join('\n');
}

// ─────────────────────────────────────────────
// MAIN CHAT HANDLER
// ─────────────────────────────────────────────
exports.handleChat = async (req, res) => {
  const { userId, message, conversationId } = req.body;

  if (!message?.trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // Fetch the authenticated user's full profile
  let user = null;
  if (userId) {
    user = await User.findById(userId);
    if (user) user.lastActiveAt = new Date();
  }

  // ── Conversation management ──
  let convo = null;
  if (user) {
    if (conversationId) {
      convo = await Conversation.findOne({ _id: conversationId, userId: user._id });
    }
    if (!convo) {
      // Create a new conversation
      convo = await Conversation.create({ userId: user._id, messages: [] });
    }
    // Save user message
    convo.messages.push({ role: 'user', text: message });
  }

  let responseText = '';
  let learningPath = null;

  try {
    if (genAI) {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

      // Use conversation history from DB (the real source of truth), not frontend state
      const chatHistory = convo ? convo.messages.slice(0, -1).map(m => ({ role: m.role, text: m.text })) : [];

      // Pull relevant memories for this query
      const relevantMemories = user ? await getRelevantMemories(user._id, message) : [];

      // Build focused learner context
      const learnerContext = user ? buildLearnerContext(user, relevantMemories) : 'No learner profile available yet.';

      // Recent conversation (last 8 messages from actual DB history)
      const recentChat = buildRecentChatContext(chatHistory);

      // Detect if a learning path is being requested
      const msgLower = message.toLowerCase();
      const wantsPath = msgLower.includes('roadmap') || 
        msgLower.includes('learning path') ||
        (msgLower.includes('generate') && msgLower.includes('path')) ||
        (msgLower.includes('create') && msgLower.includes('path')) ||
        msgLower.includes('what should i learn') || 
        msgLower.includes('where do i start') ||
        msgLower.includes('how do i become') || 
        msgLower.includes('plan for me');

      if (wantsPath && user) {
        // ── PATH GENERATION ──
        const pathPrompt = `
You are an expert learning mentor. Generate a personalized, detailed learning roadmap for this specific learner.

LEARNER PROFILE:
${learnerContext}

LEARNER REQUEST: ${message}

INSTRUCTIONS:
- The path must be highly personalized to this specific learner's background, skills, goals, time, and preferences
- Do NOT include skills they've already mastered
- Respect their time constraints (hours/week)
- Match their learning style preference
- Each milestone should have a clear purpose and prerequisite check
- Return ONLY valid JSON with this exact structure:

{
  "title": "Path title personalized to their goal",
  "description": "2-sentence personalized description mentioning their specific situation",
  "milestones": [
    {
      "id": 1,
      "title": "Stage title",
      "status": "in-progress",
      "objective": "What they will achieve in this stage",
      "estimatedWeeks": 2,
      "courses": [
        {
          "id": 1,
          "name": "Resource name",
          "duration": "X weeks",
          "reason": "Why this specific resource for THIS learner"
        }
      ]
    }
  ]
}

First milestone status is "in-progress", rest are "locked".
Provide 4-6 milestones. Only valid JSON, no markdown.
`;
        const result = await model.generateContent(pathPrompt);
        const raw = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();

        try {
          learningPath = JSON.parse(raw);
          responseText = `I've put together a roadmap based on where you're starting from and what you're aiming for. Head to the Learning Path tab to see the full breakdown. Want me to walk you through the thinking behind it?`;
        } catch {
          responseText = `I ran into a formatting issue generating the path. Let me describe it instead: Based on your background and ${user.activeGoal?.title || 'goal'}, you should start with strengthening your foundations, then move progressively through the core skills needed. Ask me to try again or describe what you want to build first.`;
        }

      } else {
        // ── CONVERSATIONAL RESPONSE ──
        const systemPrompt = `
You are Buddy, a personal AI learning mentor — warm, intelligent, direct, and genuinely helpful.

Your name is Buddy. If someone asks who you are, say you're Buddy, their personal learning mentor built into Pathfinder.

Your role is to feel like a knowledgeable mentor who KNOWS this specific learner well, not a generic AI chatbot.

LEARNER PROFILE:
${learnerContext}

RECENT CONVERSATION:
${recentChat}

BEHAVIORAL RULES:
- Never say "Certainly!", "Absolutely!", "Great question!", "That's fantastic!", "As an AI..."
- Never be overly formal. Speak like a trusted mentor, not a customer service bot.
- Be concise unless they ask for detail. Match their communication style.
- If they're frustrated, acknowledge it briefly and redirect practically.
- Never shame them. Never say something is "basic" or that they "should know this."
- Use their actual profile information naturally in responses (don't just mention their name).
- If they mention something new about themselves (skills, projects, goals, struggles), acknowledge it naturally.
- If they ask a question that you can answer using their profile (e.g. "what should I learn next"), use that profile information.
- Do NOT repeat questions they've already answered in their profile.
- If time constraints exist, factor them into recommendations.
- Recommend at most 1-2 resources, not a list of 15.
- Always explain WHY a recommendation fits THIS learner specifically.
- If you detect a change in their goal, acknowledge it and ask if they want to update their path.

LEARNER'S CURRENT MESSAGE: ${message}

Respond naturally and helpfully as their personal mentor.
`;

        const result = await model.generateContent(systemPrompt);
        responseText = result.response.text();
      }

      // Extract and save new facts from this message (async, non-blocking)
      if (user) {
        extractAndSaveFacts(user._id, message, responseText, model).catch(() => {});
      }

    } else {
      // No API key — mock response
      responseText = `I'm currently running without an AI connection. Based on your profile, I can see you're working towards ${user?.activeGoal?.title || 'your goal'}. Make sure the GEMINI_API_KEY is set in your .env file to get real AI responses.`;
    }
  } catch (error) {
    console.error('Chat error:', error);
    responseText = `I hit an issue processing that. If this keeps happening, check the server logs. Let's try a different approach — what exactly are you trying to figure out?`;
  }

  // Save learning path if generated
  if (learningPath && user) {
    const newPath = new LearningPathModel({
      userId: user._id,
      title: learningPath.title,
      description: learningPath.description,
      milestones: learningPath.milestones
    });
    await newPath.save();
  }

  // Save AI reply to conversation + auto-title on first exchange
  if (user && convo && responseText) {
    convo.messages.push({ role: 'ai', text: responseText });
    convo.updatedAt = new Date();

    // Auto-generate title from first user message (only once)
    if (convo.title === 'New Chat' && convo.messages.length >= 2) {
      // Use first 6 words of the first user message as title
      const firstUserMsg = convo.messages.find(m => m.role === 'user')?.text || '';
      convo.title = firstUserMsg.split(' ').slice(0, 6).join(' ');
      if (firstUserMsg.length > convo.title.length) convo.title += '...';
    }

    await convo.save();
    await user.save();
  }

  res.json({ reply: responseText, learningPath, conversationId: convo?._id });
};

// ─────────────────────────────────────────────
// GET learner's memory summary (for transparency view)
// ─────────────────────────────────────────────
exports.getMemorySummary = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const memories = await Memory.find({ userId, isActive: true }).sort({ createdAt: -1 }).limit(100);

    res.json({
      profile: {
        name: user.preferredName || user.name,
        educationOrRole: user.educationOrRole,
        activeGoal: user.activeGoal,
        skills: user.skills,
        preferences: user.preferences,
        constraints: user.constraints,
        learningHistory: user.learningHistory,
        struggles: user.struggles,
        behavioralTraits: user.behavioralTraits
      },
      memories: memories.map(m => ({
        id: m._id,
        fact: m.fact,
        category: m.category,
        confidence: m.confidence,
        createdAt: m.createdAt
      }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// ─────────────────────────────────────────────
// DELETE a specific memory
// ─────────────────────────────────────────────
exports.deleteMemory = async (req, res) => {
  try {
    const { memoryId } = req.params;
    await Memory.findByIdAndUpdate(memoryId, { isActive: false });
    res.json({ message: 'Memory removed' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
