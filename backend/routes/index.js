const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const chatController = require('../controllers/chatController');
const conversationController = require('../controllers/conversationController');
const learningPathController = require('../controllers/learningPathController');

// Auth
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.post('/user/onboard', authController.onboard);

// Chat
router.post('/chat', chatController.handleChat);

// Conversations (per-user chat history)
router.get('/conversations/:userId', conversationController.listConversations);
router.get('/conversation/:conversationId', conversationController.getConversation);
router.post('/conversations/new', conversationController.createConversation);
router.patch('/conversation/:conversationId/rename', conversationController.renameConversation);
router.delete('/conversation/:conversationId', conversationController.deleteConversation);

// Learning Paths
router.get('/learning-paths/:userId', learningPathController.getLearningPaths);
router.delete('/learning-path/:pathId', learningPathController.deleteLearningPath);

// Memory / transparency
router.get('/memory/:userId', chatController.getMemorySummary);
router.delete('/memory/:memoryId', chatController.deleteMemory);

module.exports = router;
