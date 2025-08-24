const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const {
  likePost,
  getPostLikesList,
  getMyLikes,
  checkIfLiked,
} = require("../controllers/likes");

const router = express.Router();

/**
 * Likes routes
 */

// POST /api/likes/:id - Like/unlike a post
router.post("/:id", authenticateToken, likePost);

// GET /api/likes/:id - Get likes for a specific post
router.get("/:id", authenticateToken, getPostLikesList);

// GET /api/likes/my - Get posts liked by current user
router.get("/my", authenticateToken, getMyLikes);

// GET /api/likes/:id/check - Check if current user has liked a post
router.get("/:id/check", authenticateToken, checkIfLiked);

module.exports = router;
