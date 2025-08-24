const {
  createPost,
  getPostById,
  getPostsByUserId,
  deletePost,
  getFeedPosts,
  updatePost,
  searchPosts,
  createScheduledPost,
} = require("../models/post.js");
const { getPostLikeCount } = require("../models/like");
const { getPostCommentCount } = require("../models/comment");
const { hasUserLikedPost } = require("../models/like");
const logger = require("../utils/logger");

/**
 * Create a new post
 */
const create = async (req, res) => {
  try {
    const { content, media_url, comments_enabled } = req.validatedData;
    const userId = req.user.id;

    const post = await createPost({
      user_id: userId,
      content,
      media_url,
      comments_enabled,
    });

    logger.verbose(`User ${userId} created post ${post.id}`);

    res.status(201).json({
      message: "Post created successfully",
      post,
    });
  } catch (error) {
    logger.critical("Create post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get a single post by ID with likes and comments count
 */
const getById = async (req, res) => {
  try {
    const { post_id } = req.params;
    const currentUser = req.user;

    const post = await getPostById(parseInt(post_id));

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    // Get likes and comments count
    const [likesCount, commentsCount] = await Promise.all([
      getPostLikeCount(parseInt(post_id)),
      getPostCommentCount(parseInt(post_id))
    ]);

    // Check if current user has liked this post
    let hasLiked = false;
    if (currentUser) {
      hasLiked = await hasUserLikedPost(currentUser.id, parseInt(post_id));
    }

    res.json({
      post: {
        ...post,
        likes_count: likesCount,
        comments_count: commentsCount,
        has_liked: hasLiked,
      }
    });
  } catch (error) {
    logger.critical("Get post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get posts by a specific user
 */
const getUserPosts = async (req, res) => {
  try {
    const { user_id } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const posts = await getPostsByUserId(parseInt(user_id), limit, offset);

    res.json({
      posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Get user posts error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get current user's posts
 */
const getMyPosts = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const posts = await getPostsByUserId(userId, limit, offset);

    res.json({
      posts,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Get my posts error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Delete a post
 */
const remove = async (req, res) => {
  try {
    const { post_id } = req.params;
    const userId = req.user.id;

    const success = await deletePost(parseInt(post_id), userId);

    if (!success) {
      return res.status(404).json({ error: "Post not found or unauthorized" });
    }

    logger.verbose(`User ${userId} deleted post ${post_id}`);

    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    logger.critical("Delete post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get feed posts (posts from followed users + own posts)
 */
const getFeed = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    const posts = await getFeedPosts(userId, limit, offset);

    // Add likes and comments count to each post
    const postsWithStats = await Promise.all(
      posts.map(async (post) => {
        const [likesCount, commentsCount] = await Promise.all([
          getPostLikeCount(post.id),
          getPostCommentCount(post.id)
        ]);

        const hasLiked = await hasUserLikedPost(userId, post.id);

        return {
          ...post,
          likes_count: likesCount,
          comments_count: commentsCount,
          has_liked: hasLiked,
        };
      })
    );

    res.json({
      posts: postsWithStats,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Get feed error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Update a post
 */
const update = async (req, res) => {
  try {
    const { post_id } = req.params;
    const userId = req.user.id;
    const { content, media_url, comments_enabled } = req.body;

    const updatedPost = await updatePost(parseInt(post_id), userId, {
      content,
      media_url,
      comments_enabled,
    });

    if (!updatedPost) {
      return res.status(404).json({ error: "Post not found or unauthorized" });
    }

    logger.verbose(`User ${userId} updated post ${post_id}`);

    res.json({
      message: "Post updated successfully",
      post: updatedPost,
    });
  } catch (error) {
    logger.critical("Update post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Search posts by content
 */
const search = async (req, res) => {
  try {
    const { q } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({ error: "Search query is required" });
    }

    const posts = await searchPosts(q.trim(), limit, offset);

    // Add likes and comments count to each post
    const postsWithStats = await Promise.all(
      posts.map(async (post) => {
        const [likesCount, commentsCount] = await Promise.all([
          getPostLikeCount(post.id),
          getPostCommentCount(post.id)
        ]);

        return {
          ...post,
          likes_count: likesCount,
          comments_count: commentsCount,
        };
      })
    );

    res.json({
      posts: postsWithStats,
      pagination: {
        page,
        limit,
        hasMore: posts.length === limit,
      },
    });
  } catch (error) {
    logger.critical("Search posts error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Create a scheduled post
 */
const createScheduled = async (req, res) => {
  try {
    const { content, media_url, comments_enabled, scheduled_at } = req.validatedData;
    const userId = req.user.id;

    // Validate scheduled_at is in the future
    const scheduledDate = new Date(scheduled_at);
    if (scheduledDate <= new Date()) {
      return res.status(400).json({ error: "Scheduled time must be in the future" });
    }

    const post = await createScheduledPost({
      user_id: userId,
      content,
      media_url,
      comments_enabled,
      scheduled_at: scheduledDate,
    });

    logger.verbose(`User ${userId} created scheduled post ${post.id} for ${scheduled_at}`);

    res.status(201).json({
      message: "Scheduled post created successfully",
      post,
    });
  } catch (error) {
    logger.critical("Create scheduled post error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  create,
  getById,
  getUserPosts,
  getMyPosts,
  remove,
  getFeed,
  update,
  search,
  createScheduled,
};
