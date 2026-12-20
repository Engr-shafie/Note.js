const express = require('express');
const router = express.Router();
const { uploadProfilePicture } = require('../controllers/upload.controller');
const { protect } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');

/**
 * @swagger
 * /upload/profile-picture:
 *   post:
 *     summary: Upload user profile picture to Cloudinary
 *     tags: [Upload]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile picture uploaded
 */
router.post('/profile-picture', protect, upload.single('image'), uploadProfilePicture);

module.exports = router;