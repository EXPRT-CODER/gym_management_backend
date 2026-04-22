const express = require("express")
const router = express.Router()
const auth = require("../middleware/authMiddleware")
const upload = require("../middleware/uploadMiddleware")
const {
  getProfile,
  updateProfile,
  updateProfileAvatar,
  changePassword
} = require("../controllers/userController")

router.get("/profile", auth, getProfile)
router.put("/profile", auth, updateProfile)
router.post("/profile/avatar", auth, upload.single("avatar"), updateProfileAvatar)
router.put("/profile/avatar", auth, upload.single("avatar"), updateProfileAvatar)
router.put("/password", auth, changePassword)

module.exports = router
