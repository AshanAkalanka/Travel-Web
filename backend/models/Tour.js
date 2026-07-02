const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        userName: {
            type: String,
            required: true
        },
        rating: {
            type: Number,
            required: true,
            min: 1,
            max: 5
        },
        comment: {
            type: String,
            trim: true,
            default: ""
        }
    },
    { timestamps: true }
);

const tourSchema = new mongoose.Schema(
    {
        location: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Location",
            required: true
        },
        title: {
            type: String,
            required: true
        },
        image: {
            type: String,
            default: ""
        },
        gallery: {
            type: [String],
            default: []
        },
        duration: {
            type: String,
            required: true
        },
        price: {
            type: Number,
            required: true
        },
        availableSlots: {
            type: Number,
            required: true,
            default: 10
        },
        startDate: {
            type: Date,
            required: true
        },
        description: {
            type: String,
            required: true
        },
        reviews: {
            type: [reviewSchema],
            default: []
        },
        averageRating: {
            type: Number,
            default: 0
        },
        reviewsCount: {
            type: Number,
            default: 0
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Tour", tourSchema);
