const express    = require('express')
const router     = express.Router()
const controller = require('../controllers/transactionController')
const { requireAuth, requireRole } = require('../middleware/auth')
const rateLimit = require('express-rate-limit')

const transactionLimiter = rateLimit({
  windowMs: 60 * 1000,         
  max: 10,               
  standardHeaders:  true,
  legacyHeaders:    false,
  message: {
    success: false,
    message: 'Too many transactions, please slow down.',
  },
})

router.use(transactionLimiter)

// admin only — physical cash transactions
router.post('/deposit',   requireAuth, requireRole('admin'), controller.deposit)
router.post('/withdraw',  requireAuth, requireRole('admin'), controller.withdraw)

// user only — self-service transfer
router.post('/transfer',  requireAuth, requireRole('user'),  controller.transfer)

// user + admin — history with filters + pagination
router.get('/:accountId/history', requireAuth, controller.getHistory)

module.exports = router