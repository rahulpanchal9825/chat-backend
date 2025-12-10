const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['direct', 'product'],
      required: true
    },
    participants: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
    ],
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' } // only for type=product
  },
  { timestamps: true }
);

module.exports = mongoose.model('Conversation', conversationSchema);
