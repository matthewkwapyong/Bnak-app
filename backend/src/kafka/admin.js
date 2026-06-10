require('dotenv').config();
const { Kafka } = require('kafkajs')

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID,
  brokers:  [process.env.KAFKA_BROKER],
})

const admin = kafka.admin()

async function createTopics() {
 try {
  await admin.connect()
  await admin.createTopics({
    waitForLeaders: true,
    topics: [
      { topic: 'bank.account-requests', numPartitions: 1, replicationFactor: 1 },
      { topic: 'bank.notifications',    numPartitions: 1, replicationFactor: 1 },
      { topic: 'bank.audit',            numPartitions: 3, replicationFactor: 1 },
      { topic: 'bank.account-status',   numPartitions: 1, replicationFactor: 1 },
    ],
  })
 
  console.log('✅ Kafka topics created')
  await admin.disconnect()
  console.log('✅ Kafka admin connected')
 } catch (error) {
    console.error('❌ Kafka admin connection error:', error)
 }

}

module.exports = { createTopics }