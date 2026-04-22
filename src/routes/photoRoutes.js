const express = require("express")
const router = express.Router()
const auth = require("../middleware/authMiddleware")
const upload = require("../middleware/uploadMiddleware")
const {
  uploadPhoto,
  getPhotos,
  deletePhoto
} = require("../controllers/photoController")

router.get("/", auth, getPhotos)
router.post("/", auth, upload.single("img"), uploadPhoto)
router.delete("/:id", auth, deletePhoto)

module.exports = router