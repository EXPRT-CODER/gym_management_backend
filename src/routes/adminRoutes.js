const express = require("express")
const router = express.Router()
const auth = require("../middleware/authMiddleware")
const role = require("../middleware/roleMiddleware")
const {
  getStaff,
  getStaffCandidates,
  getStats,
  updateUserRole
} = require("../controllers/adminController")
const { PRIVILEGED_ROLES } = require("../utils/access")

router.get("/stats", auth, role(...PRIVILEGED_ROLES), getStats)
router.get("/staff/candidates", auth, role("owner", "superadmin"), getStaffCandidates)
router.get("/staff", auth, role(...PRIVILEGED_ROLES), getStaff)
router.put("/staff/:id/role", auth, role("owner", "superadmin"), updateUserRole)

module.exports = router
