const express = require("express");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const {
    getProfile,
    updateProfile,
    getAllUsers,
    deleteUser,
    toggleFavoriteLocation,
    toggleFavoriteTour,
    getFavorites
} = require("../controllers/userController");

const router = express.Router();

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.get("/favorites", protect, getFavorites);
router.put("/favorites/locations/:locationId", protect, toggleFavoriteLocation);
router.put("/favorites/tours/:tourId", protect, toggleFavoriteTour);

router.get("/", protect, adminOnly, getAllUsers);
router.delete("/:id", protect, adminOnly, deleteUser);

module.exports = router;
