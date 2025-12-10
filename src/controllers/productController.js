const Joi = require('joi');
const Product = require('../models/Product');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const productSchema = Joi.object({
  name: Joi.string().required(),
  code: Joi.string().required(),
  description: Joi.string().allow('')
});

exports.createProduct = asyncHandler(async (req, res) => {
  const { error, value } = productSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });

  const exists = await Product.findOne({ code: value.code });
  if (exists) return res.status(400).json({ message: 'Code already used' });

  const product = await Product.create(value);
  res.status(201).json(product);
});

// Assign product to a user
const assignSchema = Joi.object({
  userId: Joi.string().required(),
  productId: Joi.string().required()
});

exports.assignProductToUser = asyncHandler(async (req, res) => {
  const { error, value } = assignSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });

  const { userId, productId } = value;

  const [user, product] = await Promise.all([
    User.findById(userId),
    Product.findById(productId)
  ]);

  if (!user || !product)
    return res.status(404).json({ message: 'User or product not found' });

  if (!user.products.includes(productId)) {
    user.products.push(productId);
    await user.save();
  }

  if (!product.assignedUsers.includes(userId)) {
    product.assignedUsers.push(userId);
    await product.save();
  }

  res.json({ message: 'Product assigned', user, product });
});

// Get products for logged in user
exports.getMyProducts = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('products');
  res.json(user.products);
});
