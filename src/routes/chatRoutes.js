const router = require('express').Router();
const {
  getOrCreateDirectConversation,
  getOrCreateProductConversation,
  getMessages,getUserDirectChats
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

router.post('/direct', protect, getOrCreateDirectConversation);
router.post('/product', protect, getOrCreateProductConversation);
router.get('/:conversationId/messages', protect, getMessages);
router.get("/direct/list", protect, getUserDirectChats);

module.exports = router;
