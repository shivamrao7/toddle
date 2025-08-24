const { query } = require("../utils/database");

/**
 * Like model for managing post likes
 */

/**
 * Like a post
 * @param {number} userId - User ID
 * @param {number} postId - Post ID
 * @returns {Promise<Object>} Like object
 */
const likePost = async (userId, postId) => {
  const result = await query(
    `INSERT INTO likes (user_id, post_id, created_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (user_id, post_id) DO NOTHING
     RETURNING *`,
    [userId, postId]
  );

  return result.rows[0];
};

/**
 * Unlike a post
 * @param {number} userId - User ID
 * @param {number} postId - Post ID
 * @returns {Promise<boolean>} Success status
 */
const unlikePost = async (userId, postId) => {
  const result = await query(
    "DELETE FROM likes WHERE user_id = $1 AND post_id = $2",
    [userId, postId]
  );

  return result.rowCount > 0;
};

/**
 * Check if a user has liked a post
 * @param {number} userId - User ID
 * @param {number} postId - Post ID
 * @returns {Promise<boolean>} True if liked
 */
const hasUserLikedPost = async (userId, postId) => {
  const result = await query(
    "SELECT id FROM likes WHERE user_id = $1 AND post_id = $2",
    [userId, postId]
  );

  return result.rows.length > 0;
};

/**
 * Get likes for a specific post
 * @param {number} postId - Post ID
 * @param {number} limit - Number of likes to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of likes with user info
 */
const getPostLikes = async (postId, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT l.id, l.created_at, u.id as user_id, u.username, u.full_name
     FROM likes l
     JOIN users u ON l.user_id = u.id
     WHERE l.post_id = $1
     ORDER BY l.created_at DESC
     LIMIT $2 OFFSET $3`,
    [postId, limit, offset]
  );

  return result.rows;
};

/**
 * Get posts liked by a specific user
 * @param {number} userId - User ID
 * @param {number} limit - Number of posts to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of liked posts
 */
const getUserLikes = async (userId, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT l.id, l.created_at, p.id as post_id, p.content, p.media_url, 
            u.id as author_id, u.username, u.full_name
     FROM likes l
     JOIN posts p ON l.post_id = p.id
     JOIN users u ON p.user_id = u.id
     WHERE l.user_id = $1 AND p.is_deleted = false
     ORDER BY l.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return result.rows;
};

/**
 * Get like count for a post
 * @param {number} postId - Post ID
 * @returns {Promise<number>} Number of likes
 */
const getPostLikeCount = async (postId) => {
  const result = await query(
    "SELECT COUNT(*) as count FROM likes WHERE post_id = $1",
    [postId]
  );

  return parseInt(result.rows[0].count);
};

/**
 * Toggle like/unlike status
 * @param {number} userId - User ID
 * @param {number} postId - Post ID
 * @returns {Promise<Object>} Object with action performed and current status
 */
const toggleLike = async (userId, postId) => {
  const isCurrentlyLiked = await hasUserLikedPost(userId, postId);
  
  if (isCurrentlyLiked) {
    await unlikePost(userId, postId);
    return { action: 'unliked', liked: false };
  } else {
    await likePost(userId, postId);
    return { action: 'liked', liked: true };
  }
};

module.exports = {
  likePost,
  unlikePost,
  hasUserLikedPost,
  getPostLikes,
  getUserLikes,
  getPostLikeCount,
  toggleLike
};
