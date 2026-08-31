const mongoose = require('mongoose');

// Each memory is a structured fact about the learner
const memorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

  fact: { type: String, required: true },      // The actual remembered fact
  category: {
    type: String,
    enum: [
      'goal',           // Career/learning goals
      'skill',          // Skill levels and experience
      'preference',     // Learning style preferences
      'history',        // What they've completed/studied
      'struggle',       // Repeated difficulty areas
      'constraint',     // Time, budget, schedule
      'project',        // Projects they've built/mentioned
      'feedback',       // Feedback on resources
      'behavior',       // Observed behavioral patterns
      'personal',       // Background info (education, role)
      'progress',       // Current progress in learning path
      'event'           // Important events (changed goal, completed milestone)
    ],
    required: true
  },

  confidence: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },

  source: {
    type: String,
    enum: ['onboarding', 'conversation', 'assessment', 'inferred', 'self-reported'],
    default: 'conversation'
  },

  isActive: { type: Boolean, default: true },  // false if superseded by newer info

  tags: [String], // for retrieval — e.g. ['python', 'skill', 'ml']

  createdAt: { type: Date, default: Date.now },
  lastConfirmedAt: { type: Date, default: Date.now }
});

// Index for fast user-specific retrieval
memorySchema.index({ userId: 1, category: 1, isActive: 1 });
memorySchema.index({ userId: 1, tags: 1 });

module.exports = mongoose.model('Memory', memorySchema);
