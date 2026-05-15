const express = require("express");

const verifyJWT = require("../middleware/auth.middleware");
const {
  getAllProjectsController,
  getSingleProjectController,
  createProjectController,
  updateProjectController,
  deleteProjectController
} = require("../controllers/project.controller");

const router = express.Router();

// Public routes
router.get("/", getAllProjectsController);
router.get("/:id", getSingleProjectController);

// Protected routes
router.post("/", verifyJWT, createProjectController);
router.patch("/:id", verifyJWT, updateProjectController);
router.delete("/:id", verifyJWT, deleteProjectController);

module.exports = router;