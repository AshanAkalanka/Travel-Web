import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import MaterialIcon from "../components/MaterialIcon";

const LocationDetails = () => {
    const { id } = useParams();
    const [location, setLocation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState("");
    const { userInfo, setUserInfo } = useAuth();

    const fetchLocation = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/locations/${id}`);
            setLocation(data);
            setSelectedImage(data.image);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchLocation();
    }, [fetchLocation]);

    const gallery = useMemo(() => {
        if (!location) return [];
        const images = Array.isArray(location.gallery) && location.gallery.length ? location.gallery : [location.image];
        return images.filter(Boolean);
    }, [location]);

    const isFavorite = userInfo?.favoriteLocations?.some((item) =>
        (typeof item === "string" ? item : item._id) === location?._id
    );

    const handleFavorite = async () => {
        if (!userInfo || !location) return;
        const { data } = await api.put(`/users/favorites/locations/${location._id}`);
        setUserInfo((current) => ({ ...current, ...data }));
    };

    if (loading) {
        return (
            <section className="section page-shell section-light">
                <div className="container center-text">
                    <p>Loading destination details...</p>
                </div>
            </section>
        );
    }

    if (!location) {
        return (
            <section className="section page-shell section-light">
                <div className="container empty-state light-empty-state">
                    <h2>Destination not found</h2>
                    <p>The location you requested is unavailable right now.</p>
                    <Link to="/locations" className="btn small">Back to Locations</Link>
                </div>
            </section>
        );
    }

    return (
        <section className="section page-shell section-light">
            <div className="container">
                <div className="page-header page-header-left">
                    <span className="eyebrow page-eyebrow">Destination details</span>
                    <h2>{location.title}</h2>
                    <p className="page-copy">{location.city}, {location.country}</p>
                </div>
                <div className="details-page details-page-light">
                    <div className="gallery-panel">
                        <img src={selectedImage || location.image} alt={location.title} className="details-image" />
                        <div className="thumb-grid">
                            {gallery.map((image) => (
                                <button
                                    type="button"
                                    key={image}
                                    className={`thumb-button ${selectedImage === image ? "thumb-button-active" : ""}`}
                                    onClick={() => setSelectedImage(image)}
                                >
                                    <img src={image} alt={location.title} />
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="details-panel details-panel-light">
                        <div className="card-topline">
                            <span className="pill">{location.category}</span>
                            <button
                                type="button"
                                className={`favorite-btn inline-favorite ${isFavorite ? "favorite-btn-active" : ""}`}
                                onClick={handleFavorite}
                            >
                                <MaterialIcon name={isFavorite ? "favorite" : "favorite_border"} filled={isFavorite} /> Save
                            </button>
                        </div>
                        <p className="details-copy details-copy-dark">{location.description}</p>
                        <div className="details-stats details-stats-light">
                            <div className="stat-box stat-box-light">
                                <span>Starting from</span>
                                <strong>${location.priceFrom}</strong>
                            </div>
                            <div className="stat-box stat-box-light">
                                <span>Photos</span>
                                <strong>{gallery.length}</strong>
                            </div>
                        </div>
                        <div className="hero-actions actions-left">
                            <Link to="/tours" className="btn">Browse Tours</Link>
                            <Link to="/wishlist" className="btn btn-outline btn-outline-dark">View Wishlist</Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default LocationDetails;
