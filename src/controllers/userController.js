// backend/controllers/userController.js
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
exports.getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find({ _id: { $ne: req.user._id } }).select('_id name');
  res.json(users);
});
