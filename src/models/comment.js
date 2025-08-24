const { query } = require("../utils/database");

/**
 * Comment model for managing post comments
 */

/**
 * Create a new comment
 * @param {Object} commentData - Comment data
 * @returns {Promise<Object>} Created comment
 */
const createComment = async ({ user_id, post_id, content }) => {
  const result = await query(
    `INSERT INTO comments (user_id, post_id, content, created_at, is_deleted)
     VALUES ($1, $2, $3, NOW(), false)
     RETURNING id, user_id, post_id, content, created_at`,
    [user_id, post_id, content]
  );

  return result.rows[0];
};

/**
 * Update a comment
 * @param {number} commentId - Comment ID
 * @param {number} userId - User ID (for ownership verification)
 * @param {string} content - New comment content
 * @returns {Promise<Object|null>} Updated comment or null
 */
const updateComment = async (commentId, userId, content) => {
  const result = await query(
    `UPDATE comments 
     SET content = $1, updated_at = NOW()
     WHERE id = $2 AND user_id = $3 AND is_deleted = false
     RETURNING id, user_id, post_id, content, created_at, updated_at`,
    [content, commentId, userId]
  );

  return result.rows[0] || null;
};

/**
 * Delete a comment (soft delete)
 * @param {number} commentId - Comment ID
 * @param {number} userId - User ID (for ownership verification)
 * @returns {Promise<boolean>} Success status
 */
const deleteComment = async (commentId, userId) => {
  const result = await query(
    `UPDATE comments 
     SET is_deleted = true, updated_at = NOW()
     WHERE id = $1 AND user_id = $2`,
    [commentId, userId]
  );

  return result.rowCount > 0;
};

/**
 * Get comment by ID
 * @param {number} commentId - Comment ID
 * @returns {Promise<Object|null>} Comment object or null
 */
const getCommentById = async (commentId) => {
  const result = await query(
    `SELECT c.*, u.username, u.full_name
     FROM comments c
     JOIN users u ON c.user_id = u.id
     WHERE c.id = $1 AND c.is_deleted = false`,
    [commentId]
  );

  return result.rows[0] || null;
};

/**
 * Get comments for a specific post
 * @param {number} postId - Post ID
 * @param {number} limit - Number of comments to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of comments
 */
const getPostComments = async (postId, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT c.id, c.content, c.created_at, c.updated_at,
            u.id as user_id, u.username, u.full_name
     FROM comments c
     JOIN users u ON c.user_id = u.id
     WHERE c.post_id = $1 AND c.is_deleted = false
     ORDER BY c.created_at ASC
     LIMIT $2 OFFSET $3`,
    [postId, limit, offset]
  );

  return result.rows;
};

/**
 * Get comment count for a post
 * @param {number} postId - Post ID
 * @returns {Promise<number>} Number of comments
 */
const getPostCommentCount = async (postId) => {
  const result = await query(
    "SELECT COUNT(*) as count FROM comments WHERE post_id = $1 AND is_deleted = false",
    [postId]
  );

  return parseInt(result.rows[0].count);
};

/**
 * Check if a user owns a comment
 * @param {number} commentId - Comment ID
 * @param {number} userId - User ID
 * @returns {Promise<boolean>} True if user owns the comment
 */
const isCommentOwner = async (commentId, userId) => {
  const result = await query(
    "SELECT id FROM comments WHERE id = $1 AND user_id = $2 AND is_deleted = false",
    [commentId, userId]
  );

  return result.rows.length > 0;
};

/**
 * Get comments by a specific user
 * @param {number} userId - User ID
 * @param {number} limit - Number of comments to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of user's comments
 */
const getUserComments = async (userId, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT c.id, c.content, c.created_at, c.updated_at,
            p.id as post_id, p.content as post_content,
            u.id as post_author_id, u.username as post_author_username
     FROM comments c
     JOIN posts p ON c.post_id = p.id
     JOIN users u ON p.user_id = u.id
     WHERE c.user_id = $1 AND c.is_deleted = false AND p.is_deleted = false
     ORDER BY c.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return result.rows;
};

module.exports = {
  createComment,
  updateComment,
  deleteComment,
  getCommentById,
  getPostComments,
  getPostCommentCount,
  isCommentOwner,
  getUserComments
};
