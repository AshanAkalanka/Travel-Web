import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import LocationCard from "../components/LocationCard";
import Dropdown from "../components/Dropdown";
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
    const [filters, setFilters] = useState(() => ({ ...initialFilters, search: searchParams.get("search") || "" }));
    const [locations, setLocations] = useState(() => api.peekCache("/locations?sort=newest") || api.peekCache("/locations") || []);
    const [loading, setLoading] = useState(() => !(api.peekCache("/locations?sort=newest") || api.peekCache("/locations")));

    const fetchLocations = useCallback(async () => {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value) params.set(key, value);
        });
        const url = `/locations?${params.toString()}`;
        const cached = api.peekCache(url);
        if (cached) {
            setLocations(cached);
            setLoading(false);
            return;
        }
        setLoading((prev) => prev && locations.length === 0);
        try {
            const { data } = await api.get(url);
            setLocations(data);
        } finally {
            setLoading(false);
        }
    }, [filters, locations.length]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchLocations();
        }, 120);
        return () => clearTimeout(timer);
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
                        <Dropdown
                            value={filters.category}
                            onChange={updateFilter("category")}
                            name="category"
                            placeholder="All Categories"
                            options={[
                                { value: "", label: "All Categories" },
                                { value: "beach", label: "Beach" },
                                { value: "mountain", label: "Mountain" },
                                { value: "city", label: "City" },
                                { value: "adventure", label: "Adventure" },
                                { value: "culture", label: "Culture" }
                            ]}
                        />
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
                        <Dropdown
                            value={filters.sort}
                            onChange={updateFilter("sort")}
                            name="sort"
                            options={[
                                { value: "newest", label: "Newest" },
                                { value: "priceAsc", label: "Price: low to high" },
                                { value: "priceDesc", label: "Price: high to low" },
                                { value: "titleAsc", label: "Name A-Z" }
                            ]}
                        />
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
