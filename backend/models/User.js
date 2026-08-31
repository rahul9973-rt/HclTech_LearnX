const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  name: String,
  level: { type: String, enum: ['None', 'Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'None' },
  confidence: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  source: { type: String, default: 'self-reported' }, // 'self-reported', 'assessed', 'inferred'
  lastUpdated: { type: Date, default: Date.now }
}, { _id: false });

const learningItemSchema = new mongoose.Schema({
  title: String,
  type: { type: String, enum: ['course', 'book', 'tutorial', 'certification', 'project', 'subject', 'topic'], default: 'course' },
  status: { type: String, enum: ['completed', 'in-progress', 'abandoned', 'partial'], default: 'completed' },
  completedAt: Date,
  notes: String
}, { _id: false });

const userSchema = new mongoose.Schema({
  // Auth
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },

  // Stable Profile
  name: String,
  preferredName: String,
  educationOrRole: String, // e.g. "Final year CS student" or "Backend developer"

  // Goal
  activeGoal: {
    title: String,           // e.g. "AI Engineer"
    description: String,     // The full goal statement
    motivation: String,      // Why they want it
    timeline: String,        // e.g. "18 months"
    type: { type: String, enum: ['career', 'learning', 'project', 'exploratory'], default: 'learning' }
  },
  previousGoals: [{
    title: String,
    description: String,
    changedAt: { type: Date, default: Date.now },
    reason: String
  }],

  // Skills
  skills: [skillSchema],

  // Learning History
  learningHistory: [learningItemSchema],
  topicsStudiedButUncertain: [String], // Topics studied but not confident in

  // Learning Preferences
  preferences: {
    learningStyle: [String],    // ['videos', 'projects', 'reading', 'exercises', 'interactive']
    explanationLength: { type: String, enum: ['short', 'medium', 'detailed'], default: 'medium' },
    sessionLength: String,      // '30 mins', '1 hour', etc.
    hoursPerWeek: Number,
    difficulty: { type: String, enum: ['easy', 'moderate', 'challenging'], default: 'moderate' },
    theoryVsPractical: { type: String, enum: ['theory-heavy', 'balanced', 'practical-heavy'], default: 'balanced' }
  },

  // Constraints
  constraints: {
    budget: { type: String, enum: ['free-only', 'mixed', 'paid-ok'], default: 'mixed' },
    language: { type: String, default: 'English' },
    schedule: String // e.g. "weekdays evenings only"
  },

  // Behavioral Memory (only stored with evidence)
  behavioralTraits: [{
    trait: String,           // e.g. "Prefers practical examples"
    confidence: { type: String, enum: ['low', 'medium', 'high'] },
    source: String,          // How it was inferred
    firstObserved: { type: Date, default: Date.now },
    lastConfirmed: { type: Date, default: Date.now }
  }],

  // Feedback patterns
  feedbackPatterns: [{
    type: { type: String }, // 'too_theoretical', 'too_easy', 'too_difficult', 'format_dislike', etc.
    resource: String,
    count: { type: Number, default: 1 }
  }],

  // Struggles (concepts repeatedly causing issues)
  struggles: [{
    topic: String,
    count: { type: Number, default: 1 },
    lastOccurred: { type: Date, default: Date.now },
    resolved: { type: Boolean, default: false }
  }],

  // Emotional state / signals (session level, not stored long-term)
  // Onboarding
  onboarded: { type: Boolean, default: false },

  // Timestamps
  createdAt: { type: Date, default: Date.now },
  lastActiveAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
