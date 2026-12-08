const Location = require("../models/Location");

const buildGallery = (gallery = [], image = "") => {
    const cleaned = Array.isArray(gallery)
        ? gallery.filter(Boolean)
        : [];

    if (image && !cleaned.includes(image)) {
        cleaned.unshift(image);
    }

    return cleaned;
};

const getLocations = async (req, res) => {
    const {
        search,
        category,
        country,
        city,
        minPrice,
        maxPrice,
        sort = "newest"
    } = req.query;

    const query = {};

    if (search) {
        query.$or = [
            { title: { $regex: search, $options: "i" } },
            { city: { $regex: search, $options: "i" } },
            { country: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } }
        ];
    }

    if (category) query.category = category;
    if (country) query.country = { $regex: country, $options: "i" };
    if (city) query.city = { $regex: city, $options: "i" };

    if (minPrice || maxPrice) {
        query.priceFrom = {};
        if (minPrice) query.priceFrom.$gte = Number(minPrice);
        if (maxPrice) query.priceFrom.$lte = Number(maxPrice);
    }

    const sortOptions = {
        newest: { createdAt: -1 },
        priceAsc: { priceFrom: 1 },
        priceDesc: { priceFrom: -1 },
        titleAsc: { title: 1 }
    };

    const locations = await Location.find(query)
        .select("-gallery")
        .sort(sortOptions[sort] || sortOptions.newest);
    res.json(locations);
};

const getLocationById = async (req, res) => {
    const location = await Location.findById(req.params.id);
    if (!location) {
        return res.status(404).json({ message: "Location not found" });
    }
    res.json(location);
};

const createLocation = async (req, res) => {
    const gallery = buildGallery(req.body.gallery, req.body.image);

    const location = await Location.create({
        title: req.body.title?.trim(),
        country: req.body.country?.trim(),
        city: req.body.city?.trim(),
        description: req.body.description?.trim(),
        image: gallery[0] || req.body.image,
        gallery,
        priceFrom: req.body.priceFrom,
        category: req.body.category
    });
    res.status(201).json(location);
};

const updateLocation = async (req, res) => {
    const gallery = buildGallery(req.body.gallery, req.body.image);

    const updated = await Location.findByIdAndUpdate(req.params.id, {
        ...req.body,
        title: req.body.title?.trim(),
        country: req.body.country?.trim(),
        city: req.body.city?.trim(),
        description: req.body.description?.trim(),
        image: gallery[0] || req.body.image,
        gallery
    }, {
        new: true
    });
    res.json(updated);
};

const deleteLocation = async (req, res) => {
    await Location.findByIdAndDelete(req.params.id);
    res.json({ message: "Location deleted" });
};

module.exports = {
    getLocations,
    getLocationById,
    createLocation,
    updateLocation,
    deleteLocation
};
