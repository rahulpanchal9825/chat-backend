const router = require('express').Router();
const {
  createProduct,
  assignProductToUser,
  getMyProducts
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/', protect, admin, createProduct);
router.post('/assign', protect, admin, assignProductToUser);
router.get('/mine', protect, getMyProducts);

module.exports = router;
