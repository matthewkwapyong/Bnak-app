class Account {
  #balance   // private — only exposed via getBalance()

  constructor({ ID, USER_ID, TYPE, BALANCE, ACCOUNT_NUMBER, STATUS, CREATED_AT }) {
    this.id = ID
    this.userId = USER_ID
    this.type = TYPE
    this.#balance = parseFloat(BALANCE)
    this.accountNumber = ACCOUNT_NUMBER
    this.status = STATUS
    this.createdAt = CREATED_AT
  }

  getBalance() {
    return this.#balance
  }

  isApproved() {
    return this.status === 'approved'
  }

  isDisabled() {
    return this.status === 'disabled'
  }

  isPending() {
    return this.status === 'pending'
  }

  // child classes override this
  deposit(amount) {
    if (amount <= 0) throw new Error('Deposit amount must be positive')
    this.#balance += amount
    return this.#balance
  }

  updateBalance(amount) {
    if (amount < 0) throw new Error('Balance cannot be negative')
    this.#balance = amount
    return this.#balance
  }

  // child classes override this
  withdraw(amount) {
    throw new Error('withdraw() must be implemented by subclass')
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      type: this.type,
      balance: this.getBalance(),
      accountNumber: this.accountNumber,
      status: this.status,
      createdAt: this.createdAt,
    }
  }

  static generateAccountNumber() {
    // random 10-digit number
    return Math.floor(1000000000 + Math.random() * 9000000000).toString()
  }
}

module.exports = Account