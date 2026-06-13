const Joi = require('joi')

// ─── SCHEMAS ──────────────────────────────────────────────────────────────────

const schemas = {

  register: Joi.object({
    name:     Joi.string().min(2).max(100).required(),
    email:    Joi.string().email().required(),
    password: Joi.string().min(8).max(64).required(),
    branchId: Joi.string().required().messages({
      'any.required': 'Please select a branch'
    }),
  }),

  login: Joi.object({
    email:    Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  submitAccountRequest: Joi.object({
    accountType: Joi.string().valid('savings', 'current').required(),
  }),

  setPin: Joi.object({
    pin: Joi.string().pattern(/^\d{4}$/).required().messages({
      'string.pattern.base': 'PIN must be exactly 4 digits',
    }),
  }),

  changePin: Joi.object({
    currentPin: Joi.string().pattern(/^\d{4}$/).required(),
    newPin:     Joi.string().pattern(/^\d{4}$/).required(),
  }),

  deposit: Joi.object({
    accountId: Joi.string().required(),
    amount:    Joi.number().positive().precision(2).required(),
  }),

  withdraw: Joi.object({
    accountId: Joi.string().required(),
    amount:    Joi.number().positive().precision(2).required(),
  }),

  transfer: Joi.object({
    fromAccountId: Joi.string().required(),
    toAccountId:   Joi.string().disallow(Joi.ref('fromAccountId')).required().messages({
      'any.invalid': 'Cannot transfer to the same account',
    }),
    amount: Joi.number().positive().precision(2).required(),
    pin:    Joi.string().pattern(/^\d{4}$/).required(),
  }),

}

// ─── MIDDLEWARE FACTORY ───────────────────────────────────────────────────────

function validate(schemaName) {
  return (req, res, next) => {
    const schema = schemas[schemaName]
    if (!schema) return next()

    const { error } = schema.validate(req.body, { abortEarly: false })

    if (error) {
      const messages = error.details.map(d => d.message)
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors:  messages,
      })
    }

    next()
  }
}

module.exports = validate