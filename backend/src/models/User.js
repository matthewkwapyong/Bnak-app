const bcrypt = require('bcryptjs')

class User {
  #passwordHash
  #transactionPin

  constructor({ ID,
    FIRST_NAME,
    LAST_NAME,
    EMAIL,
    PASSWORD_HASH,
    ROLE,
    IS_ACTIVE,
    TRANSACTION_PIN,
    CREATED_AT,
    ADDITIONAL = null }) {
    this.id = ID
    this.first_name = FIRST_NAME
    this.last_name = LAST_NAME
    this.email = EMAIL
    this.#passwordHash = PASSWORD_HASH
    this.role = ROLE
    this.isActive = IS_ACTIVE === 1
    this.#transactionPin = TRANSACTION_PIN
    this.createdAt = CREATED_AT

    this.profile = ADDITIONAL ? {
      bvn: ADDITIONAL.BVN,
      address: ADDITIONAL.ADDRESS,
      phoneNumber: ADDITIONAL.PHONE_NUMBER,
      dateOfBirth: ADDITIONAL.DATE_OF_BIRTH,
    } : null
  }

  isAdmin() {
    return this.role === 'admin'
  }

  isUser() {
    return this.role === 'user'
  }
  hasPin() {
    return this.#transactionPin !== null
  }

  getPasswordHash() {
    return this.#passwordHash
  }
  getPinHash() {
    return this.#transactionPin
  }

  toJSON() {
    // never expose passwordHash in responses
    return {
      id: this.id,
      name: this.name,
      email: this.email,
      role: this.role,
      isActive: this.isActive,
      hasPin: this.hasPin(),
      createdAt: this.createdAt,
      profile: this.profile,

    }
  }

  static async hashPassword(plainText) {
    return bcrypt.hash(plainText, 12)
  }

  static async comparePassword(plainText, hash) {
    return bcrypt.compare(plainText, hash)
  }

  static async hashPin(plainPin) {
    if (!/^\d{4}$/.test(plainPin)) {
      throw new Error('PIN must be exactly 4 digits')
    }
    return bcrypt.hash(plainPin, 12)
  }

  static async verifyPin(plainPin, hash) {
    return bcrypt.compare(plainPin, hash)
  }
}

module.exports = User