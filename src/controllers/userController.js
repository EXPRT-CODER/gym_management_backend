const bcrypt = require("bcryptjs")
const User = require("../models/User")
const { serializeUser } = require("../utils/serializers")
const { isSuperadminEmail, normalizeEmail } = require("../utils/access")

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password")

    res.json({
      success: true,
      user: serializeUser(user)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body
    const normalizedEmail = normalizeEmail(email)
    const currentUser = await User.findById(req.user.id)

    if (
      req.user.role !== "superadmin" &&
      isSuperadminEmail(normalizedEmail) &&
      normalizeEmail(currentUser.email) !== normalizedEmail
    ) {
      return res.status(403).json({
        success: false,
        message: "This email is reserved by the system"
      })
    }

    if (
      req.user.role === "superadmin" &&
      isSuperadminEmail(currentUser.email) &&
      normalizedEmail !== normalizeEmail(currentUser.email)
    ) {
      return res.status(400).json({
        success: false,
        message: "This protected system email cannot be changed"
      })
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, email: normalizedEmail, phone },
      { new: true }
    ).select("-password")

    res.json({
      success: true,
      message: "Profile updated successfully",
      user: serializeUser(user)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.updateProfileAvatar = async (req, res) => {
  try {
    if (!req.file?.path) {
      return res.status(400).json({
        success: false,
        message: "Please upload a valid image"
      })
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: req.file.path },
      { new: true }
    ).select("-password")

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      })
    }

    res.json({
      success: true,
      message: "Profile picture updated successfully",
      user: serializeUser(user)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    const user = await User.findById(req.user.id)

    const match = await bcrypt.compare(currentPassword, user.password)

    if (!match) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect"
      })
    }

    user.password = await bcrypt.hash(newPassword, 10)
    await user.save()

    res.json({
      success: true,
      message: "Password changed successfully"
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}
