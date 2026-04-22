const SUPERADMIN_EMAIL = (
  process.env.SUPERADMIN_EMAIL || "vishal67596759@gmail.com"
)
  .trim()
  .toLowerCase()

const PRIVILEGED_ROLES = ["admin", "owner", "superadmin"]
const STAFF_ROLES = ["admin", "owner", "superadmin"]
const MEMBERSHIP_STATUSES = ["Pending", "Paid", "Due", "Overdue"]

const MEMBERSHIP_PLANS = {
  unassigned: {
    id: "unassigned",
    name: "Unassigned",
    price: 0,
    durationInDays: 0
  },
  basic: {
    id: "basic",
    name: "Basic",
    price: 1000,
    durationInDays: 30
  },
  premium: {
    id: "premium",
    name: "Premium",
    price: 2000,
    durationInDays: 30
  }
}

const normalizeEmail = (email = "") => email.trim().toLowerCase()

const escapeRegExp = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const createEmailMatcher = (email) => ({
  email: new RegExp(`^${escapeRegExp(normalizeEmail(email))}$`, "i")
})

const isSuperadminEmail = (email) => normalizeEmail(email) === SUPERADMIN_EMAIL

const getAssignableRoles = (actorRole) => {
  if (actorRole === "superadmin") {
    return ["owner", "admin", "user"]
  }

  if (actorRole === "owner") {
    return ["admin", "user"]
  }

  return []
}

const canManageTargetRole = (actorRole, targetRole) => {
  if (targetRole === "superadmin") {
    return actorRole === "superadmin"
  }

  if (actorRole === "superadmin") {
    return true
  }

  if (actorRole === "owner") {
    return ["admin", "user"].includes(targetRole)
  }

  return false
}

const getMembershipPlan = (planId = "unassigned") => {
  const key = planId.toString().trim().toLowerCase()
  return MEMBERSHIP_PLANS[key] || null
}

const buildMembershipRecord = ({
  planId = "unassigned",
  status = "Pending",
  currentMembership = null
} = {}) => {
  const plan = getMembershipPlan(planId)

  if (!plan) {
    return null
  }

  if (!MEMBERSHIP_STATUSES.includes(status)) {
    return null
  }

  if (plan.id === "unassigned") {
    return {
      type: "Unassigned",
      status: "Pending",
      price: 0,
      startDate: null,
      expiryDate: null,
      nextReminderDate: null
    }
  }

  const now = new Date()
  const hasSamePlan =
    currentMembership?.type?.toLowerCase?.() === plan.name.toLowerCase()
  const keepExistingDates =
    hasSamePlan && currentMembership?.startDate && currentMembership?.expiryDate

  const startDate = keepExistingDates ? currentMembership.startDate : now
  const expiryDate = keepExistingDates
    ? currentMembership.expiryDate
    : new Date(now.getTime() + plan.durationInDays * 24 * 60 * 60 * 1000)
  const nextReminderDate = keepExistingDates
    ? currentMembership.nextReminderDate || null
    : new Date(expiryDate.getTime() - 5 * 24 * 60 * 60 * 1000)

  return {
    type: plan.name,
    status,
    price: plan.price,
    startDate,
    expiryDate,
    nextReminderDate
  }
}

module.exports = {
  MEMBERSHIP_PLANS,
  MEMBERSHIP_STATUSES,
  PRIVILEGED_ROLES,
  STAFF_ROLES,
  SUPERADMIN_EMAIL,
  buildMembershipRecord,
  canManageTargetRole,
  createEmailMatcher,
  getAssignableRoles,
  getMembershipPlan,
  isSuperadminEmail,
  normalizeEmail
}
