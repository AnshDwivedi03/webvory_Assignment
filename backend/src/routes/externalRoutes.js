const express = require('express');
const router = express.Router();
const externalController = require('../controllers/externalController');
const { authenticate } = require('../middleware/auth');
const { externalApiLimiter } = require('../middleware/rateLimiter');

router.use(authenticate);

/**
 * @swagger
 * /api/external/users:
 *   get:
 *     tags: [External]
 *     summary: Fetch users from external JSONPlaceholder API
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: External users data }
 */
router.get('/users', externalApiLimiter, externalController.getUsers);

module.exports = router;
