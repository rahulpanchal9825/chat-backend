// backend/controllers/userController.js
const User = require('../models/User');
const FriendRequest = require('../models/FriendRequest');

const asyncHandler = require('../utils/asyncHandler');

// Get all users with their relationship status to current user
exports.getAllUsers = asyncHandler(async (req, res) => {
  const currentUserId = req.user._id;
  const users = await User.find({ _id: { $ne: currentUserId } }).select('_id name email');
  
  // Get all friend requests involving current user
  const friendRequests = await FriendRequest.find({
    $or: [{ sender: currentUserId }, { receiver: currentUserId }]
  });
  
  // Map users with their relationship status
  const usersWithStatus = users.map(user => {
    const request = friendRequests.find(req => 
      (req.sender.toString() === user._id.toString()) || 
      (req.receiver.toString() === user._id.toString())
    );
    
    let status = 'none'; // no relationship
    if (request) {
      if (request.status === 'accepted') {
        status = 'friends';
      } else if (request.sender.toString() === currentUserId.toString()) {
        status = 'sent'; // current user sent request
      } else {
        status = 'received'; // current user received request
      }
    }
    
    return {
      _id: user._id,
      name: user.name,
      email: user.email,
      status
    };
  });
  
  res.json(usersWithStatus);
});

exports.sendFriendRequest = asyncHandler(async (req, res) => {
  const { receiverId } = req.body;
  const senderId = req.user._id;
  
  // Check if friend request already exists
  const existingRequest = await FriendRequest.findOne({
    $or: [
      { sender: senderId, receiver: receiverId },
      { sender: receiverId, receiver: senderId }
    ]
  });

  if (existingRequest) {
    return res.status(400).json({ message: 'Friend request already exists' });
  }

  // Create new friend request
  const friendRequest = await FriendRequest.create({
    sender: senderId,
    receiver: receiverId,
    status: 'pending'
  });

  res.status(201).json({ message: 'Friend request sent', friendRequest });
});

// Accept/Reject friend request (combined)
exports.updateFriendRequest = asyncHandler(async (req, res) => {
  console.log('updateFriendRequest called with:', {
    requestId: req.params.requestId,
    action: req.body.action,
    userId: req.user._id
  });
  
  const { requestId } = req.params;
  const { action } = req.body; // 'accept' or 'reject'
  const userId = req.user._id;
  
  const friendRequest = await FriendRequest.findOne({
    _id: requestId,
    receiver: userId,
    status: 'pending'
  });
  
  console.log('Found friend request:', friendRequest);
  
  if (!friendRequest) {
    console.log('Friend request not found');
    return res.status(404).json({ message: 'Friend request not found' });
  }
  
  friendRequest.status = action === 'accept' ? 'accepted' : 'rejected';
  await friendRequest.save();
  
  console.log('Updated friend request:', friendRequest);
  
  res.json({ message: `Friend request ${action}ed`, friendRequest });
});

// Get pending friend requests (received by current user)
exports.getPendingRequests = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  const pendingRequests = await FriendRequest.find({
    receiver: userId,
    status: 'pending'
  }).populate('sender', 'name email');
  
  res.json(pendingRequests);
});

// Get friends list
exports.getFriends = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  const friendRequests = await FriendRequest.find({
    $or: [{ sender: userId }, { receiver: userId }],
    status: 'accepted'
  })
  .populate('sender', 'name email')
  .populate('receiver', 'name email');
  
  const friends = friendRequests.map(request => {
    return request.sender._id.toString() === userId.toString() 
      ? request.receiver 
      : request.sender;
  });
  
  res.json(friends);
});

