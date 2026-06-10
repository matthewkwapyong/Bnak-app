require('dotenv').config();
const { Kafka } = require('kafkajs')
const { query } = require('../../db/pool')
const { SavingsAccount, CurrentAccount } = require('../../models')

const kafka = new Kafka({
    clientId: process.env.KAFKA_CLIENT_ID,
    brokers: [process.env.KAFKA_BROKER],
})

async function startTransactionConsumer() {
    const consumer = kafka.consumer({ groupId: 'transaction-group' })

    await consumer.connect()
    await consumer.subscribe({ topic: 'bank.transactions', fromBeginning: false })

    await consumer.run({
        eachMessage: async ({ message }) => {
            try {
                const event = JSON.parse(message.value.toString())
                const { type, accountId, amount, referenceAccountId, initiatedBy } = event

                if (type === 'deposit') {
                    await handleDeposit({ accountId, amount, initiatedBy })
                } else if (type === 'withdrawal') {
                    await handleWithdrawal({ accountId, amount, initiatedBy })
                } else if (type === 'transfer') {
                    await handleTransfer({ accountId, amount, referenceAccountId, initiatedBy })
                }

            } catch (err) {
                console.error('❌ transactionConsumer error:', err)
            }
        }
    })
}

async function handleDeposit({ accountId, amount, initiatedBy }) {
    // 1. fetch account from DB
    const result = await query(
        `SELECT * FROM accounts WHERE id = :accountId`,
        { accountId }
    )
    if (result.rows.length === 0) throw new Error('Account not found')

    // 2. instantiate correct class
    const account = buildAccount(result.rows[0])

    // 3. run deposit logic through the model
    account.deposit(amount)

    // 4. persist new balance
    await query(
        `UPDATE accounts SET balance = :balance WHERE id = :accountId`,
        { balance: account.getBalance(), accountId }
    )

    // 5. record transaction
    await recordTransaction({ accountId, type: 'deposit', amount, initiatedBy })

    console.log(`💰 Deposit of ₦${amount} to account ${accountId}`)
}

async function handleWithdrawal({ accountId, amount, initiatedBy }) {
    const result = await query(
        `SELECT * FROM accounts WHERE id = :accountId`,
        { accountId }
    )
    if (result.rows.length === 0) throw new Error('Account not found')

    const account = buildAccount(result.rows[0])

    account.withdraw(amount)

    await query(
        `UPDATE accounts SET balance = :balance WHERE id = :accountId`,
        { balance: account.getBalance(), accountId }
    )

    await recordTransaction({ accountId, type: 'withdrawal', amount, initiatedBy })

    console.log(`💸 Withdrawal of ₦${amount} from account ${accountId}`)
}

async function handleTransfer({ accountId, amount, referenceAccountId, initiatedBy }) {
    console.log("amount", amount)
    const [fromResult, toResult] = await Promise.all([
        query(`SELECT * FROM accounts WHERE id = :accountId`, { accountId }),
        query(`SELECT * FROM accounts WHERE id = :accountId`, { accountId: referenceAccountId }),
    ])

    if (fromResult.rows.length === 0) throw new Error('Source account not found')
    if (toResult.rows.length === 0) throw new Error('Destination account not found')

    console.log('source account:', fromResult.rows[0])
    console.log('destination account:', toResult.rows[0])

    const fromAccount = buildAccount(fromResult.rows[0])
    const toAccount = buildAccount(toResult.rows[0])

    fromAccount.withdraw(amount)

    toAccount.deposit(amount)


    // persist both balance updates
    await Promise.all([
        query(
            `UPDATE accounts SET balance = :balance WHERE id = :accountId`,
            { balance: fromAccount.getBalance(), accountId }
        ),
        query(
            `UPDATE accounts SET balance = :balance WHERE id = :accountId`,
            { balance: toAccount.getBalance(), accountId: referenceAccountId }
        ),
    ])

    // record transaction for both sides
    await Promise.all([
        recordTransaction({
            accountId,
            type: 'transfer',
            amount,
            referenceAccountId,
            initiatedBy,
        }),
        // recordTransaction({
        //     accountId: referenceAccountId,
        //     type: 'transfer',
        //     amount,
        //     referenceAccountId: accountId,
        //     initiatedBy,
        // }),
    ])

    console.log(`🔁 Transfer of ₦${amount} from ${accountId} to ${referenceAccountId}`)
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function buildAccount(row) {
    return row.TYPE === 'savings'
        ? new SavingsAccount(row)
        : new CurrentAccount(row)
}

async function recordTransaction({ accountId, type, amount, referenceAccountId = null, initiatedBy }) {
    await query(
        `INSERT INTO transactions 
      (account_id, type, amount, reference_account_id, initiated_by)
     VALUES 
      (:accountId, :type, :amount, :referenceAccountId, :initiatedBy)`,
        { accountId, type, amount, referenceAccountId, initiatedBy }
    )
}

module.exports = { startTransactionConsumer }