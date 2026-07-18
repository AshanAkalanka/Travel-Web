import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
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
    const [searchParams] = useSearchParams();
    const [tours, setTours] = useState([]);
    const [locations, setLocations] = useState([]);
    const [filters, setFilters] = useState(() => ({
        ...initialFilters,
        search: searchParams.get("search") || "",
        startDate: searchParams.get("startDate") || ""
    }));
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
        <section className="section page-shell section-light tours-page">
            <div className="container">
                <div className="page-header tours-page-header">
                    <div>
                        <span className="eyebrow page-eyebrow">Curated itineraries</span>
                        <h2>Find your perfect tour</h2>
                        <p className="page-copy">Small-group journeys, local guides, and memorable stays in one simple place.</p>
                    </div>
                    <span className="tour-result-count">{loading ? "Searching..." : `${tours.length} tours found`}</span>
                </div>

                <div className="advanced-filter-surface">
                    <div className="advanced-filters">
                        <input
                            type="text"
                            placeholder="Search tours"
                            aria-label="Search tours"
                            value={filters.search}
                            onChange={updateFilter("search")}
                        />
                        <select aria-label="Tour location" value={filters.location} onChange={updateFilter("location")}>
                            <option value="">All Locations</option>
                            {locations.map((location) => (
                                <option key={location._id} value={location._id}>
                                    {location.title}
                                </option>
                            ))}
                        </select>
                        <input aria-label="Tour start date" type="date" value={filters.startDate} onChange={updateFilter("startDate")} />
                        <input
                            type="number"
                            placeholder="Min Price"
                            aria-label="Minimum price"
                            value={filters.minPrice}
                            onChange={updateFilter("minPrice")}
                        />
                        <input
                            type="number"
                            placeholder="Max Price"
                            aria-label="Maximum price"
                            value={filters.maxPrice}
                            onChange={updateFilter("maxPrice")}
                        />
                        <select aria-label="Minimum rating" value={filters.minRating} onChange={updateFilter("minRating")}>
                            <option value="">All Ratings</option>
                            <option value="4">4+ Stars</option>
                            <option value="3">3+ Stars</option>
                            <option value="2">2+ Stars</option>
                        </select>
                        <select aria-label="Sort tours" value={filters.sort} onChange={updateFilter("sort")}>
                            <option value="newest">Newest</option>
                            <option value="dateAsc">Nearest Date</option>
                            <option value="priceAsc">Price: low to high</option>
                            <option value="priceDesc">Price: high to low</option>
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
