const Joi = require('joi');
const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// ensure a direct conversation exists between two users
exports.getOrCreateDirectConversation = asyncHandler(async (req, res) => {
  const schema = Joi.object({
    otherUserId: Joi.string().required()
  });

  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });

  const { otherUserId } = value;

  const participants = [req.user._id, otherUserId].sort();

  let convo = await Conversation.findOne({
    type: 'direct',
    participants: { $all: participants, $size: 2 }
  });

  if (!convo) {
    convo = await Conversation.create({
      type: 'direct',
      participants
    });
  }

  res.json(convo);
});

// ensure a product conversation exists for that product & user
exports.getOrCreateProductConversation = asyncHandler(async (req, res) => {
  const schema = Joi.object({
    productId: Joi.string().required()
  });

  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });

  const { productId } = value;

  let convo = await Conversation.findOne({
    type: 'product',
    product: productId
  });

  if (!convo) {
    convo = await Conversation.create({
      type: 'product',
      product: productId,
      participants: [req.user._id] // can be updated as other users join
    });
  } else if (!convo.participants.includes(req.user._id)) {
    convo.participants.push(req.user._id);
    await convo.save();
  }

  res.json(convo);
});

// Get messages of a conversation
exports.getMessages = asyncHandler(async (req, res) => {
  const { conversationId } = req.params;
  const messages = await Message.find({ conversation: conversationId })
    .sort({ createdAt: 1 })
    .populate('sender', 'name');
  res.json(messages);
});

exports.getUserDirectChats = asyncHandler(async (req, res) => {
  const userId = req.user._id.toString();

  const convos = await Conversation.find({
    type: "direct",
    participants: userId
  })
    .populate("participants", "_id name") // all users populated
    .sort({ updatedAt: -1 });

  // 1. Get all participants except current user
  const otherUsers = convos
    .flatMap(convo =>
      convo.participants
        .filter(p => p._id.toString() !== userId)
        .map(p => ({ _id: p._id.toString(), name: p.name }))
    );

  // 2. Remove duplicates by _id
  const uniqueUsers = Array.from(
    new Map(otherUsers.map(user => [user._id, user])).values()
  );

  res.json({ users: uniqueUsers });
});
