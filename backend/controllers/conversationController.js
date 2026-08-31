const Conversation = require('../models/Conversation');
const User = require('../models/User');

// List all conversations for a user (titles only, no messages)
exports.listConversations = async (req, res) => {
  try {
    const { userId } = req.params;
    const convos = await Conversation.find({ userId })
      .sort({ updatedAt: -1 })
      .select('title createdAt updatedAt messages')
      .lean();

    // Return id, title, date, and a preview of the last message
    const result = convos.map(c => ({
      id: c._id,
      title: c.title,
      preview: c.messages.length > 1
        ? c.messages[c.messages.length - 1].text.slice(0, 60) + (c.messages[c.messages.length - 1].text.length > 60 ? '...' : '')
        : '',
      messageCount: c.messages.length,
      updatedAt: c.updatedAt,
      createdAt: c.createdAt
    }));

    res.json({ conversations: result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get full messages for a single conversation
exports.getConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const convo = await Conversation.findById(conversationId).lean();
    if (!convo) return res.status(404).json({ error: 'Conversation not found' });
    res.json({ conversation: convo });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create a new empty conversation
exports.createConversation = async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId is required' });
    const convo = await Conversation.create({ userId, messages: [] });
    res.json({ conversation: { id: convo._id, title: convo.title, messages: [], createdAt: convo.createdAt } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Rename a conversation
exports.renameConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { title } = req.body;
    if (!title?.trim()) return res.status(400).json({ error: 'Title is required' });
    const convo = await Conversation.findByIdAndUpdate(
      conversationId,
      { title: title.trim(), updatedAt: new Date() },
      { new: true }
    );
    if (!convo) return res.status(404).json({ error: 'Conversation not found' });
    res.json({ id: convo._id, title: convo.title });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete a conversation
exports.deleteConversation = async (req, res) => {
  try {
    const { conversationId } = req.params;
    await Conversation.findByIdAndDelete(conversationId);
    res.json({ message: 'Conversation deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
