const { Kafka } = require('kafkajs')
const { query } = require('../../db/pool')
const {
  sendEmail,
  accountApprovedTemplate,
  accountRejectedTemplate,
  depositTemplate,
  withdrawalTemplate,
  transferSentTemplate,
  transferReceivedTemplate,
  accountDisabledTemplate,
  accountEnabledTemplate,
} = require('../../services/emailService')

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID,
  brokers: [process.env.KAFKA_BROKER],
})

async function startNotificationConsumer() {
  const consumer = kafka.consumer({ groupId: 'notification-group' })

  await consumer.connect()
  await consumer.subscribe({ topic: 'bank.notifications', fromBeginning: false })

  await consumer.run({
    eachMessage: async ({ message }) => {
      try {
        const event = JSON.parse(message.value.toString())
        const { userId, title, type, metadata } = event

        // fetch user email + name
        const result = await query(
          `SELECT first_name || ' ' || last_name AS name, email FROM users WHERE id = :userId`,
          { userId }
        )

        if (result.rows.length === 0) return

        const { NAME: name, EMAIL: email } = result.rows[0]

        // pick the right template based on notification type
        let html

        switch (type) {
          case 'account_approved':
            html = accountApprovedTemplate({ name, ...metadata })
            break
          case 'account_rejected':
            html = accountRejectedTemplate({ name, ...metadata })
            break
          case 'deposit':
            html = depositTemplate({ name, ...metadata })
            break
          case 'withdrawal':
            html = withdrawalTemplate({ name, ...metadata })
            break
          case 'transfer_sent':
            html = transferSentTemplate({ name, ...metadata })
            break
          case 'transfer_received':
            html = transferReceivedTemplate({ name, ...metadata })
            break
          case 'account_disabled':
            html = accountDisabledTemplate({ name })
            break
          case 'account_enabled':
            html = accountEnabledTemplate({ name })
            break
          default:
            html = `<p>${title}</p>`
        }

        await sendEmail({ to: email, subject: title, html })

        console.log(`📧 Email sent [${type}] → ${email}`)

      } catch (err) {
        console.error('❌ notificationConsumer error:', err)
      }
    }
  })
}

module.exports = { startNotificationConsumer }