const express = require('express')
const router = express.Router()
const controller = require('../controllers/accountController')
const { requireAuth, requireRole } = require('../middleware/auth')

// user routes
router.get('/mine', requireAuth, controller.getMyAccounts)
router.get('/lookup/:accountNumber', requireAuth, controller.lookupAccountByNumber)

// user + admin
router.get('/:id', requireAuth, controller.getAccountById)

// admin only
router.get('/', requireAuth, requireRole('admin'), controller.getAllAccounts)
router.patch('/:id/disable', requireAuth, requireRole('admin'), controller.disableAccount)
router.patch('/:id/enable', requireAuth, requireRole('admin'), controller.enableAccount)

module.exports = router