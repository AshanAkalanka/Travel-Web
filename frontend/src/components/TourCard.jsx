import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import RatingStars from "./RatingStars";

const TourCard = ({ tour }) => {
    const { userInfo, setUserInfo } = useAuth();
    const navigate = useNavigate();
    const isFavorite = userInfo?.favoriteTours?.some((item) =>
        (typeof item === "string" ? item : item._id) === tour._id
    );

    const handleFavorite = async () => {
        if (!userInfo) {
            navigate("/login");
            return;
        }

        const { data } = await api.put(`/users/favorites/tours/${tour._id}`);
        setUserInfo((current) => ({ ...current, ...data }));
    };

    return (
        <article className="card tour-card info-card-light">
            <button
                type="button"
                className={`favorite-btn ${isFavorite ? "favorite-btn-active" : ""}`}
                onClick={handleFavorite}
                aria-label="Toggle favorite"
            >
                ♥
            </button>
            <img
                src={tour.image || tour.location?.image}
                alt={tour.title}
                className="card-image"
            />
            <div className="card-body">
                <div className="card-topline">
                    <span className="pill">Tour</span>
                    <span className="muted-dark">
                        {tour.startDate ? new Date(tour.startDate).toLocaleDateString() : "Flexible date"}
                    </span>
                </div>
                <h3>{tour.title}</h3>
                <RatingStars value={tour.averageRating} count={tour.reviewsCount} size="small" />
                <div className="meta-list">
                    <p><strong>Location</strong> {tour.location?.title}</p>
                    <p><strong>Duration</strong> {tour.duration}</p>
                    <p><strong>Price</strong> ${tour.price}</p>
                    <p><strong>Available</strong> {tour.availableSlots}</p>
                </div>
                <div className="card-footer">
                    <p className="price price-dark">${tour.price} / traveler</p>
                    <Link className="btn small" to={`/tours/${tour._id}`}>View Tour</Link>
                </div>
            </div>
        </article>
    );
};

export default TourCard;
