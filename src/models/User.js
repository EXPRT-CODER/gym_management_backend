const mongoose = require("mongoose")
const { MEMBERSHIP_STATUSES } = require("../utils/access")

const membershipSchema = new mongoose.Schema({
  type: { type: String, default: "Unassigned" },
  status: {
    type: String,
    enum: MEMBERSHIP_STATUSES,
    default: "Pending"
  },
  price: { type: Number, default: 0 },
  startDate: Date,
  expiryDate: Date,
  nextReminderDate: Date
})

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["superadmin", "owner", "admin", "user"],
      default: "user"
    },
    avatar: { type: String, default: "" },
    joinDate: { type: Date, default: Date.now },
    membership: membershipSchema
  },
  { timestamps: true }
)

module.exports = mongoose.model("User", userSchema)
