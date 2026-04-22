const mongoose = require("mongoose")
const { bootstrapSystemUsers } = require("../utils/bootstrapSystem")

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI)
    await bootstrapSystemUsers()
    console.log("MongoDB Connected")
  } catch (err) {
    console.error(err)
    process.exit(1)
  }
}

module.exports = connectDB
