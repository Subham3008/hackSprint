const express = require("express")
const { registerController, loggedInController } = require("../controllers/auth.controller")


const router = express.Router()

router.post("/register", registerController)
router.post("/login", loggedInController)

module.exports = router