const mongoose = require("mongoose");

const hotelBookingSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        hotel: { type: mongoose.Schema.Types.ObjectId, ref: "Hotel", required: true },
        checkIn: { type: Date, required: true },
        checkOut: { type: Date, required: true },
        guests: { type: Number, required: true, min: 1 },
        rooms: { type: Number, required: true, min: 1 },
        nights: { type: Number, required: true, min: 1 },
        totalPrice: { type: Number, required: true, min: 0 },
        paymentMethod: { type: String, enum: ["card"], default: "card" },
        paymentStatus: { type: String, enum: ["pending", "paid", "refunded"], default: "paid" },
        paymentReference: { type: String, default: "" },
        paymentCard: {
            holderName: { type: String, default: "" },
            brand: { type: String, default: "" },
            last4: { type: String, default: "" },
            expiryMonth: { type: String, default: "" },
            expiryYear: { type: String, default: "" }
        },
        status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending" }
    },
    { timestamps: true }
);

module.exports = mongoose.model("HotelBooking", hotelBookingSchema);
