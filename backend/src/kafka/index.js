const { connectProducer } = require('./producer')
const { createTopics } = require('./admin')
const { startConsumers } = require('./consumers/index')    // we'll build this next
require('dotenv').config();
const { Kafka, Partitioners } = require('kafkajs');

const kafka = new Kafka({
  clientId: process.env.KAFKA_CLIENT_ID || 'bank-app',
  // Fallback to localhost if env fails for some reason
  brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
});

async function initKafka() {
  await createTopics()
  await connectProducer()
  await startConsumers()
  console.log('✅ Kafka fully initialized')
}

module.exports = { initKafka,Kafka }