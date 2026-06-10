require('dotenv').config();
const { Kafka } = require('kafkajs')
const { query } = require('../../db/pool')

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID,
  brokers:  [process.env.KAFKA_BROKER],
})

async function startAuditConsumer() {
  const consumer = kafka.consumer({ groupId: 'audit-group' })

  await consumer.connect()
  await consumer.subscribe({ topic: 'bank.audit', fromBeginning: false })

  await consumer.run({
    eachMessage: async ({ message }) => {
      try {
        const event = JSON.parse(message.value.toString())

        const { userId, action, entity, entityId, metadata, ipAddress } = event

        await query(
          `INSERT INTO audit_log 
            (user_id, action, entity, entity_id, metadata, ip_address)
           VALUES 
            (:userId, :action, :entity, :entityId, :metadata, :ipAddress)`,
          {
            userId:    userId    || null,
            action,
            entity:    entity    || null,
            entityId:  entityId  || null,
            metadata:  metadata  ? JSON.stringify(metadata) : null,
            ipAddress: ipAddress || null,
          }
        )

        console.log(`📋 Audit logged: ${action} by user ${userId}`)

      } catch (err) {
        console.error('❌ auditConsumer error:', err)
        // do NOT re-throw — a failed audit log should never crash the consumer
      }
    }
  })
}

module.exports = { startAuditConsumer }