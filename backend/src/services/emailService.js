const nodemailer = require('nodemailer')

const transporter = nodemailer.createTransport({
  host:   process.env.SMTP_HOST,
  port:   process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

async function sendEmail({ to, subject, html }) {
  await transporter.sendMail({
    from: `"${process.env.BANK_NAME}" <${process.env.SMTP_USER}>`,
    to,
    subject,
    html,
  })
}

// ─── EMAIL TEMPLATES ──────────────────────────────────────────────────────────

function accountApprovedTemplate({ name, accountType, accountNumber }) {
  return `
    <h2>Account Approved</h2>
    <p>Dear ${name},</p>
    <p>Your <strong>${accountType}</strong> account has been approved.</p>
    <p>Account Number: <strong>${accountNumber}</strong></p>
    <p>You can now log in and start banking.</p>
  `
}

function accountRejectedTemplate({ name, accountType }) {
  return `
    <h2>Account Request Update</h2>
    <p>Dear ${name},</p>
    <p>Unfortunately your <strong>${accountType}</strong> account request was not approved.</p>
    <p>Please visit a branch for more information.</p>
  `
}

function depositTemplate({ name, amount, accountNumber, balance }) {
  return `
    <h2>Deposit Confirmation</h2>
    <p>Dear ${name},</p>
    <p>A deposit of <strong>₦${amount.toLocaleString()}</strong> has been made to your account.</p>
    <p>Account Number: ${accountNumber}</p>
    <p>New Balance: <strong>₦${balance.toLocaleString()}</strong></p>
  `
}

function withdrawalTemplate({ name, amount, accountNumber, balance }) {
  return `
    <h2>Withdrawal Confirmation</h2>
    <p>Dear ${name},</p>
    <p>A withdrawal of <strong>₦${amount.toLocaleString()}</strong> has been processed.</p>
    <p>Account Number: ${accountNumber}</p>
    <p>New Balance: <strong>₦${balance.toLocaleString()}</strong></p>
  `
}

function transferSentTemplate({ name, amount, toAccountNumber }) {
  return `
    <h2>Transfer Successful</h2>
    <p>Dear ${name},</p>
    <p>You have transferred <strong>₦${amount.toLocaleString()}</strong> 
    to account ${toAccountNumber}.</p>
  `
}

function transferReceivedTemplate({ name, amount, fromAccountNumber }) {
  return `
    <h2>Funds Received</h2>
    <p>Dear ${name},</p>
    <p>You have received <strong>₦${amount.toLocaleString()}</strong> 
    from account ${fromAccountNumber}.</p>
  `
}

function accountDisabledTemplate({ name }) {
  return `
    <h2>Account Disabled</h2>
    <p>Dear ${name},</p>
    <p>Your account has been disabled. Please contact support for assistance.</p>
  `
}

function accountEnabledTemplate({ name }) {
  return `
    <h2>Account Re-enabled</h2>
    <p>Dear ${name},</p>
    <p>Your account has been re-enabled. You can now access your account.</p>
  `
}

module.exports = {
  sendEmail,
  accountApprovedTemplate,
  accountRejectedTemplate,
  depositTemplate,
  withdrawalTemplate,
  transferSentTemplate,
  transferReceivedTemplate,
  accountDisabledTemplate,
  accountEnabledTemplate,
}