const express = require("express");
const { body } = require("express-validator");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const validate = require("../middleware/validateMiddleware");
const {
    getProfile,
    updateProfile,
    changePassword,
    getAllUsers,
    deleteUser,
    toggleFavoriteLocation,
    toggleFavoriteTour,
    getFavorites
} = require("../controllers/userController");

const router = express.Router();

router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);
router.put(
    "/profile/password",
    protect,
    [
        body("currentPassword").notEmpty().withMessage("Current password is required"),
        body("newPassword").isLength({ min: 8 }).withMessage("New password must be at least 8 characters"),
        validate
    ],
    changePassword
);
router.get("/favorites", protect, getFavorites);
router.put("/favorites/locations/:locationId", protect, toggleFavoriteLocation);
router.put("/favorites/tours/:tourId", protect, toggleFavoriteTour);

router.get("/", protect, adminOnly, getAllUsers);
router.delete("/:id", protect, adminOnly, deleteUser);

module.exports = router;
