const express = require('express')
const router = express.Router()
const controller = require('../controllers/userController')
const { requireAuth, requireRole } = require('../middleware/auth')

// current logged in user — any authenticated user
router.get('/me', requireAuth, controller.getMe)

// admin only
router.get('/', requireAuth, requireRole('admin'), controller.getAllUsers)
router.get('/:id', requireAuth, requireRole('admin'), controller.getUserById)

module.exports = router