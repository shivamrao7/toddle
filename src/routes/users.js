const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const { validateRequest, updateProfileSchema } = require("../utils/validation");
const {
  searchUsers,
  followUser,
  getUserProfileById,
  getFollowers,
  getFollowing,
  getFollowStats,
  updateProfile,
} = require("../controllers/users");

const router = express.Router();

/**
 * User-related routes
 */

// GET /api/users/search - Search users by name
router.get("/search", authenticateToken, searchUsers);

// POST /api/users/:id/follow - Follow/unfollow a user
router.post("/:id/follow", authenticateToken, followUser);

// GET /api/users/:id - Get user profile with follow stats
router.get("/:id", authenticateToken, getUserProfileById);

// GET /api/users/:id/followers - Get followers of a user
router.get("/:id/followers", authenticateToken, getFollowers);

// GET /api/users/:id/following - Get users that a user is following
router.get("/:id/following", authenticateToken, getFollowing);

// GET /api/users/stats - Get follow stats for current user
router.get("/stats", authenticateToken, getFollowStats);

// PUT /api/users/profile - Update current user profile
router.put("/profile", authenticateToken, validateRequest(updateProfileSchema), updateProfile);

module.exports = router;
