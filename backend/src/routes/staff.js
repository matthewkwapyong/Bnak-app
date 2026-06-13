const express = require('express')
const { requireAuth, requireRole } = require('../middleware/auth')
const {
  getClients, getAccountByNumber, deposit, withdraw, getRequests, processRequest
} = require('../controllers/staffController')

const router = express.Router()

router.use(requireAuth)
router.use(requireRole('staff'))

router.get('/clients', getClients)
router.get('/accounts/:accountNumber', getAccountByNumber)
router.post('/transactions/deposit', deposit)
router.post('/transactions/withdraw', withdraw)

router.get('/requests', getRequests)
router.patch('/requests/:id/:action', processRequest)

module.exports = router
