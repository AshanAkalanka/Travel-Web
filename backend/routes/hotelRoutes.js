const express = require("express");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const {
    getHotels,
    getHotelById,
    createHotel,
    updateHotel,
    deleteHotel,
    addHotelReview,
    updateHotelReview,
    deleteHotelReview
} = require("../controllers/hotelController");

const router = express.Router();
router.get("/", getHotels);
router.get("/:id", getHotelById);
router.post("/:id/reviews", protect, addHotelReview);
router.put("/:id/reviews/:reviewId", protect, updateHotelReview);
router.delete("/:id/reviews/:reviewId", protect, deleteHotelReview);
router.post("/", protect, adminOnly, createHotel);
router.put("/:id", protect, adminOnly, updateHotel);
router.delete("/:id", protect, adminOnly, deleteHotel);

module.exports = router;
