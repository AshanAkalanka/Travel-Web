const Hotel = require("../models/Hotel");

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
    const hotels = await Hotel.find(query).sort(sorts[sort] || sorts.recommended);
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

module.exports = { getHotels, getHotelById, createHotel, updateHotel, deleteHotel };
