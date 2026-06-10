class Transaction {
  constructor({ id, account_id, type, amount, reference_account_id, initiated_by, timestamp }) {
    this.id                  = id
    this.accountId           = account_id
    this.type                = type
    this.amount              = parseFloat(amount)
    this.referenceAccountId  = reference_account_id || null
    this.initiatedBy         = initiated_by
    this.timestamp           = timestamp
  }

  getSummary() {
    return {
      id:                 this.id,
      type:               this.type,
      amount:             this.amount,
      accountId:          this.accountId,
      referenceAccountId: this.referenceAccountId,
      initiatedBy:        this.initiatedBy,
      timestamp:          this.timestamp,
    }
  }

  isTransfer() {
    return this.type === 'transfer'
  }

  isDeposit() {
    return this.type === 'deposit'
  }

  isWithdrawal() {
    return this.type === 'withdrawal'
  }
}

module.exports = Transaction