const express = require("express");

const {
  createProfileController,
  getMyProfileController,
  updateMyProfileController,
  getAllProfilesController,
  getProfileByUserIdController,
} = require("../controllers/profile.controller");
const verifyJWT = require("../middleware/auth.middleware");





const router = express.Router();

router.post("/", verifyJWT, createProfileController);

router.get("/me", verifyJWT, getMyProfileController);

router.patch("/me", verifyJWT, updateMyProfileController);

router.get("/", getAllProfilesController);

router.get("/:userId", getProfileByUserIdController);

module.exports = router;
