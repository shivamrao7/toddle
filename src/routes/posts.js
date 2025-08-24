const express = require("express");
const { validateRequest, createPostSchema, updatePostSchema, scheduledPostSchema } = require("../utils/validation");
const {
	create,
	getById,
	getUserPosts,
	getMyPosts,
	remove,
	getFeed,
	update,
	search,
	createScheduled,
} = require("../controllers/posts");
const { authenticateToken, optionalAuth } = require("../middleware/auth");

const router = express.Router();

/**
 * Posts routes
 */

// POST /api/posts - Create a new post
router.post("/", authenticateToken, validateRequest(createPostSchema), create);

// POST /api/posts/scheduled - Create a scheduled post
router.post("/scheduled", authenticateToken, validateRequest(scheduledPostSchema), createScheduled);

// GET /api/posts/feed - Get feed posts (posts from followed users + own posts)
router.get("/feed", authenticateToken, getFeed);

// GET /api/posts/search - Search posts by content
router.get("/search", optionalAuth, search);

// GET /api/posts/my - Get current user's posts
router.get("/my", authenticateToken, getMyPosts);

// GET /api/posts/:post_id - Get a single post by ID
router.get("/:post_id", optionalAuth, getById);

// GET /api/posts/user/:user_id - Get posts by a specific user
router.get("/user/:user_id", optionalAuth, getUserPosts);

// PUT /api/posts/:post_id - Update a post
router.put("/:post_id", authenticateToken, validateRequest(updatePostSchema), update);

// DELETE /api/posts/:post_id - Delete a post
router.delete("/:post_id", authenticateToken, remove);

module.exports = router;
