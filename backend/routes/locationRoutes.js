const express = require("express");
const protect = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");
const {
    getLocations,
    getLocationById,
    createLocation,
    updateLocation,
    deleteLocation
} = require("../controllers/locationController");

const router = express.Router();

router.get("/", getLocations);
router.get("/:id", getLocationById);
router.post("/", protect, adminOnly, createLocation);
router.put("/:id", protect, adminOnly, updateLocation);
router.delete("/:id", protect, adminOnly, deleteLocation);

module.exports = router;