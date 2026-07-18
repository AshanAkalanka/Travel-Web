const Hotel = require("../models/Hotel");
const HotelBooking = require("../models/HotelBooking");
const { validateFakeCardPayment } = require("../utils/paymentUtils");

const restoreRooms = async (booking) => {
    const hotel = await Hotel.findById(booking.hotel);
    if (!hotel) return;
    hotel.availableRooms += booking.rooms;
    await hotel.save();
};

const createHotelBooking = async (req, res) => {
    const { hotelId, checkIn, checkOut, guests, rooms, paymentMethod = "card", paymentDetails } = req.body;
    const hotel = await Hotel.findById(hotelId);
    if (!hotel) return res.status(404).json({ message: "Hotel not found" });

    const arrival = new Date(checkIn);
    const departure = new Date(checkOut);
    const guestCount = Number(guests);
    const roomCount = Number(rooms);
    const nights = Math.ceil((departure - arrival) / 86400000);

    if (!checkIn || !checkOut || Number.isNaN(arrival.getTime()) || Number.isNaN(departure.getTime()) || nights < 1) {
        return res.status(400).json({ message: "Check-out must be after check-in" });
    }
    if (!Number.isInteger(guestCount) || guestCount < 1 || !Number.isInteger(roomCount) || roomCount < 1) {
        return res.status(400).json({ message: "Guests and rooms must be at least 1" });
    }
    if (roomCount > hotel.availableRooms) return res.status(400).json({ message: "Not enough rooms available" });
    if (paymentMethod !== "card") return res.status(400).json({ message: "Only card payments are supported" });

    const validatedCard = validateFakeCardPayment(paymentDetails);
    if (validatedCard.error) return res.status(400).json({ message: validatedCard.error });

    const booking = await HotelBooking.create({
        user: req.user._id,
        hotel: hotelId,
        checkIn: arrival,
        checkOut: departure,
        guests: guestCount,
        rooms: roomCount,
        nights,
        totalPrice: nights * roomCount * hotel.pricePerNight,
        paymentMethod,
        paymentStatus: "paid",
        paymentReference: `HOTEL-${Date.now()}`,
        paymentCard: validatedCard
    });

    hotel.availableRooms -= roomCount;
    await hotel.save();
    res.status(201).json(booking);
};

const getMyHotelBookings = async (req, res) => {
    const bookings = await HotelBooking.find({ user: req.user._id }).populate("hotel").sort({ createdAt: -1 });
    res.json(bookings);
};

const getAllHotelBookings = async (req, res) => {
    const bookings = await HotelBooking.find().populate("user", "name email").populate("hotel").sort({ createdAt: -1 });
    res.json(bookings);
};

const updateHotelBookingStatus = async (req, res) => {
    const booking = await HotelBooking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Hotel booking not found" });
    const previousStatus = booking.status;
    booking.status = req.body.status || booking.status;
    if (booking.status === "cancelled") booking.paymentStatus = "refunded";
    await booking.save();
    if (previousStatus !== "cancelled" && booking.status === "cancelled") await restoreRooms(booking);
    res.json(booking);
};

const cancelMyHotelBooking = async (req, res) => {
    const booking = await HotelBooking.findOne({ _id: req.params.id, user: req.user._id });
    if (!booking) return res.status(404).json({ message: "Hotel booking not found" });
    if (booking.status === "cancelled") return res.status(400).json({ message: "Booking already cancelled" });
    booking.status = "cancelled";
    booking.paymentStatus = "refunded";
    await booking.save();
    await restoreRooms(booking);
    res.json(booking);
};

module.exports = { createHotelBooking, getMyHotelBookings, getAllHotelBookings, updateHotelBookingStatus, cancelMyHotelBooking };
