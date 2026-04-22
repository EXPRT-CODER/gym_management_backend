const Photo = require("../models/Photo")
const { serializePhoto } = require("../utils/serializers")

exports.uploadPhoto = async (req, res) => {
  try {
    const photoCount = await Photo.countDocuments({
      uploadedBy: req.user.id
    })

    if (photoCount >= 3 && req.user.role !== "admin") {
      return res.status(400).json({
        success: false,
        message: "Maximum 3 photos allowed"
      })
    }

    const photo = await Photo.create({
      title: req.body.title,
      category: req.body.category || "workout",
      url: req.file.path,
      uploadedBy: req.user.id
    })

    const populatedPhoto = await Photo.findById(photo._id).populate("uploadedBy", "name")

    res.json({
      success: true,
      message: "Photo uploaded successfully",
      photo: serializePhoto(populatedPhoto)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.getPhotos = async (req, res) => {
  try {
    const photos = await Photo.find()
      .sort({ createdAt: -1 })
      .populate("uploadedBy", "name")

    res.json({
      success: true,
      photos: photos.map(serializePhoto)
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}

exports.deletePhoto = async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id)

    if (!photo) {
      return res.status(404).json({
        success: false,
        message: "Photo not found"
      })
    }

    if (
      req.user.role !== "admin" &&
      photo.uploadedBy.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Access denied"
      })
    }

    await Photo.findByIdAndDelete(req.params.id)

    res.json({
      success: true,
      message: "Photo deleted successfully"
    })
  } catch (err) {
    res.status(500).json({ success: false, message: err.message })
  }
}
