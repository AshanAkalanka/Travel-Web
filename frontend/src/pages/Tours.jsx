import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/axios";
import TourCard from "../components/TourCard";
import Dropdown from "../components/Dropdown";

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
    const [filters, setFilters] = useState(() => ({
        ...initialFilters,
        search: searchParams.get("search") || "",
        startDate: searchParams.get("startDate") || ""
    }));
    const [tours, setTours] = useState(() => api.peekCache("/tours?sort=newest") || api.peekCache("/tours") || []);
    const [locations, setLocations] = useState(() => api.peekCache("/locations") || []);
    const [loading, setLoading] = useState(() => !(api.peekCache("/tours?sort=newest") || api.peekCache("/tours")));

    useEffect(() => {
        let active = true;
        api.get("/locations").then((res) => {
            if (active) setLocations(res.data);
        });
        return () => { active = false; };
    }, []);

    const fetchTours = useCallback(async () => {
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([key, value]) => {
            if (value) params.set(key, value);
        });
        const url = `/tours?${params.toString()}`;
        const cached = api.peekCache(url);
        if (cached) {
            setTours(cached);
            setLoading(false);
            return;
        }
        setLoading((prev) => prev && tours.length === 0);
        try {
            const toursRes = await api.get(url);
            setTours(toursRes.data);
        } finally {
            setLoading(false);
        }
    }, [filters, tours.length]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchTours();
        }, 120);
        return () => clearTimeout(timer);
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
                        <Dropdown
                            ariaLabel="Tour location"
                            value={filters.location}
                            onChange={updateFilter("location")}
                            name="location"
                            placeholder="All Locations"
                            options={[
                                { value: "", label: "All Locations" },
                                ...locations.map((location) => ({
                                    value: location._id,
                                    label: location.title
                                }))
                            ]}
                        />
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
                        <Dropdown
                            ariaLabel="Minimum rating"
                            value={filters.minRating}
                            onChange={updateFilter("minRating")}
                            name="minRating"
                            placeholder="All Ratings"
                            options={[
                                { value: "", label: "All Ratings" },
                                { value: "4", label: "4+ Stars" },
                                { value: "3", label: "3+ Stars" },
                                { value: "2", label: "2+ Stars" }
                            ]}
                        />
                        <Dropdown
                            ariaLabel="Sort tours"
                            value={filters.sort}
                            onChange={updateFilter("sort")}
                            name="sort"
                            options={[
                                { value: "newest", label: "Newest" },
                                { value: "dateAsc", label: "Nearest Date" },
                                { value: "priceAsc", label: "Price: low to high" },
                                { value: "priceDesc", label: "Price: high to low" },
                                { value: "ratingDesc", label: "Top Rated" }
                            ]}
                        />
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
