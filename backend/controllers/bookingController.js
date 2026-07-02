const Booking = require("../models/Booking");
const Tour = require("../models/Tour");

const normalizeCardNumber = (value = "") => value.replace(/\D/g, "");

const detectCardBrand = (cardNumber) => {
    if (/^4\d{12}(\d{3}){0,2}$/.test(cardNumber)) return "Visa";
    if (/^5[1-5]\d{14}$/.test(cardNumber)) return "Mastercard";
    if (/^3[47]\d{13}$/.test(cardNumber)) return "American Express";
    if (/^6(?:011|5\d{2})\d{12}$/.test(cardNumber)) return "Discover";
    return "Card";
};

const isValidCardNumber = (cardNumber) => {
    if (!/^\d{13,19}$/.test(cardNumber)) return false;

    let sum = 0;
    let shouldDouble = false;

    for (let index = cardNumber.length - 1; index >= 0; index -= 1) {
        let digit = Number(cardNumber[index]);

        if (shouldDouble) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }

        sum += digit;
        shouldDouble = !shouldDouble;
    }

    return sum % 10 === 0;
};

const parseExpiry = (expiry = "") => {
    const cleaned = expiry.replace(/\s/g, "");
    const [month, year] = cleaned.split("/");

    return {
        month: month || "",
        year: year || ""
    };
};

const validateFakeCardPayment = (paymentDetails = {}) => {
    const holderName = paymentDetails.holderName?.trim() || "";
    const cardNumber = normalizeCardNumber(paymentDetails.cardNumber);
    const cvv = `${paymentDetails.cvv || ""}`.replace(/\D/g, "");
    const { month, year } = parseExpiry(paymentDetails.expiry);

    if (holderName.length < 3) {
        return { error: "Cardholder name is required" };
    }

    if (!isValidCardNumber(cardNumber)) {
        return { error: "Enter a valid card number" };
    }

    if (!/^\d{2}$/.test(month) || Number(month) < 1 || Number(month) > 12) {
        return { error: "Enter a valid expiry month" };
    }

    if (!/^\d{2}$/.test(year)) {
        return { error: "Enter a valid expiry year" };
    }

    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;
    const expiryYear = Number(year);
    const expiryMonth = Number(month);

    if (expiryYear < currentYear || (expiryYear === currentYear && expiryMonth < currentMonth)) {
        return { error: "Card has expired" };
    }

    if (!/^\d{3,4}$/.test(cvv)) {
        return { error: "Enter a valid CVV" };
    }

    return {
        holderName,
        brand: detectCardBrand(cardNumber),
        last4: cardNumber.slice(-4),
        expiryMonth: month,
        expiryYear: year
    };
};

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
