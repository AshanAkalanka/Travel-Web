import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import HotelCard from "../components/HotelCard";
import MaterialIcon from "../components/MaterialIcon";

const Hotels = () => {
    const [hotels, setHotels] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ search: "", city: "", minPrice: "", maxPrice: "", minRating: "", sort: "recommended" });

    const fetchHotels = useCallback(async () => {
        setLoading(true);
        try {
            const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== ""));
            const { data } = await api.get("/hotels", { params });
            setHotels(data);
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => { fetchHotels(); }, [fetchHotels]);

    return (
        <section className="section page-shell section-light hotels-page">
            <div className="container">
                <header className="catalog-page-header">
                    <div><span className="eyebrow page-eyebrow">Stay somewhere memorable</span><h1>Hotels and resorts</h1><p>Handpicked stays with clear pricing, useful details, and simple online booking.</p></div>
                    <div className="catalog-header-icon"><MaterialIcon name="hotel" /></div>
                </header>

                <div className="hotel-filter-bar">
                    <label className="hotel-search-field"><MaterialIcon name="search" /><input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Hotel or destination" /></label>
                    <select value={filters.city} onChange={(event) => setFilters({ ...filters, city: event.target.value })} aria-label="Filter by city">
                        <option value="">Every destination</option><option>Colombo</option><option>Kandy</option><option>Galle</option><option>Ella</option><option>Negombo</option>
                    </select>
                    <input type="number" min="0" value={filters.minPrice} onChange={(event) => setFilters({ ...filters, minPrice: event.target.value })} placeholder="Min price" aria-label="Minimum nightly price" />
                    <input type="number" min="0" value={filters.maxPrice} onChange={(event) => setFilters({ ...filters, maxPrice: event.target.value })} placeholder="Max price" aria-label="Maximum nightly price" />
                    <select value={filters.minRating} onChange={(event) => setFilters({ ...filters, minRating: event.target.value })} aria-label="Minimum rating">
                        <option value="">Any rating</option><option value="4">4+ stars</option><option value="4.5">4.5+ stars</option>
                    </select>
                    <select value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value })} aria-label="Sort hotels">
                        <option value="recommended">Recommended</option><option value="priceAsc">Price: low to high</option><option value="priceDesc">Price: high to low</option><option value="ratingDesc">Top rated</option>
                    </select>
                </div>

                <div className="catalog-results-heading"><div><h2>Available stays</h2><p>{hotels.length} {hotels.length === 1 ? "property" : "properties"} found</p></div></div>
                {loading && <div className="catalog-loading">Finding the best stays...</div>}
                {!loading && <div className="hotel-grid">{hotels.map((hotel) => <HotelCard hotel={hotel} key={hotel._id} />)}</div>}
                {!loading && hotels.length === 0 && <div className="booking-empty-state"><MaterialIcon name="hotel" /><h3>No hotels match these filters</h3><p>Try another destination or ask an administrator to add the first hotel.</p></div>}
            </div>
        </section>
    );
};

export default Hotels;
