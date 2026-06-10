const { User } = require('../models')
const { query } = require('../db/pool')
const { publishAuditEvent } = require('../kafka/producer')

// ─── SET PIN ──────────────────────────────────────────────────────────────────

async function setPin(req, res, next) {
  try {
    const { pin }  = req.body
    const userId   = req.user.sub

    // 1. fetch user
    const result = await query(
      `SELECT * FROM users WHERE id = :userId`,
      { userId }
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }
    const user = new User(result.rows[0])

    // 2. check PIN not already set
    if (user.hasPin()) {
      return res.status(400).json({
        success: false,
        message: 'PIN already set. Use change PIN to update it.',
      })
    }

    // 3. hash and save — User class validates 4 digit format
    const pinHash = await User.hashPin(pin)

    await query(
      `UPDATE users SET transaction_pin = :pinHash WHERE id = :userId`,
      { pinHash, userId }
    )

    // 4. audit
    await publishAuditEvent({
      userId,
      action:    'PIN_SET',
      entity:    'users',
      entityId:  userId,
      metadata:  {},
      ipAddress: req.ip,
    })

    return res.status(200).json({
      success: true,
      message: 'Transaction PIN set successfully',
    })

  } catch (err) {
    if (err.message === 'PIN must be exactly 4 digits') {
      return res.status(400).json({ success: false, message: err.message })
    }
    next(err)
  }
}

// ─── CHANGE PIN ───────────────────────────────────────────────────────────────

async function changePin(req, res, next) {
  try {
    const { currentPin, newPin } = req.body
    const userId = req.user.sub

    if (currentPin === newPin) {
      return res.status(400).json({
        success: false,
        message: 'New PIN must be different from current PIN',
      })
    }

    // 1. fetch user
    const result = await query(
      `SELECT * FROM users WHERE id = :userId`,
      { userId }
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    const user = new User(result.rows[0])

    // 2. check PIN exists
    if (!user.hasPin()) {
      return res.status(400).json({
        success: false,
        message: 'No PIN set. Use set PIN first.',
      })
    }

    // 3. verify current PIN
    const pinMatch = await User.verifyPin(currentPin, user.getPinHash())
    if (!pinMatch) {
      return res.status(401).json({ success: false, message: 'Current PIN is incorrect' })
    }

    // 4. hash and save new PIN
    const newPinHash = await User.hashPin(newPin)

    await query(
      `UPDATE users SET transaction_pin = :newPinHash WHERE id = :userId`,
      { newPinHash, userId }
    )

    // 5. audit
    await publishAuditEvent({
      userId,
      action:    'PIN_CHANGED',
      entity:    'users',
      entityId:  userId,
      metadata:  {},
      ipAddress: req.ip,
    })

    return res.status(200).json({
      success: true,
      message: 'Transaction PIN changed successfully',
    })

  } catch (err) {
    if (err.message === 'PIN must be exactly 4 digits') {
      return res.status(400).json({ success: false, message: err.message })
    }
    next(err)
  }
}

module.exports = { setPin, changePin }