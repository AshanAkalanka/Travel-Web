const express = require("express");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const {
    getTours,
    getTourById,
    createTour,
    updateTour,
    deleteTour,
    addTourReview,
    updateTourReview,
    deleteTourReview
} = require("../controllers/tourController");

const router = express.Router();

router.get("/", getTours);
router.get("/:id", getTourById);
router.post("/:id/reviews", protect, addTourReview);
router.put("/:id/reviews/:reviewId", protect, updateTourReview);
router.delete("/:id/reviews/:reviewId", protect, deleteTourReview);
router.post("/", protect, adminOnly, createTour);
router.put("/:id", protect, adminOnly, updateTour);
router.delete("/:id", protect, adminOnly, deleteTour);

module.exports = router;
