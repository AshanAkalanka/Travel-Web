import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import LocationCard from "../components/LocationCard";
import TourCard from "../components/TourCard";

const Wishlist = () => {
    const [favorites, setFavorites] = useState({ locations: [], tours: [] });

    const fetchFavorites = useCallback(async () => {
        const { data } = await api.get("/users/favorites");
        setFavorites(data);
    }, []);

    useEffect(() => {
        fetchFavorites();
    }, [fetchFavorites]);

    const empty = !favorites.locations.length && !favorites.tours.length;

    return (
        <section className="section page-shell section-light">
            <div className="container">
                <div className="page-header">
                    <span className="eyebrow page-eyebrow">Saved picks</span>
                    <h2>Your Wishlist</h2>
                    <p className="page-copy">Keep favorite destinations and tours in one easy place while you compare options.</p>
                </div>

                {favorites.locations.length > 0 && (
                    <>
                        <div className="section-heading">
                            <h2>Favorite Locations</h2>
                        </div>
                        <div className="grid-3 listing-grid">
                            {favorites.locations.map((location) => (
                                <LocationCard key={location._id} location={location} />
                            ))}
                        </div>
                    </>
                )}

                {favorites.tours.length > 0 && (
                    <>
                        <div className="section-heading top-gap">
                            <h2>Favorite Tours</h2>
                        </div>
                        <div className="grid-3 listing-grid">
                            {favorites.tours.map((tour) => (
                                <TourCard key={tour._id} tour={tour} />
                            ))}
                        </div>
                    </>
                )}

                {empty && (
                    <div className="empty-state light-empty-state">
                        <h3>Your wishlist is empty</h3>
                        <p>Tap the heart on a location or tour to save it for later.</p>
                        <Link to="/locations" className="btn small">Explore Destinations</Link>
                    </div>
                )}
            </div>
        </section>
    );
};

export default Wishlist;
