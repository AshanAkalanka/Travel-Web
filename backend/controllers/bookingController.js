const Booking = require("../models/Booking");
const Tour = require("../models/Tour");
const { validateFakeCardPayment } = require("../utils/paymentUtils");

const restoreSlotsIfNeeded = async (booking) => {
    if (booking.status !== "cancelled") return;

    const tour = await Tour.findById(booking.tour);
    if (!tour) return;

    tour.availableSlots += booking.travelers;
    await tour.save();
};

const createBooking = async (req, res) => {
    const { tourId, travelers, travelDate, paymentMethod = "card", paymentDetails } = req.body;

    const tour = await Tour.findById(tourId);
    if (!tour) {
        return res.status(404).json({ message: "Tour not found" });
    }

    const travelerCount = Number(travelers);

    if (!Number.isInteger(travelerCount) || travelerCount < 1) {
        return res.status(400).json({ message: "Travelers must be at least 1" });
    }

    if (tour.availableSlots < travelerCount) {
        return res.status(400).json({ message: "Not enough slots available" });
    }

    if (paymentMethod !== "card") {
        return res.status(400).json({ message: "Only card payments are supported" });
    }

    const validatedCard = validateFakeCardPayment(paymentDetails);
    if (validatedCard.error) {
        return res.status(400).json({ message: validatedCard.error });
    }

    const totalPrice = travelerCount * tour.price;

    const booking = await Booking.create({
        user: req.user._id,
        tour: tourId,
        travelers: travelerCount,
        totalPrice,
        travelDate: travelDate || tour.startDate,
        paymentMethod,
        paymentStatus: "paid",
        paymentReference: `PAY-${Date.now()}`,
        paymentCard: validatedCard
    });

    tour.availableSlots -= travelerCount;
    await tour.save();

    res.status(201).json(booking);
};

const getMyBookings = async (req, res) => {
    const bookings = await Booking.find({ user: req.user._id })
        .populate({
            path: "tour",
            populate: { path: "location" }
        })
        .sort({ createdAt: -1 });

    res.json(bookings);
};

const getAllBookings = async (req, res) => {
    const bookings = await Booking.find()
        .populate("user", "name email")
        .populate({
            path: "tour",
            populate: { path: "location" }
        })
        .sort({ createdAt: -1 });

    res.json(bookings);
};

const updateBookingStatus = async (req, res) => {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
    }

    const previousStatus = booking.status;
    booking.status = req.body.status || booking.status;

    if (booking.status === "cancelled") {
        booking.paymentStatus = "refunded";
    }

    await booking.save();

    if (previousStatus !== "cancelled" && booking.status === "cancelled") {
        await restoreSlotsIfNeeded(booking);
    }

    res.json(booking);
};

const cancelMyBooking = async (req, res) => {
    const booking = await Booking.findOne({ _id: req.params.id, user: req.user._id });

    if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.status === "cancelled") {
        return res.status(400).json({ message: "Booking already cancelled" });
    }

    booking.status = "cancelled";
    booking.paymentStatus = "refunded";
    await booking.save();
    await restoreSlotsIfNeeded(booking);

    res.json(booking);
};

module.exports = {
    createBooking,
    getMyBookings,
    getAllBookings,
    updateBookingStatus,
    cancelMyBooking
};
