const {
  findUsersByName,
  getUserProfile,
  updateUserProfile,
  getUserById,
} = require("../models/user");
const {
  toggleFollow,
  getFollowing: getFollowingUsers,
  getFollowers: getFollowersList,
  getFollowCounts,
  isFollowing,
} = require("../models/follow");
const logger = require("../utils/logger");

/**
 * Search users by name
 */
const searchUsers = async (req, res) => {
  try {
    const { search } = req.query;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    if (!search || search.trim().length === 0) {
      return res.status(400).json({ error: "Search term is required" });
    }

    const users = await findUsersByName(search.trim(), limit, offset);

    res.json({
      users,
      pagination: {
        limit,
        offset,
        count: users.length,
      },
    });
  } catch (error) {
    logger.critical("Search users error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Follow/unfollow a user
 */
const followUser = async (req, res) => {
  try {
    const { id: targetUserId } = req.params;
    const { id: currentUserId } = req.user;

    if (parseInt(targetUserId) === currentUserId) {
      return res.status(400).json({ error: "Cannot follow yourself" });
    }

    // Check if target user exists
    const targetUser = await getUserById(parseInt(targetUserId));
    if (!targetUser) {
      return res.status(404).json({ error: "User not found" });
    }

    const result = await toggleFollow(currentUserId, parseInt(targetUserId));

    res.json({
      message: `Successfully ${result.action} user`,
      following: result.following,
    });
  } catch (error) {
    logger.critical("Follow user error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get user profile with follow stats
 */
const getUserProfileById = async (req, res) => {
  try {
    const { id: userId } = req.params;
    const currentUser = req.user;

    const profile = await getUserProfile(parseInt(userId));
    if (!profile) {
      return res.status(404).json({ error: "User not found" });
    }

    // Check if current user is following this user
    let isFollowingUser = false;
    if (currentUser && currentUser.id !== parseInt(userId)) {
      isFollowingUser = await isFollowing(currentUser.id, parseInt(userId));
    }

    res.json({
      profile: {
        ...profile,
        is_following: isFollowingUser,
      },
    });
  } catch (error) {
    logger.critical("Get user profile error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get followers of a user
 */
const getFollowers = async (req, res) => {
  try {
    const { id: userId } = req.params;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    // Check if user exists
    const user = await getUserById(parseInt(userId));
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const followers = await getFollowersList(parseInt(userId), limit, offset);

    res.json({
      followers,
      pagination: {
        limit,
        offset,
        count: followers.length,
      },
    });
  } catch (error) {
    logger.critical("Get followers error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get users that a user is following
 */
const getFollowing = async (req, res) => {
  try {
    const { id: userId } = req.params;
    const limit = parseInt(req.query.limit) || 20;
    const offset = parseInt(req.query.offset) || 0;

    // Check if user exists
    const user = await getUserById(parseInt(userId));
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const following = await getFollowingUsers(parseInt(userId), limit, offset);

    res.json({
      following,
      pagination: {
        limit,
        offset,
        count: following.length,
      },
    });
  } catch (error) {
    logger.critical("Get following error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Get follow stats for current user
 */
const getFollowStats = async (req, res) => {
  try {
    const { id: userId } = req.user;

    const stats = await getFollowCounts(userId);

    res.json({
      stats,
    });
  } catch (error) {
    logger.critical("Get follow stats error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

/**
 * Update current user profile
 */
const updateProfile = async (req, res) => {
  try {
    const { id: userId } = req.user;
    const { full_name } = req.body;

    if (!full_name || full_name.trim().length === 0) {
      return res.status(400).json({ error: "Full name is required" });
    }

    const updatedUser = await updateUserProfile(userId, { full_name: full_name.trim() });
    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    logger.critical("Update profile error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = {
  searchUsers,
  followUser,
  getUserProfileById,
  getFollowers,
  getFollowing,
  getFollowStats,
  updateProfile,
};
