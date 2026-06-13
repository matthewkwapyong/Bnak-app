const express = require('express')
const { requireAuth, requireRole } = require('../middleware/auth')
const {
  createStaff, getStaff, toggleStaffStatus,
  getClients, getAccounts, getRequests, processRequest, getAnalytics
} = require('../controllers/managerController')

const router = express.Router()

router.use(requireAuth)
router.use(requireRole('manager'))

router.post('/staff', createStaff)
router.get('/staff', getStaff)
router.patch('/staff/:id/:action', toggleStaffStatus)

router.get('/clients', getClients)
router.get('/accounts', getAccounts)

router.get('/requests', getRequests)
router.patch('/requests/:id/:action', processRequest)

router.get('/analytics', getAnalytics)

module.exports = router
