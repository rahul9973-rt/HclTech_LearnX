const User = require('../models/User');

exports.register = async (req, res) => {
  try {
    const { email, password, name } = req.body;
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ error: 'An account with this email already exists.' });

    const user = new User({ email, password, name, preferredName: name });
    await user.save();

    res.json({
      message: 'Account created successfully',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        onboarded: user.onboarded
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ error: 'No account found with that email. Please sign up first.' });
    }

    if (user.password !== password) {
      return res.status(400).json({ error: 'Incorrect password. Please try again.' });
    }

    user.lastActiveAt = new Date();
    await user.save();

    res.json({
      message: 'Welcome back!',
      user: {
        id: user._id,
        email: user.email,
        name: user.preferredName || user.name,
        onboarded: user.onboarded,
        activeGoal: user.activeGoal,
        skills: user.skills,
        preferences: user.preferences
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.onboard = async (req, res) => {
  try {
    const { userId, preferredName, educationOrRole, goal, motivation, timeline, skills, hoursPerWeek, learningStyle } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Update stable profile
    if (preferredName) user.preferredName = preferredName;
    if (educationOrRole) user.educationOrRole = educationOrRole;

    // Set active goal
    if (goal) {
      user.activeGoal = {
        title: goal,
        description: goal,
        motivation: motivation || '',
        timeline: timeline || '',
        type: 'career'
      };
      user.markModified('activeGoal');
    }

    // Initial skills (self-reported)
    if (skills?.length > 0) {
      user.skills = skills.map(s => ({
        name: s.name,
        level: s.level || 'Beginner',
        confidence: 'medium',
        source: 'self-reported'
      }));
      user.markModified('skills');
    }

    // Preferences
    user.preferences = {
      hoursPerWeek: hoursPerWeek || null,
      learningStyle: Array.isArray(learningStyle) ? learningStyle : (learningStyle ? [learningStyle] : []),
      explanationLength: 'medium',
      theoryVsPractical: 'balanced'
    };
    user.markModified('preferences');

    user.onboarded = true;
    user.lastActiveAt = new Date();
    await user.save();

    res.json({
      message: 'Profile set up successfully',
      user: {
        id: user._id,
        email: user.email,
        name: user.preferredName || user.name,
        onboarded: user.onboarded,
        activeGoal: user.activeGoal,
        skills: user.skills,
        preferences: user.preferences
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
