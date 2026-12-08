const mongoose = require("mongoose");

const hotelReviewSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        userName: { type: String, required: true, trim: true },
        rating: { type: Number, required: true, min: 1, max: 5 },
        comment: { type: String, trim: true, default: "" }
    },
    { timestamps: true }
);

const hotelSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        city: { type: String, required: true, trim: true },
        country: { type: String, default: "Sri Lanka", trim: true },
        address: { type: String, required: true, trim: true },
        description: { type: String, required: true, trim: true },
        image: { type: String, default: "" },
        gallery: { type: [String], default: [] },
        pricePerNight: { type: Number, required: true, min: 0 },
        rating: { type: Number, default: 4.5, min: 0, max: 5 },
        reviewsCount: { type: Number, default: 0, min: 0 },
        availableRooms: { type: Number, default: 10, min: 0 },
        roomType: { type: String, default: "Deluxe room", trim: true },
        amenities: { type: [String], default: [] },
        reviews: { type: [hotelReviewSchema], default: [] },
        featured: { type: Boolean, default: false }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Hotel", hotelSchema);
