const express = require("express");
const { authenticateToken } = require("../middleware/auth");
const {
  addComment,
  editComment,
  removeComment,
  getComments,
  getComment,
} = require("../controllers/comments");

const router = express.Router();

/**
 * Comments routes
 */

// POST /api/comments/:id - Create a comment on a post
router.post("/:id", authenticateToken, addComment);

// PUT /api/comments/:id - Update a comment
router.put("/:id", authenticateToken, editComment);

// DELETE /api/comments/:id - Delete a comment
router.delete("/:id", authenticateToken, removeComment);

// GET /api/comments/:id - Get comments for a specific post
router.get("/:id", authenticateToken, getComments);

// GET /api/comments/single/:id - Get a specific comment by ID
router.get("/single/:id", authenticateToken, getComment);

module.exports = router;
