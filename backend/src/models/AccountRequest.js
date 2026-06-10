class AccountRequest {
  constructor({ ID, USER_ID, ACCOUNT_TYPE, STATUS, REVIEWED_BY, REVIEWED_AT, CREATED_AT }) {
    this.id = ID
    this.userId = USER_ID
    this.accountType = ACCOUNT_TYPE
    this.status = STATUS
    this.reviewedBy = REVIEWED_BY || null
    this.reviewedAt = REVIEWED_AT || null
    this.createdAt = CREATED_AT
  }

  isPending() {
    return this.status === 'pending'
  }

  isApproved() {
    return this.status === 'approved'
  }

  isRejected() {
    return this.status === 'rejected'
  }

  approve(adminId) {
    if (!this.isPending()) throw new Error('Only pending requests can be approved')
    this.status     = 'approved'
    this.reviewedBy = adminId
    this.reviewedAt = new Date()
    return this
  }

  reject(adminId) {
    if (!this.isPending()) throw new Error('Only pending requests can be rejected')
    this.status     = 'rejected'
    this.reviewedBy = adminId
    this.reviewedAt = new Date()
    return this
  }

  toJSON() {
    return {
      id:          this.id,
      userId:      this.userId,
      accountType: this.accountType,
      status:      this.status,
      reviewedBy:  this.reviewedBy,
      reviewedAt:  this.reviewedAt,
      createdAt:   this.createdAt,
    }
  }
}

module.exports = AccountRequest