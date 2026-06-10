let router = require('express').Router()
let { register, login, logout, refresh } = require('../controllers/authController')
let { body } = require('express-validator')
const { requireAuth } = require('../middleware/auth')
const rateLimit = require('express-rate-limit')

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,  
  max: 10,              
  standardHeaders:  true,
  legacyHeaders:    false,
  message: {
    success: false,
    message: 'Too many login attempts, please try again in 15 minutes.',
  },
})
router.use(authLimiter)

router.post('/register',
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    register)

router.post('/login', body('email').isEmail(), body('password').isLength({ min: 6 }), login)

router.post('/logout', logout)
router.post('/refresh',requireAuth, refresh)

module.exports = router