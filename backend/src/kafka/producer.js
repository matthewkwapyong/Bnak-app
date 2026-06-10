require('dotenv').config();
const { Kafka } = require('kafkajs')

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID,
  brokers:  [process.env.KAFKA_BROKER],
})

const producer = kafka.producer()

async function connectProducer() {
  await producer.connect()
  console.log('✅ Kafka producer connected')
}

async function publishEvent(topic, message) {
  await producer.send({
    topic,
    messages: [
      {
        key:   message.entityId || message.userId || null,
        value: JSON.stringify(message),
      }
    ],
  })
}

// ─── TOPIC-SPECIFIC HELPERS ───────────────────────────────────────────────────

async function publishAuditEvent({ userId, action, entity, entityId, metadata, ipAddress }) {
  await publishEvent('bank.audit', {
    userId,
    action,
    entity,
    entityId,
    metadata,
    ipAddress,
    timestamp: new Date().toISOString(),
  })
}

async function publishAccountRequestEvent({ requestId, userId, status, accountType, reviewedBy }) {
  await publishEvent('bank.account-requests', {
    requestId,
    userId,
    status,
    accountType,
    reviewedBy: reviewedBy || null,
    timestamp:  new Date().toISOString(),
  })
}

async function publishAccountStatusEvent({ accountId, userId, status, changedBy }) {
  await publishEvent('bank.account-status', {
    accountId,
    userId,
    status,
    changedBy,
    timestamp: new Date().toISOString(),
  })
}

async function publishNotificationEvent({ userId, title, message, type }) {
  await publishEvent('bank.notifications', {
    userId,
    title,
    message,
    type,       // 'account_approved' | 'account_rejected' | 'transfer' etc.
    timestamp:  new Date().toISOString(),
  })
}

async function disconnectProducer() {
  await producer.disconnect()
}

module.exports = {
  connectProducer,
  publishAuditEvent,
  publishAccountRequestEvent,
  publishAccountStatusEvent,
  publishNotificationEvent,
  disconnectProducer,
}