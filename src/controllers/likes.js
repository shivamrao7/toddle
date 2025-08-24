const {
  toggleLike,
  getPostLikes,
  getUserLikes,
  getPostLikeCount,
  hasUserLikedPost,
} = require("../models/like");
const { getPostById } = require("../models/post");
const logger = require("../utils/logger");

/**
 * Like/unlike a post
 */
const likePost = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const { id: userId } = req.user;

    // Check if post exists
    const post = await getPostById(parseInt(postId));
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const result = await toggleLike(userId, parseInt(postId));

    res.json({
      message: `Successfully ${result.action} post`,
      liked: result.liked,
    });
  } catch (error) {
    logger.critical("Like post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get likes for a specific post
 */
const getPostLikesList = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    // Check if post exists
    const post = await getPostById(parseInt(postId));
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const likes = await getPostLikes(parseInt(postId), limit, offset);
    const totalLikes = await getPostLikeCount(parseInt(postId));

    res.json({
      likes,
      total_likes: totalLikes,
      pagination: {
        limit,
        offset,
        count: likes.length,
      },
    });
  } catch (error) {
    logger.critical("Get post likes error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get posts liked by current user
 */
const getMyLikes = async (req, res) => {
  try {
    const { id: userId } = req.user;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    const likedPosts = await getUserLikes(userId, limit, offset);

    res.json({
      liked_posts: likedPosts,
      pagination: {
        limit,
        offset,
        count: likedPosts.length,
      },
    });
  } catch (error) {
    logger.critical("Get my likes error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Check if current user has liked a post
 */
const checkIfLiked = async (req, res) => {
  try {
    const { id: postId } = req.params;
    const { id: userId } = req.user;

    // Check if post exists
    const post = await getPostById(parseInt(postId));
    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    const hasLiked = await hasUserLikedPost(userId, parseInt(postId));

    res.json({
      liked: hasLiked,
    });
  } catch (error) {
    logger.critical("Check if liked error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  likePost,
  getPostLikesList,
  getMyLikes,
  checkIfLiked,
};
