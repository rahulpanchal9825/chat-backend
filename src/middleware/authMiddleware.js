const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = (req, res, next) => {
  const auth = req.headers.authorization;

  if (!auth || !auth.startsWith('Bearer '))
    return res.status(401).json({ message: 'Not authorized, no token' });

  const token = auth.split(' ')[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: 'Token failed' });

    User.findById(decoded.id)
      .select('-password')
      .then((user) => {
        if (!user) return res.status(401).json({ message: 'User not found' });
        req.user = user;
        next();
      })
      .catch(next);
  });
};

const admin = (req, res, next) => {
  if (!req.user?.isAdmin)
    return res.status(403).json({ message: 'Admin only' });
  next();
};

module.exports = { protect, admin };
