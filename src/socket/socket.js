const Conversation = require('../models/Conversation');
const Message = require('../models/Message');

let onlineUsers = []; // keep track of online users

const initSocket = (io) => {
  io.on('connection', (socket) => {
    // when user connects from frontend after login
    socket.on('registerUser', (userId) => {
      // console.log("userId connected:", userId);
      socket.userId = userId;

      // Add user to onlineUsers if not already
      if (!onlineUsers.includes(userId)) onlineUsers.push(userId);

      // Join personal room for notifications
      socket.join(`user:${userId}`);

      // Emit updated online users to all clients
      io.emit('onlineUsers', onlineUsers);
    });

    // Join direct conversation room
    socket.on('joinDirectRoom', ({ conversationId }) => {
      socket.join(`convo:${conversationId}`);
    });

    // Join product conversation room
    socket.on('joinProductRoom', ({ conversationId }) => {
      socket.join(`convo:${conversationId}`);
    });

    // Typing indicators
    socket.on('typing', ({ conversationId, userId }) => {
      socket.to(`convo:${conversationId}`).emit('typing', { userId });
    });

    socket.on('stopTyping', ({ conversationId, userId }) => {
      socket.to(`convo:${conversationId}`).emit('stopTyping', { userId });
    });

    // Send message
    socket.on('sendMessage', async (payload) => {
      const { conversationId, senderId, text } = payload;

      const message = await Message.create({
        conversation: conversationId,
        sender: senderId,
        text
      });

      // ensure sender is participant
      const convo = await Conversation.findById(conversationId);
      if (convo && !convo.participants.includes(senderId)) {
        convo.participants.push(senderId);
        await convo.save();
      }

      const fullMessage = await message.populate('sender', 'name');

      // emit to all in that conversation
      io.to(`convo:${conversationId}`).emit('newMessage', fullMessage);
    });

    // handle disconnect
    socket.on('disconnect', () => {
      if (socket.userId) {
        // remove user from onlineUsers
        onlineUsers = onlineUsers.filter((id) => id !== socket.userId);

        // broadcast updated online users
        io.emit('onlineUsers', onlineUsers);
      }
    });
  });
};

module.exports = initSocket;
