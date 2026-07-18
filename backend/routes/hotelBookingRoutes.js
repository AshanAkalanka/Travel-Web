const express = require("express");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const { createHotelBooking, getMyHotelBookings, getAllHotelBookings, updateHotelBookingStatus, cancelMyHotelBooking } = require("../controllers/hotelBookingController");

const router = express.Router();
router.post("/", protect, createHotelBooking);
router.get("/my", protect, getMyHotelBookings);
router.put("/my/:id/cancel", protect, cancelMyHotelBooking);
router.get("/", protect, adminOnly, getAllHotelBookings);
router.put("/:id", protect, adminOnly, updateHotelBookingStatus);

module.exports = router;
