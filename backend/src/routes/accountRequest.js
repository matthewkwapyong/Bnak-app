const express = require('express')
const router = express.Router()
const controller = require('../controllers/accountRequestController')
const { requireAuth, requireRole } = require('../middleware/auth')

// user routes
router.post('/', requireAuth, controller.submitRequest)
router.get('/mine', requireAuth, controller.getMyRequests)

// admin routes
// router.get('/', requireAuth, requireRole('admin'), controller.getAllRequests)
router.get('/', requireAuth,requireRole('admin'), controller.getAllRequests)
router.patch('/:id/approve', requireAuth, requireRole('admin'), controller.approveRequest)
router.patch('/:id/reject', requireAuth, requireRole('admin'), controller.rejectRequest)

module.exports = router
