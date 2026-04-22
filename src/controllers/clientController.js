const bcrypt = require("bcryptjs")
const User = require("../models/User")
const { serializeUser } = require("../utils/serializers")
const {
  buildMembershipRecord,
  createEmailMatcher,
  isSuperadminEmail,
  normalizeEmail
} = require("../utils/access")

exports.getClients = async (req, res) => {
  try {
    const clients = await User.find({ role: "user" })
      .sort({ createdAt: -1 })
      .select("-password")

    res.json({
      success: true,
      clients: clients.map(serializeUser)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.addClient = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      membershipType = "unassigned",
      membershipStatus = "Pending"
    } = req.body
    const temporaryPassword = "88888888"
    const normalizedEmail = normalizeEmail(email)

    if (isSuperadminEmail(normalizedEmail)) {
      return res.status(403).json({
        success: false,
        message: "This email is reserved by the system"
      })
    }

    const existingClient = await User.findOne(createEmailMatcher(normalizedEmail))

    if (existingClient) {
      return res
        .status(400)
        .json({ success: false, message: "Client already exists" })
    }

    const membership = buildMembershipRecord({
      planId: membershipType,
      status: membershipStatus
    })

    if (!membership) {
      return res.status(400).json({
        success: false,
        message: "Invalid membership selection"
      })
    }

    const hashedPassword = await bcrypt.hash(temporaryPassword, 10)
    const client = await User.create({
      name,
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      role: "user",
      membership
    })

    res.json({
      success: true,
      message: "Client added successfully",
      temporaryPassword,
      client: serializeUser(client)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.updateClient = async (req, res) => {
  try {
    const client = await User.findOne({ _id: req.params.id, role: "user" })

    if (!client) {
      return res
        .status(404)
        .json({ success: false, message: "Client not found" })
    }

    const updates = {}

    if (req.body.name) {
      updates.name = req.body.name
    }

    if (req.body.email) {
      const normalizedEmail = normalizeEmail(req.body.email)

      if (isSuperadminEmail(normalizedEmail)) {
        return res.status(403).json({
          success: false,
          message: "This email is reserved by the system"
        })
      }

      const existingUser = await User.findOne(createEmailMatcher(normalizedEmail))

      if (existingUser && existingUser.id !== client.id) {
        return res.status(400).json({
          success: false,
          message: "A user with this email already exists"
        })
      }

      updates.email = normalizedEmail
    }

    if (req.body.phone) {
      updates.phone = req.body.phone
    }

    if (req.body.membershipType || req.body.membershipStatus) {
      const membership = buildMembershipRecord({
        planId:
          req.body.membershipType || client.membership?.type || "unassigned",
        status: req.body.membershipStatus || client.membership?.status || "Pending",
        currentMembership: client.membership
      })

      if (!membership) {
        return res.status(400).json({
          success: false,
          message: "Invalid membership selection"
        })
      }

      updates.membership = membership
    }

    const updatedClient = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true
    }).select("-password")

    res.json({
      success: true,
      message: "Client updated successfully",
      client: serializeUser(updatedClient)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.deleteClient = async (req, res) => {
  try {
    await User.findOneAndDelete({ _id: req.params.id, role: "user" })
    res.json({ success: true, message: "Client deleted successfully" })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}
