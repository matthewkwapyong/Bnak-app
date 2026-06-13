let dotenv = require("dotenv")
let express = require("express")
let cors = require("cors")
let morgan = require("morgan")
let cookieParser = require("cookie-parser")
let db = require("./db/pool")
let authRoutes = require("./routes/auth")
let userRoutes = require("./routes/user")
let accountRequestRoutes = require("./routes/accountRequest")
let accountRoutes = require("./routes/accounts")
let transactionRoutes = require("./routes/transactions")
let pinRoutes = require("./routes/pinRoutes")
const { initKafka } = require("./kafka/index")
let rateLimit = require("express-rate-limit")

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 100, 
    standardHeaders: 'draft-8', 
    legacyHeaders: false, 
    ipv6Subnet: 56, 
})


// let accountRoutes = require("./routes/account.routes")
// let transactionRoutes = require("./routes/transaction.routes")

dotenv.config()
db.connectWithRetry().then(() => {
    console.log("db connected")
}).catch((err) => {
    console.log("db connection failed", err)
})
initKafka().then(() => {
    console.log("kafka connected")
}).catch((err) => {
    console.log("kafka connection failed", err)
})


const app = express()

app.use(cors({
    origin: 'http://localhost:4000',
    credentials: true
}))
app.use(morgan("dev"))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(limiter)
app.use("/api/auth", authRoutes)
app.use("/api/user", userRoutes)
app.use('/api/account-requests', accountRequestRoutes)
app.use('/api/accounts', accountRoutes)
app.use('/api/transaction', transactionRoutes)
app.use('/api/pin', pinRoutes)
app.use('/api/audit', require('./routes/audit'))
app.use('/api/superadmin', require('./routes/superadmin'))
app.use('/api/manager', require('./routes/manager'))
app.use('/api/staff', require('./routes/staff'))
app.use('/api/branches', require('./routes/branches'))

// app.use("/api/account", accountRoutes)
// app.use("/api/transaction", transactionRoutes)
app.get("/", (req, res) => {
    res.send("hello")
})
app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`)
})