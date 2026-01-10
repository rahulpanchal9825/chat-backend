// backend/routes/userRoutes.js
const router = require('express').Router();
const { 
  getAllUsers, 
  sendFriendRequest, 
  updateFriendRequest, 
  getPendingRequests, 
  getFriends 
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

// Get all users with relationship status
router.get('/list', protect, getAllUsers);

// Friend request operations
router.post('/friend-request', protect, sendFriendRequest);
router.patch('/friend-request/:requestId', protect, updateFriendRequest);

// Get pending requests and friends
router.get('/pending-requests', protect, getPendingRequests);
router.get('/friends', protect, getFriends);

module.exports = router;
    