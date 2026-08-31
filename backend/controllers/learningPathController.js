const LearningPathModel = require('../models/LearningPath');

// Get all learning paths for a user
exports.getLearningPaths = async (req, res) => {
  try {
    const { userId } = req.params;
    const paths = await LearningPathModel.find({ userId }).sort({ createdAt: -1 }).lean();
    
    // Map _id to id and format dates for frontend
    const formatted = paths.map(p => ({
      id: p._id,
      title: p.title,
      description: p.description,
      milestones: p.milestones,
      createdAt: p.createdAt ? new Date(p.createdAt).toLocaleDateString() : 'Unknown date'
    }));

    res.json({ paths: formatted });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete a learning path
exports.deleteLearningPath = async (req, res) => {
  try {
    const { pathId } = req.params;
    await LearningPathModel.findByIdAndDelete(pathId);
    res.json({ message: 'Path deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
