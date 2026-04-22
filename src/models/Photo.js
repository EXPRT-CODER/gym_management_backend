const mongoose = require("mongoose")

const photoSchema = new mongoose.Schema(
  {
    title: String,
    url: String,
    category: {
      type: String,
      enum: ["workout", "event", "transformation", "facility"],
      default: "workout"
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  },
  { timestamps: true }
)

module.exports = mongoose.model("Photo", photoSchema)
