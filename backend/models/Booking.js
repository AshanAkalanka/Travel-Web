const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        tour: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Tour",
            required: true
        },
        travelers: {
            type: Number,
            required: true,
            min: 1
        },
        totalPrice: {
            type: Number,
            required: true
        },
        travelDate: {
            type: Date,
            required: true
        },
        paymentMethod: {
            type: String,
            enum: ["card"],
            default: "card"
        },
        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "refunded"],
            default: "paid"
        },
        paymentReference: {
            type: String,
            default: ""
        },
        paymentCard: {
            holderName: {
                type: String,
                default: ""
            },
            brand: {
                type: String,
                default: ""
            },
            last4: {
                type: String,
                default: ""
            },
            expiryMonth: {
                type: String,
                default: ""
            },
            expiryYear: {
                type: String,
                default: ""
            }
        },
        status: {
            type: String,
            enum: ["pending", "confirmed", "cancelled"],
            default: "pending"
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
