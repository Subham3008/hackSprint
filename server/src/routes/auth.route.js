const express = require("express")
const { registerController, loggedInController, logoutController, getRefreshTokenController, getMeController } = require("../controllers/auth.controller")
const verifyJWT = require("../middleware/auth.middleware")


const router = express.Router()

router.post("/register", registerController)
router.post("/login", loggedInController)
router.post("/logout", verifyJWT, logoutController)
router.post("/refresh-token", getRefreshTokenController);
router.get("/me", verifyJWT, getMeController)

module.exports = router