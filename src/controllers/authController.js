const bcrypt = require("bcryptjs")
const User = require("../models/User")
const generateToken = require("../utils/generateToken")
const { serializeUser } = require("../utils/serializers")
const {
  buildMembershipRecord,
  createEmailMatcher,
  isSuperadminEmail,
  normalizeEmail
} = require("../utils/access")
const { syncSystemRole } = require("../utils/bootstrapSystem")

exports.signup = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body
    const normalizedEmail = normalizeEmail(email)

    const exists = await User.findOne(createEmailMatcher(normalizedEmail))
    if (exists) {
      return res.status(400).json({ success: false, message: "User already exists" })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await User.create({
      name,
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      role: isSuperadminEmail(normalizedEmail) ? "superadmin" : "user",
      membership: buildMembershipRecord({
        planId: "unassigned",
        status: "Pending"
      })
    })

    res.json({
      success: true,
      message: "Account created successfully",
      user: serializeUser(user)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    console.log('Login attempt:', { email, passwordProvided: password ? 'yes' : 'no' })
    let user = await User.findOne(createEmailMatcher(email))

    if (!user) {
      console.log('User not found for email:', email)
      return res.status(400).json({ success: false, message: "Invalid credentials" })
    }

    user = await syncSystemRole(user)

    const isMatch = await bcrypt.compare(password, user.password)

    console.log('Password match:', isMatch, 'User role:', user.role, 'User email:', user.email)

    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid credentials" })
    }

    const token = generateToken(user)

    res.json({
      success: true,
      user: serializeUser(user),
      token
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}


exports.forgotPassword = async (req, res) => {
  res.json({
    success: true,
    message: "Password reset link sent to email"
  })
}
