const User = require("../models/User")
const { isSuperadminEmail } = require("./access")

const escapeRegExp = (value) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

async function bootstrapSystemUsers() {
  const superadminEmail = process.env.SUPERADMIN_EMAIL || "vishal67596759@gmail.com"

  if (!superadminEmail) {
    return
  }

  await User.findOneAndUpdate(
    { email: new RegExp(`^${escapeRegExp(superadminEmail)}$`, "i") },
    { role: "superadmin" }
  )
}

async function syncSystemRole(user) {
  if (!user || !user.email) {
    return user
  }

  if (isSuperadminEmail(user.email) && user.role !== "superadmin") {
    user.role = "superadmin"
    await user.save()
  }

  return user
}

module.exports = {
  bootstrapSystemUsers,
  syncSystemRole
}
