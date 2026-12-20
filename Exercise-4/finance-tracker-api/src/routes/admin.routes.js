const express = require('express');
const router = express.Router();
const { getAdminOverview } = require('../../src/controllers/admin.controller');
const { protect, adminOnly } = require('../../src/middlewares/auth.middleware');

/**
 * @swagger
 * /admin/overview:
 *   get:
 *     summary: Get platform statistics (Admin only)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin overview stats
 *       403:
 *         description: Admins only
 */
router.get('/overview', protect, adminOnly, getAdminOverview);

module.exports = router;