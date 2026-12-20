const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth');
const { authorize } = require('../middlewares/authorize');

router.get('/dashboard', protect, authorize('admin'), (req, res) => {
  res.status(200).json({
    message: `Welcome to the Admin Dashboard, ${req.user.name}!`,
    role: req.user.role,
  });
});

module.exports = router;