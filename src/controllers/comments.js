const {
  createComment,
  updateComment,
  deleteComment,
  getPostComments,
  getCommentById,
  getPostCommentCount,
  isCommentOwner,
} = require("../models/comment");
const { getPostById } = require("../models/post");
const logger = require("../utils/logger");

/**
 * Create a comment on a post
 */
const addComment = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const { id: userId } = req.user;
    const { content } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: "Comment content is required" });
    }

    // Check if post exists and comments are enabled
    const post = await getPostById(parseInt(postId));
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    if (!post.comments_enabled) {
      return res.status(400).json({ error: "Comments are disabled for this post" });
    }

    const comment = await createComment({
      user_id: userId,
      post_id: parseInt(postId),
      content: content.trim(),
    });

    res.status(201).json({
      message: "Comment added successfully",
      comment,
    });
  } catch (error) {
    logger.critical("Add comment error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Update a comment
 */
const editComment = async (req, res) => {
  try {
    const { id: commentId } = req.params;
    const { id: userId } = req.user;
    const { content } = req.body;

    if (!content || content.trim().length === 0) {
      return res.status(400).json({ error: "Comment content is required" });
    }

    // Check if comment exists and user owns it
    const comment = await getCommentById(parseInt(commentId));
    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    if (comment.user_id !== userId) {
      return res.status(403).json({ error: "You can only edit your own comments" });
    }

    const updatedComment = await updateComment(parseInt(commentId), userId, content.trim());

    res.json({
      message: "Comment updated successfully",
      comment: updatedComment,
    });
  } catch (error) {
    logger.critical("Edit comment error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Delete a comment
 */
const removeComment = async (req, res) => {
  try {
    const { id: commentId } = req.params;
    const { id: userId } = req.user;

    // Check if comment exists and user owns it
    const comment = await getCommentById(parseInt(commentId));
    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    if (comment.user_id !== userId) {
      return res.status(403).json({ error: "You can only delete your own comments" });
    }

    const success = await deleteComment(parseInt(commentId), userId);

    if (success) {
      res.json({
        message: "Comment deleted successfully",
      });
    } else {
      res.status(500).json({ error: "Failed to delete comment" });
    }
  } catch (error) {
    logger.critical("Delete comment error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get comments for a specific post
 */
const getComments = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    // Check if post exists
    const post = await getPostById(parseInt(postId));
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const comments = await getPostComments(parseInt(postId), limit, offset);
    const totalComments = await getPostCommentCount(parseInt(postId));

    res.json({
      comments,
      total_comments: totalComments,
      pagination: {
        limit,
        offset,
        count: comments.length,
      },
    });
  } catch (error) {
    logger.critical("Get comments error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get a specific comment by ID
 */
const getComment = async (req, res) => {
  try {
    const { id: commentId } = req.params;

    const comment = await getCommentById(parseInt(commentId));
    if (!comment) {
      return res.status(404).json({ error: "Comment not found" });
    }

    res.json({
      comment,
    });
  } catch (error) {
    logger.critical("Get comment error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  addComment,
  editComment,
  removeComment,
  getComments,
  getComment,
};
