const toIsoString = (value) => {
  if (!value) {
    return null
  }

  return new Date(value).toISOString()
}

const serializeMembership = (membership = {}) => ({
  type: membership.type || "Unassigned",
  status: membership.status || "Pending",
  price: membership.price ?? 0,
  startDate: toIsoString(membership.startDate),
  expiryDate: toIsoString(membership.expiryDate),
  nextReminderDate: toIsoString(membership.nextReminderDate)
})

const serializeUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  avatar: user.avatar || "",
  joinDate: toIsoString(user.joinDate || user.createdAt),
  createdAt: toIsoString(user.createdAt),
  membership: serializeMembership(user.membership)
})

const serializePhoto = (photo) => {
  const uploadedBy =
    photo.uploadedBy && typeof photo.uploadedBy === "object"
      ? {
          id: photo.uploadedBy._id?.toString?.() || "",
          name: photo.uploadedBy.name || "Unknown"
        }
      : null

  return {
    id: photo._id.toString(),
    title: photo.title,
    url: photo.url,
    category: photo.category || "workout",
    uploadedAt: toIsoString(photo.createdAt),
    uploadedBy
  }
}

module.exports = {
  serializeMembership,
  serializePhoto,
  serializeUser
}
