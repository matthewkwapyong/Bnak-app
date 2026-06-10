const express    = require('express')
const router     = express.Router()
const controller = require('../controllers/pinController')
const { requireAuth, requireRole } = require('../middleware/auth')

// users only — admins don't have bank accounts
router.post('/set',    requireAuth, requireRole('user'), controller.setPin)
router.post('/change', requireAuth, requireRole('user'), controller.changePin)

module.exports = router