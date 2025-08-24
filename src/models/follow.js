const { query } = require("../utils/database");

/**
 * Follow model for managing user relationships
 */

/**
 * Follow a user
 * @param {number} followerId - ID of the user who wants to follow
 * @param {number} followingId - ID of the user to be followed
 * @returns {Promise<Object>} Follow relationship
 */
const followUser = async (followerId, followingId) => {
  const result = await query(
    `INSERT INTO follows (follower_id, following_id, created_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (follower_id, following_id) DO NOTHING
     RETURNING *`,
    [followerId, followingId]
  );

  return result.rows[0];
};

/**
 * Unfollow a user
 * @param {number} followerId - ID of the user who wants to unfollow
 * @param {number} followingId - ID of the user to be unfollowed
 * @returns {Promise<boolean>} Success status
 */
const unfollowUser = async (followerId, followingId) => {
  const result = await query(
    "DELETE FROM follows WHERE follower_id = $1 AND following_id = $2",
    [followerId, followingId]
  );

  return result.rowCount > 0;
};

/**
 * Check if a user is following another user
 * @param {number} followerId - ID of the potential follower
 * @param {number} followingId - ID of the potential following
 * @returns {Promise<boolean>} True if following
 */
const isFollowing = async (followerId, followingId) => {
  const result = await query(
    "SELECT id FROM follows WHERE follower_id = $1 AND following_id = $2",
    [followerId, followingId]
  );

  return result.rows.length > 0;
};

/**
 * Get users that a user is following
 * @param {number} userId - User ID
 * @param {number} limit - Number of users to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of following users
 */
const getFollowing = async (userId, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT u.id, u.username, u.full_name, f.created_at as followed_at
     FROM follows f
     JOIN users u ON f.following_id = u.id
     WHERE f.follower_id = $1
     ORDER BY f.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return result.rows;
};

/**
 * Get users that follow a user
 * @param {number} userId - User ID
 * @param {number} limit - Number of users to fetch
 * @param {number} offset - Offset for pagination
 * @returns {Promise<Array>} Array of follower users
 */
const getFollowers = async (userId, limit = 20, offset = 0) => {
  const result = await query(
    `SELECT u.id, u.username, u.full_name, f.created_at as followed_at
     FROM follows f
     JOIN users u ON f.follower_id = u.id
     WHERE f.following_id = $1
     ORDER BY f.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );

  return result.rows;
};

/**
 * Get follow counts for a user
 * @param {number} userId - User ID
 * @returns {Promise<Object>} Object with following and followers count
 */
const getFollowCounts = async (userId) => {
  const followingResult = await query(
    "SELECT COUNT(*) as count FROM follows WHERE follower_id = $1",
    [userId]
  );

  const followersResult = await query(
    "SELECT COUNT(*) as count FROM follows WHERE following_id = $1",
    [userId]
  );

  return {
    following: parseInt(followingResult.rows[0].count),
    followers: parseInt(followersResult.rows[0].count)
  };
};

/**
 * Toggle follow/unfollow status
 * @param {number} followerId - ID of the user who wants to toggle follow
 * @param {number} followingId - ID of the user to be followed/unfollowed
 * @returns {Promise<Object>} Object with action performed and current status
 */
const toggleFollow = async (followerId, followingId) => {
  const isCurrentlyFollowing = await isFollowing(followerId, followingId);
  
  if (isCurrentlyFollowing) {
    await unfollowUser(followerId, followingId);
    return { action: 'unfollowed', following: false };
  } else {
    await followUser(followerId, followingId);
    return { action: 'followed', following: true };
  }
};

module.exports = {
  followUser,
  unfollowUser,
  isFollowing,
  getFollowing,
  getFollowers,
  getFollowCounts,
  toggleFollow
};
