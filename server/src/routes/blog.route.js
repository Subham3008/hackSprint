const express = require("express");
const verifyJWT = require("../middleware/auth.middleware");

const {
  createBlogController,
  getAllBlogsController,
  getMyBlogsController,
  getSingleBlogController,
  updateBlogController,
  deleteBlogController,
} = require("../controllers/blog.controller");


const router = express.Router();

// Public routes
router.get("/", getAllBlogsController);

// Protected route must come before "/:idOrSlug"
router.get("/my", verifyJWT, getMyBlogsController);

// Dynamic blog page route
router.get("/:idOrSlug", getSingleBlogController);

// Protected CRUD routes
router.post("/", verifyJWT, createBlogController);
router.patch("/:id", verifyJWT, updateBlogController);
router.delete("/:id", verifyJWT, deleteBlogController);

module.exports = router;