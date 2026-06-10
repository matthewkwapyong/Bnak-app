require('dotenv').config();
const { Kafka } = require('kafkajs')
const { query } = require('../../db/pool')

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID,
  brokers:  [process.env.KAFKA_BROKER],
})

async function startAccountConsumer() {
  const consumer = kafka.consumer({ groupId: 'account-group' })

  await consumer.connect()
  await consumer.subscribe({ topic: 'bank.account-status', fromBeginning: false })

  await consumer.run({
    eachMessage: async ({ message }) => {
      try {
        const event = JSON.parse(message.value.toString())
        const { userId, status } = event

        if (status === 'disabled') {
          // invalidate all active sessions for this user
          await query(
            `DELETE FROM sessions WHERE user_id = :userId`,
            { userId }
          )
          console.log(`🔒 Sessions invalidated for disabled user ${userId}`)
        }

        if (status === 'enabled') {
          // nothing to do for now — user can just log in again
          console.log(`🔓 Account re-enabled for user ${userId}`)
        }

      } catch (err) {
        console.error('❌ accountConsumer error:', err)
      }
    }
  })
}

module.exports = { startAccountConsumer }