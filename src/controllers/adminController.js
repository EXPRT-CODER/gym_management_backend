const User = require("../models/User")
const { serializeUser } = require("../utils/serializers")
const {
  canManageTargetRole,
  getAssignableRoles,
  isSuperadminEmail
} = require("../utils/access")

exports.getStats = async (req, res) => {
  try {
    const totalClients = await User.countDocuments({ role: "user" })

    const activeMembers = await User.countDocuments({
      role: "user",
      "membership.status": "Paid"
    })

    const dueFees = await User.countDocuments({
      role: "user",
      "membership.status": { $in: ["Due", "Overdue"] }
    })

    const expiringSoon = await User.countDocuments({
      role: "user",
      "membership.expiryDate": {
        $gte: new Date(),
        $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    })

    const currentMonth = new Date().getMonth()
    const currentYear = new Date().getFullYear()

    const newThisMonth = await User.countDocuments({
      role: "user",
      createdAt: {
        $gte: new Date(currentYear, currentMonth, 1),
        $lte: new Date(currentYear, currentMonth + 1, 0)
      }
    })

    res.json({
      success: true,
      stats: {
        totalClients,
        activeMembers,
        dueFees,
        newThisMonth,
        expiringSoon
      }
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.getStaff = async (req, res) => {
  try {
    const staff = await User.find({
      role: { $in: ["owner", "admin"] }
    })
      .sort({ createdAt: -1 })
      .select("-password")

    res.json({
      success: true,
      staff: staff.map(serializeUser)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.getStaffCandidates = async (req, res) => {
  try {
    const users = await User.find({ role: "user" })
      .sort({ createdAt: -1 })
      .select("-password")

    res.json({
      success: true,
      users: users.map(serializeUser)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.updateUserRole = async (req, res) => {
  try {
    const { role: nextRole } = req.body
    const actorRole = req.user.role
    const targetUser = await User.findById(req.params.id)

    if (!targetUser) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" })
    }

    if (nextRole === "superadmin") {
      return res.status(403).json({
        success: false,
        message: "That access level is reserved by the system"
      })
    }

    if (!canManageTargetRole(actorRole, targetUser.role)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to manage this user"
      })
    }

    if (!getAssignableRoles(actorRole).includes(nextRole)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to assign that role"
      })
    }

    if (isSuperadminEmail(targetUser.email)) {
      return res.status(403).json({
        success: false,
        message: "That protected system role cannot be modified"
      })
    }

    targetUser.role = nextRole
    await targetUser.save()

    res.json({
      success: true,
      message: "Role updated successfully",
      user: serializeUser(targetUser)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}
