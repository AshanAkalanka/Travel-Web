const Tour = require("../models/Tour");

const buildGallery = (gallery = [], image = "") => {
    const cleaned = Array.isArray(gallery)
        ? gallery.filter(Boolean)
        : [];

    if (image && !cleaned.includes(image)) {
        cleaned.unshift(image);
    }

    return cleaned;
};

const recalculateRatings = (tour) => {
    const reviewsCount = tour.reviews.length;
    const averageRating = reviewsCount
        ? Number((tour.reviews.reduce((sum, review) => sum + review.rating, 0) / reviewsCount).toFixed(1))
        : 0;

    tour.reviewsCount = reviewsCount;
    tour.averageRating = averageRating;
};

const getTours = async (req, res) => {
    const {
        search,
        location,
        minPrice,
        maxPrice,
        startDate,
        minRating,
        sort = "newest"
    } = req.query;

    const query = {};

    if (location) query.location = location;
    if (startDate) query.startDate = { $gte: new Date(startDate) };
    if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (minRating) {
        query.averageRating = { $gte: Number(minRating) };
    }

    const sortOptions = {
        newest: { createdAt: -1 },
        priceAsc: { price: 1 },
        priceDesc: { price: -1 },
        dateAsc: { startDate: 1 },
        ratingDesc: { averageRating: -1 }
    };

    let tours = await Tour.find(query)
        .select("-gallery")
        .populate("location", "title city country image category")
        .sort(sortOptions[sort] || sortOptions.newest);

    if (search) {
        const term = search.toLowerCase();
        tours = tours.filter((tour) =>
            [tour.title, tour.description, tour.location?.title, tour.location?.city, tour.location?.country]
                .filter(Boolean)
                .some((value) => value.toLowerCase().includes(term))
        );
    }

    res.json(tours);
};

const getTourById = async (req, res) => {
    const tour = await Tour.findById(req.params.id).populate("location");
    if (!tour) {
        return res.status(404).json({ message: "Tour not found" });
    }
    res.json(tour);
};

const createTour = async (req, res) => {
    const gallery = buildGallery(req.body.gallery, req.body.image);

    const tour = await Tour.create({
        location: req.body.location,
        title: req.body.title?.trim(),
        image: gallery[0] || req.body.image,
        gallery,
        duration: req.body.duration?.trim(),
        price: req.body.price,
        availableSlots: req.body.availableSlots,
        startDate: req.body.startDate,
        description: req.body.description?.trim()
    });
    res.status(201).json(tour);
};

const updateTour = async (req, res) => {
    const gallery = buildGallery(req.body.gallery, req.body.image);

    const updated = await Tour.findByIdAndUpdate(req.params.id, {
        ...req.body,
        title: req.body.title?.trim(),
        image: gallery[0] || req.body.image,
        gallery,
        duration: req.body.duration?.trim(),
        description: req.body.description?.trim()
    }, {
        new: true
    });
    res.json(updated);
};

const deleteTour = async (req, res) => {
    await Tour.findByIdAndDelete(req.params.id);
    res.json({ message: "Tour deleted" });
};

const addTourReview = async (req, res) => {
    const { rating, comment = "" } = req.body;
    const tour = await Tour.findById(req.params.id);

    if (!tour) {
        return res.status(404).json({ message: "Tour not found" });
    }

    const existingReview = tour.reviews.find(
        (review) => review.user.toString() === req.user._id.toString()
    );

    if (existingReview) {
        existingReview.rating = Number(rating);
        existingReview.comment = comment.trim();
    } else {
        tour.reviews.push({
            user: req.user._id,
            userName: req.user.name,
            rating: Number(rating),
            comment: comment.trim()
        });
    }

    recalculateRatings(tour);
    await tour.save();

    const populatedTour = await Tour.findById(tour._id).populate("location");
    res.status(201).json(populatedTour);
};

const updateTourReview = async (req, res) => {
    const { rating, comment = "" } = req.body;
    const tour = await Tour.findById(req.params.id);

    if (!tour) {
        return res.status(404).json({ message: "Tour not found" });
    }

    const reviewId = req.params.reviewId;
    const review = tour.reviews.find(
        (r) => r._id.toString() === reviewId
    );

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

    recalculateRatings(tour);
    await tour.save();

    const populatedTour = await Tour.findById(tour._id).populate("location");
    res.json(populatedTour);
};

const deleteTourReview = async (req, res) => {
    const tour = await Tour.findById(req.params.id);

    if (!tour) {
        return res.status(404).json({ message: "Tour not found" });
    }

    const reviewId = req.params.reviewId;
    const reviewIndex = tour.reviews.findIndex(
        (r) => r._id.toString() === reviewId
    );

    if (reviewIndex === -1) {
        return res.status(404).json({ message: "Review not found" });
    }

    const review = tour.reviews[reviewIndex];
    if (review.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
        return res.status(403).json({ message: "Not authorized to delete this review" });
    }

    tour.reviews.splice(reviewIndex, 1);
    recalculateRatings(tour);
    await tour.save();

    const populatedTour = await Tour.findById(tour._id).populate("location");
    res.json(populatedTour);
};

module.exports = {
    getTours,
    getTourById,
    createTour,
    updateTour,
    deleteTour,
    addTourReview,
    updateTourReview,
    deleteTourReview
};
