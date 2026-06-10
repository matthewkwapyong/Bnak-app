const { startAuditConsumer }       = require('./auditConsumer')
const { startTransactionConsumer } = require('./transactionConsumer')
const { startNotificationConsumer} = require('./notificationConsumer')
const { startAccountConsumer }     = require('./accountConsumer')

async function startConsumers() {
  await startAuditConsumer()
  // await startTransactionConsumer()
  await startNotificationConsumer()
  await startAccountConsumer()
  console.log('✅ All Kafka consumers started')
}

module.exports = { startConsumers }