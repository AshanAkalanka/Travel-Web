import { Link } from "react-router-dom";
import useAuth from "../context/useAuth";
import api from "../api/axios";
import MaterialIcon from "./MaterialIcon";

const LocationCard = ({ location }) => {
    const { userInfo, setUserInfo } = useAuth();
    const isFavorite = userInfo?.favoriteLocations?.some((item) =>
        (typeof item === "string" ? item : item._id) === location._id
    );

    const handleFavorite = async () => {
        if (!userInfo) return;
        const { data } = await api.put(`/users/favorites/locations/${location._id}`);
        setUserInfo((current) => ({ ...current, ...data }));
    };

    return (
        <Link to={`/locations/${location._id}`} className="loc-card">
            <div className="loc-card-img-wrap">
                <img src={location.image} alt={location.title} className="loc-card-img" loading="lazy" decoding="async" />
                <div className="loc-card-overlay">
                    <p className="loc-card-title">{location.title}</p>
                    <p className="loc-card-sub">{location.city}, {location.country}</p>
                </div>
                <button
                    type="button"
                    className={`loc-fav-btn ${isFavorite ? "loc-fav-btn-active" : ""}`}
                    onClick={(e) => { e.preventDefault(); handleFavorite(); }}
                aria-label="Toggle favorite"
            >
                    <MaterialIcon name={isFavorite ? "favorite" : "favorite_border"} filled={isFavorite} />
                </button>
            </div>
        </Link>
    );
};

export default LocationCard;
