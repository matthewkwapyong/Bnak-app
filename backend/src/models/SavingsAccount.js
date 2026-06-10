const Account = require('./Account')

const MINIMUM_BALANCE = 1000.00   // ₦1,000 minimum

class SavingsAccount extends Account {
  constructor(data) {
    super(data)
  }

  withdraw(amount) {
    if (amount <= 0) throw new Error('Withdrawal amount must be positive')

    const balanceAfter = this.getBalance() - amount
    if (balanceAfter < MINIMUM_BALANCE) {
      throw new Error(`Insufficient funds. Savings account must maintain a minimum balance of ₦${MINIMUM_BALANCE}`)
    }

    super.updateBalance(balanceAfter)
    return this.getBalance()
  }
}

module.exports = SavingsAccount