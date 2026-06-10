const Account = require('./Account')

const OVERDRAFT_LIMIT = 50000.00   // ₦50,000 overdraft allowed

class CurrentAccount extends Account {
  constructor(data) {
    super(data)
  }

  withdraw(amount) {
    if (amount <= 0) throw new Error('Withdrawal amount must be positive')

    const balanceAfter = this.getBalance() - amount
    if (balanceAfter < -OVERDRAFT_LIMIT) {
      throw new Error(`Overdraft limit of ₦${OVERDRAFT_LIMIT} exceeded`)
    }

    this.updateBalance(balanceAfter)
    return this.getBalance()
  }
}

module.exports = CurrentAccount