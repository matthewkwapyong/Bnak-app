const express    = require('express')
const router     = express.Router()
const controller = require('../controllers/auditController')
const { requireAuth, requireRole } = require('../middleware/auth')

// admin only
router.get('/', requireAuth, requireRole('admin'), controller.getAuditLogs)

module.exports = router
