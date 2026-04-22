const express = require("express")
const cors = require("cors")

const authRoutes = require("./routes/authRoutes")
const clientRoutes = require("./routes/clientRoutes")
const photoRoutes = require("./routes/photoRoutes")
const adminRoutes = require("./routes/adminRoutes")
const userRoutes = require("./routes/userRoutes")
const membershipRoutes = require("./routes/membershipRoutes")

const app = express()

const allowedOrigins = (
  process.env.FRONTEND_URL ||
  "http://localhost:5173,http://127.0.0.1:5173"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean)

console.log("Allowed CORS origins:", allowedOrigins)

app.use(
  cors({
    origin(origin, callback) {
      console.log("Request origin:", origin)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error("Not allowed by CORS"))
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
  })
)
app.use(express.json())

app.use("/api/auth", authRoutes)
app.use("/api/clients", clientRoutes)
app.use("/api/photos", photoRoutes)
app.use("/api/admin", adminRoutes)
app.use("/api/user", userRoutes)
app.use("/api/memberships", membershipRoutes)

app.get("/", (req, res) => {
  res.send("Gym API Running")
})

app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "Gym API healthy" })
})

module.exports = app
