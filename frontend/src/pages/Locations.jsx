import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import LocationCard from "../components/LocationCard";
import { useSearchParams } from "react-router-dom";

const initialFilters = {
    search: "",
    category: "",
    country: "",
    minPrice: "",
    maxPrice: "",
    sort: "newest"
};

const Locations = () => {
    const [searchParams] = useSearchParams();
    const [locations, setLocations] = useState([]);
    const [filters, setFilters] = useState(() => ({ ...initialFilters, search: searchParams.get("search") || "" }));
    const [loading, setLoading] = useState(true);

    const fetchLocations = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.set(key, value);
            });
            const { data } = await api.get(`/locations?${params.toString()}`);
            setLocations(data);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        fetchLocations();
    }, [fetchLocations]);

    const updateFilter = (field) => (e) => {
        setFilters((current) => ({ ...current, [field]: e.target.value }));
    };

    return (
        <section className="section page-shell section-light locations-page">
            <div className="container">
                <div className="page-header">
                    <span className="eyebrow page-eyebrow">Destinations</span>
                    <h2>Explore Locations</h2>
                    <p className="page-copy">
                        Search smarter with destination keywords, pricing, and travel style filters to find a better match faster.
                    </p>
                </div>

                <div className="advanced-filter-surface">
                    <div className="advanced-filters">
                        <input
                            type="text"
                            placeholder="Search destination"
                            value={filters.search}
                            onChange={updateFilter("search")}
                        />
                        <select value={filters.category} onChange={updateFilter("category")}>
                            <option value="">All Categories</option>
                            <option value="beach">Beach</option>
                            <option value="mountain">Mountain</option>
                            <option value="city">City</option>
                            <option value="adventure">Adventure</option>
                            <option value="culture">Culture</option>
                        </select>
                        <input
                            type="text"
                            placeholder="Country"
                            value={filters.country}
                            onChange={updateFilter("country")}
                        />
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
                        <select value={filters.sort} onChange={updateFilter("sort")}>
                            <option value="newest">Newest</option>
                            <option value="priceAsc">Price: low to high</option>
                            <option value="priceDesc">Price: high to low</option>
                            <option value="titleAsc">Name A-Z</option>
                        </select>
                        <button type="button" className="btn" onClick={fetchLocations}>Search</button>
                    </div>
                </div>

                <div className="grid-3 listing-grid">
                    {locations.map((location) => (
                        <LocationCard key={location._id} location={location} />
                    ))}
                </div>
                {!loading && locations.length === 0 && (
                    <div className="empty-state light-empty-state">
                        <h3>No locations found</h3>
                        <p>Try widening your search or price range to reveal more destinations.</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default Locations;
