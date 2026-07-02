const mongoose = require("mongoose");

const locationSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },
        country: {
            type: String,
            required: true,
            trim: true
        },
        city: {
            type: String,
            required: true,
            trim: true
        },
        description: {
            type: String,
            required: true
        },
        image: {
            type: String,
            required: true
        },
        gallery: {
            type: [String],
            default: []
        },
        priceFrom: {
            type: Number,
            required: true
        },
        category: {
            type: String,
            enum: ["beach", "mountain", "city", "adventure", "culture"],
            default: "city"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Location", locationSchema);
