const User = require("../models/User")
const { serializeMembership } = require("../utils/serializers")
const { MEMBERSHIP_PLANS, buildMembershipRecord } = require("../utils/access")

exports.getPlans = async (req, res) => {
  res.json({
    success: true,
    plans: [
      {
        id: MEMBERSHIP_PLANS.basic.id,
        name: MEMBERSHIP_PLANS.basic.name,
        price: MEMBERSHIP_PLANS.basic.price,
        duration: "1 Month"
      },
      {
        id: MEMBERSHIP_PLANS.premium.id,
        name: MEMBERSHIP_PLANS.premium.name,
        price: MEMBERSHIP_PLANS.premium.price,
        duration: "1 Month"
      }
    ]
  })
}

exports.updateMembership = async (req, res) => {
  try {
    const { planId, status } = req.body
    const user = await User.findOne({ _id: req.params.userId, role: "user" })

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "Member not found" })
    }

    const nextPlanId = planId || user.membership?.type || "unassigned"
    const nextStatus = status || user.membership?.status || "Pending"

    const membership = buildMembershipRecord({
      planId: nextPlanId,
      status: nextStatus,
      currentMembership: user.membership
    })

    if (!membership) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid membership selection" })
    }

    user.membership = membership
    await user.save()

    res.json({
      success: true,
      message: "Membership updated successfully",
      membership: serializeMembership(user.membership)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}
