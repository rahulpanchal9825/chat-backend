// backend/routes/userRoutes.js
const router = require('express').Router();
const { getAllUsers } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/list', protect, getAllUsers);

module.exports = router;
