const Hotel = require("../models/Hotel");

const recalculateRatings = (hotel) => {
    const reviewsCount = hotel.reviews.length;
    hotel.reviewsCount = reviewsCount;
    if (reviewsCount) {
        hotel.rating = Number((hotel.reviews.reduce((sum, review) => sum + review.rating, 0) / reviewsCount).toFixed(1));
    }
};

const buildGallery = (gallery = [], image = "") => {
    const cleaned = Array.isArray(gallery) ? gallery.filter(Boolean) : [];
    if (image && !cleaned.includes(image)) cleaned.unshift(image);
    return cleaned;
};

const normalizeHotel = (body) => {
    const gallery = buildGallery(body.gallery, body.image);
    const amenities = Array.isArray(body.amenities)
        ? body.amenities.map((item) => item.trim()).filter(Boolean)
        : `${body.amenities || ""}`.split(",").map((item) => item.trim()).filter(Boolean);

    return {
        ...body,
        name: body.name?.trim(),
        city: body.city?.trim(),
        country: body.country?.trim() || "Sri Lanka",
        address: body.address?.trim(),
        description: body.description?.trim(),
        roomType: body.roomType?.trim() || "Deluxe room",
        image: gallery[0] || body.image,
        gallery,
        amenities
    };
};

const getHotels = async (req, res) => {
    const { search, city, minPrice, maxPrice, minRating, featured, sort = "recommended" } = req.query;
    const query = {};
    if (city) query.city = new RegExp(city, "i");
    if (minPrice || maxPrice) {
        query.pricePerNight = {};
        if (minPrice) query.pricePerNight.$gte = Number(minPrice);
        if (maxPrice) query.pricePerNight.$lte = Number(maxPrice);
    }
    if (minRating) query.rating = { $gte: Number(minRating) };
    if (featured === "true") query.featured = true;
    if (search) {
        const expression = new RegExp(search, "i");
        query.$or = [{ name: expression }, { city: expression }, { country: expression }, { description: expression }];
    }

    const sorts = {
        recommended: { featured: -1, rating: -1, createdAt: -1 },
        priceAsc: { pricePerNight: 1 },
        priceDesc: { pricePerNight: -1 },
        ratingDesc: { rating: -1 }
    };
    const hotels = await Hotel.find(query)
        .select("-gallery")
        .sort(sorts[sort] || sorts.recommended);
    res.json(hotels);
};

const getHotelById = async (req, res) => {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) return res.status(404).json({ message: "Hotel not found" });
    res.json(hotel);
};

const createHotel = async (req, res) => {
    const hotel = await Hotel.create(normalizeHotel(req.body));
    res.status(201).json(hotel);
};

const updateHotel = async (req, res) => {
    const hotel = await Hotel.findByIdAndUpdate(req.params.id, normalizeHotel(req.body), { new: true, runValidators: true });
    if (!hotel) return res.status(404).json({ message: "Hotel not found" });
    res.json(hotel);
};

const deleteHotel = async (req, res) => {
    const hotel = await Hotel.findByIdAndDelete(req.params.id);
    if (!hotel) return res.status(404).json({ message: "Hotel not found" });
    res.json({ message: "Hotel deleted" });
};

const addHotelReview = async (req, res) => {
    const { rating, comment = "" } = req.body;
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) return res.status(404).json({ message: "Hotel not found" });

    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
        return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    const existingReview = hotel.reviews.find(
        (review) => review.user.toString() === req.user._id.toString()
    );

    if (existingReview) {
        existingReview.rating = numericRating;
        existingReview.comment = comment.trim();
    } else {
        hotel.reviews.push({
            user: req.user._id,
            userName: req.user.name,
            rating: numericRating,
            comment: comment.trim()
        });
    }

    recalculateRatings(hotel);
    await hotel.save();
    res.status(201).json(hotel);
};

const updateHotelReview = async (req, res) => {
    const { rating, comment = "" } = req.body;
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) return res.status(404).json({ message: "Hotel not found" });

    const reviewId = req.params.reviewId;
    const review = hotel.reviews.find((r) => r._id.toString() === reviewId);

    if (!review) {
        return res.status(404).json({ message: "Review not found" });
    }

    if (review.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
        return res.status(403).json({ message: "Not authorized to edit this review" });
    }

    if (rating !== undefined) {
        const numericRating = Number(rating);
        if (numericRating < 1 || numericRating > 5) {
            return res.status(400).json({ message: "Rating must be between 1 and 5" });
        }
        review.rating = numericRating;
    }

    if (comment !== undefined) {
        review.comment = comment.trim();
    }

    recalculateRatings(hotel);
    await hotel.save();
    res.json(hotel);
};

const deleteHotelReview = async (req, res) => {
    const hotel = await Hotel.findById(req.params.id);
    if (!hotel) return res.status(404).json({ message: "Hotel not found" });

    const reviewId = req.params.reviewId;
    const reviewIndex = hotel.reviews.findIndex(
        (r) => r._id.toString() === reviewId
    );

    if (reviewIndex === -1) {
        return res.status(404).json({ message: "Review not found" });
    }

    const review = hotel.reviews[reviewIndex];
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
        return res.status(403).json({ message: "Not authorized to delete this review" });
    }

    hotel.reviews.splice(reviewIndex, 1);
    recalculateRatings(hotel);
    await hotel.save();
    res.json(hotel);
};

module.exports = {
    getHotels,
    getHotelById,
    createHotel,
    updateHotel,
    deleteHotel,
    addHotelReview,
    updateHotelReview,
    deleteHotelReview
};
