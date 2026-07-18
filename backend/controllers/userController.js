const bcrypt = require("bcryptjs");
const User = require("../models/User");

const getProfile = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Not authorized" });
    }

    const profile = await User.findById(req.user._id)
        .select("-password")
        .populate("favoriteLocations")
        .populate({
            path: "favoriteTours",
            populate: { path: "location" }
        });

    if (!profile) {
        return res.status(404).json({ message: "User not found" });
    }

    res.json(profile);
};

const updateProfile = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Not authorized" });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.profileImage = req.body.profileImage ?? user.profileImage;

    const updatedUser = await user.save();

    res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        profileImage: updatedUser.profileImage,
        favoriteLocations: updatedUser.favoriteLocations,
        favoriteTours: updatedUser.favoriteTours
    });
};

const changePassword = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Not authorized" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    const passwordMatches = await bcrypt.compare(req.body.currentPassword, user.password);
    if (!passwordMatches) {
        return res.status(400).json({ message: "Current password is incorrect" });
    }

    const reusesCurrentPassword = await bcrypt.compare(req.body.newPassword, user.password);
    if (reusesCurrentPassword) {
        return res.status(400).json({ message: "New password must be different from your current password" });
    }

    user.password = await bcrypt.hash(req.body.newPassword, 10);
    await user.save();

    res.json({ message: "Password changed successfully" });
};

const getAllUsers = async (req, res) => {
    const users = await User.find().select("-password");
    res.json(users);
};

const deleteUser = async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
};

const toggleFavoriteLocation = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Not authorized" });
    }

    const user = await User.findById(req.user._id);
    const locationId = req.params.locationId;

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    const exists = user.favoriteLocations.some((id) => id.toString() === locationId);
    user.favoriteLocations = exists
        ? user.favoriteLocations.filter((id) => id.toString() !== locationId)
        : [...user.favoriteLocations, locationId];

    await user.save();
    const updatedUser = await User.findById(req.user._id).select("-password");
    res.json(updatedUser);
};

const toggleFavoriteTour = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Not authorized" });
    }

    const user = await User.findById(req.user._id);
    const tourId = req.params.tourId;

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    const exists = user.favoriteTours.some((id) => id.toString() === tourId);
    user.favoriteTours = exists
        ? user.favoriteTours.filter((id) => id.toString() !== tourId)
        : [...user.favoriteTours, tourId];

    await user.save();
    const updatedUser = await User.findById(req.user._id).select("-password");
    res.json(updatedUser);
};

const getFavorites = async (req, res) => {
    if (!req.user) {
        return res.status(401).json({ message: "Not authorized" });
    }

    const user = await User.findById(req.user._id)
        .select("favoriteLocations favoriteTours")
        .populate("favoriteLocations")
        .populate({
            path: "favoriteTours",
            populate: { path: "location" }
        });

    if (!user) {
        return res.status(404).json({ message: "User not found" });
    }

    res.json({
        locations: user.favoriteLocations,
        tours: user.favoriteTours
    });
};

module.exports = {
    getProfile,
    updateProfile,
    changePassword,
    getAllUsers,
    deleteUser,
    toggleFavoriteLocation,
    toggleFavoriteTour,
    getFavorites
};
