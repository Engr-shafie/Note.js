const express = require('express');
const router = express.Router();
const { getCategories } = require('../../src/controllers/category.controller');
const { protect } = require('../../src/middlewares/auth.middleware');

/**
 * @swagger
 * /categories:
 *   get:
 *     summary: List predefined and custom categories
 *     tags: [Transactions]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of categories
 */
router.get('/', protect, getCategories);

module.exports = router;