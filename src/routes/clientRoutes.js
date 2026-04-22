const express = require("express")
const router = express.Router()
const {
  getClients,
  addClient,
  updateClient,
  deleteClient
} = require("../controllers/clientController")
const auth = require("../middleware/authMiddleware")
const role = require("../middleware/roleMiddleware")
const { PRIVILEGED_ROLES } = require("../utils/access")

router.get("/", auth, role(...PRIVILEGED_ROLES), getClients)
router.post("/", auth, role(...PRIVILEGED_ROLES), addClient)
router.put("/:id", auth, role(...PRIVILEGED_ROLES), updateClient)
router.delete("/:id", auth, role(...PRIVILEGED_ROLES), deleteClient)

module.exports = router
