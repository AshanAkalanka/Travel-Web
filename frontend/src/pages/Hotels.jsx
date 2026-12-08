import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import HotelCard from "../components/HotelCard";
import MaterialIcon from "../components/MaterialIcon";
import Dropdown from "../components/Dropdown";

const Hotels = () => {
    const [filters, setFilters] = useState({ search: "", city: "", minPrice: "", maxPrice: "", minRating: "", sort: "recommended" });
    const [hotels, setHotels] = useState(() => api.peekCache("/hotels", { params: { sort: "recommended" } }) || api.peekCache("/hotels") || []);
    const [loading, setLoading] = useState(() => !(api.peekCache("/hotels", { params: { sort: "recommended" } }) || api.peekCache("/hotels")));

    const fetchHotels = useCallback(async () => {
        const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ""));
        const cached = api.peekCache("/hotels", { params });
        if (cached) {
            setHotels(cached);
            setLoading(false);
            return;
        }
        setLoading((prev) => prev && hotels.length === 0);
        try {
            const { data } = await api.get("/hotels", { params });
            setHotels(data);
        } finally {
            setLoading(false);
        }
    }, [filters, hotels.length]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchHotels();
        }, 120);
        return () => clearTimeout(timer);
    }, [fetchHotels]);

    return (
        <section className="section page-shell section-light hotels-page">
            <div className="container">
                <header className="catalog-page-header">
                    <div><span className="eyebrow page-eyebrow">Stay somewhere memorable</span><h1>Hotels and resorts</h1><p>Handpicked stays with clear pricing, useful details, and simple online booking.</p></div>
                    <div className="catalog-header-icon"><MaterialIcon name="hotel" /></div>
                </header>

                <div className="hotel-filter-bar">
                    <label className="hotel-search-field"><MaterialIcon name="search" /><input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Hotel or destination" /></label>
                    <Dropdown
                        value={filters.city}
                        onChange={(event) => setFilters({ ...filters, city: event.target.value })}
                        ariaLabel="Filter by city"
                        name="city"
                        placeholder="Every destination"
                        options={[
                            { value: "", label: "Every destination" },
                            { value: "Colombo", label: "Colombo" },
                            { value: "Kandy", label: "Kandy" },
                            { value: "Galle", label: "Galle" },
                            { value: "Ella", label: "Ella" },
                            { value: "Negombo", label: "Negombo" }
                        ]}
                    />
                    <input type="number" min="0" value={filters.minPrice} onChange={(event) => setFilters({ ...filters, minPrice: event.target.value })} placeholder="Min price" aria-label="Minimum nightly price" />
                    <input type="number" min="0" value={filters.maxPrice} onChange={(event) => setFilters({ ...filters, maxPrice: event.target.value })} placeholder="Max price" aria-label="Maximum nightly price" />
                    <Dropdown
                        value={filters.minRating}
                        onChange={(event) => setFilters({ ...filters, minRating: event.target.value })}
                        ariaLabel="Minimum rating"
                        name="minRating"
                        placeholder="Any rating"
                        options={[
                            { value: "", label: "Any rating" },
                            { value: "4", label: "4+ stars" },
                            { value: "4.5", label: "4.5+ stars" }
                        ]}
                    />
                    <Dropdown
                        value={filters.sort}
                        onChange={(event) => setFilters({ ...filters, sort: event.target.value })}
                        ariaLabel="Sort hotels"
                        name="sort"
                        options={[
                            { value: "recommended", label: "Recommended" },
                            { value: "priceAsc", label: "Price: low to high" },
                            { value: "priceDesc", label: "Price: high to low" },
                            { value: "ratingDesc", label: "Top rated" }
                        ]}
                    />
                </div>

                <div className="catalog-results-heading"><div><h2>Available stays</h2><p>{hotels.length} {hotels.length === 1 ? "property" : "properties"} found</p></div></div>
                {loading && hotels.length === 0 && <div className="catalog-loading">Finding the best stays...</div>}
                {hotels.length > 0 && <div className="hotel-grid">{hotels.map((hotel) => <HotelCard hotel={hotel} key={hotel._id} />)}</div>}
                {!loading && hotels.length === 0 && <div className="booking-empty-state"><MaterialIcon name="hotel" /><h3>No hotels match these filters</h3><p>Try another destination or ask an administrator to add the first hotel.</p></div>}
            </div>
        </section>
    );
};

export default Hotels;
