import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import TourCard from "../components/TourCard";

const initialFilters = {
    search: "",
    location: "",
    minPrice: "",
    maxPrice: "",
    startDate: "",
    minRating: "",
    sort: "newest"
};

const Tours = () => {
    const [tours, setTours] = useState([]);
    const [locations, setLocations] = useState([]);
    const [filters, setFilters] = useState(initialFilters);
    const [loading, setLoading] = useState(true);

    const fetchTours = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.set(key, value);
            });
            const [toursRes, locationsRes] = await Promise.all([
                api.get(`/tours?${params.toString()}`),
                api.get("/locations")
            ]);
            setTours(toursRes.data);
            setLocations(locationsRes.data);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchTours();
    }, [fetchTours]);

    const updateFilter = (field) => (e) => {
        setFilters((current) => ({ ...current, [field]: e.target.value }));
    };

    return (
        <section className="section page-shell section-light">
            <div className="container">
                <div className="page-header">
                    <span className="eyebrow page-eyebrow">Itineraries</span>
                    <h2>Available Tours</h2>
                    <p className="page-copy">
                        Filter by destination, travel date, budget, and traveler ratings to narrow in on the right experience.
                    </p>
                </div>

                <div className="advanced-filter-surface">
                    <div className="advanced-filters">
                        <input
                            type="text"
                            placeholder="Search tours"
                            value={filters.search}
                            onChange={updateFilter("search")}
                        />
                        <select value={filters.location} onChange={updateFilter("location")}>
                            <option value="">All Locations</option>
                            {locations.map((location) => (
                                <option key={location._id} value={location._id}>
                                    {location.title}
                                </option>
                            ))}
                        </select>
                        <input type="date" value={filters.startDate} onChange={updateFilter("startDate")} />
                        <input
                            type="number"
                            placeholder="Min Price"
                            value={filters.minPrice}
                            onChange={updateFilter("minPrice")}
                        />
                        <input
                            type="number"
                            placeholder="Max Price"
                            value={filters.maxPrice}
                            onChange={updateFilter("maxPrice")}
                        />
                        <select value={filters.minRating} onChange={updateFilter("minRating")}>
                            <option value="">All Ratings</option>
                            <option value="4">4+ Stars</option>
                            <option value="3">3+ Stars</option>
                            <option value="2">2+ Stars</option>
                        </select>
                        <select value={filters.sort} onChange={updateFilter("sort")}>
                            <option value="newest">Newest</option>
                            <option value="dateAsc">Nearest Date</option>
                            <option value="priceAsc">Price ↑</option>
                            <option value="priceDesc">Price ↓</option>
                            <option value="ratingDesc">Top Rated</option>
                        </select>
                        <button type="button" className="btn" onClick={fetchTours}>Search</button>
                    </div>
                </div>
                <div className="grid-3 listing-grid">
                    {tours.map((tour) => (
                        <TourCard key={tour._id} tour={tour} />
                    ))}
                </div>
                {!loading && tours.length === 0 && (
                    <div className="empty-state light-empty-state">
                        <h3>No tours available yet</h3>
                        <p>Adjust the filters to explore a wider set of upcoming itineraries.</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default Tours;
