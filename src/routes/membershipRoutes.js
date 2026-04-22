const express = require("express")
const router = express.Router()
const auth = require("../middleware/authMiddleware")
const role = require("../middleware/roleMiddleware")
const {
  getPlans,
  updateMembership
} = require("../controllers/membershipController")
const { PRIVILEGED_ROLES } = require("../utils/access")

router.get("/", auth, getPlans)
router.put("/:userId", auth, role(...PRIVILEGED_ROLES), updateMembership)

module.exports = router
