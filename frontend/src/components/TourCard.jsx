import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import RatingStars from "./RatingStars";
import MaterialIcon from "./MaterialIcon";
import Price from "./Price";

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

    const locationName = tour.location?.title || "Sri Lanka";
    const dateLabel = tour.startDate
        ? new Date(tour.startDate).toLocaleDateString(undefined, { month: "short", day: "numeric" })
        : "Flexible";

    return (
        <article className="card tour-card info-card-light">
            <button
                type="button"
                className={`favorite-btn ${isFavorite ? "favorite-btn-active" : ""}`}
                onClick={handleFavorite}
                aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
            >
                <MaterialIcon name={isFavorite ? "favorite" : "favorite_border"} filled={isFavorite} />
            </button>
            <Link className="tour-card-image-wrap" to={`/tours/${tour._id}`}>
                <img
                    src={tour.image || tour.location?.image}
                    alt={tour.title}
                    className="card-image"
                    loading="lazy"
                    decoding="async"
                />
                <span className="tour-duration-badge"><MaterialIcon name="calendar_month" /> {tour.duration || "Multi-day"}</span>
            </Link>
            <div className="card-body">
                <div className="tour-card-location"><MaterialIcon name="location_on" /> {locationName}</div>
                <Link to={`/tours/${tour._id}`}><h3>{tour.title}</h3></Link>
                <div className="tour-card-meta-row">
                    <RatingStars value={tour.averageRating} count={tour.reviewsCount} size="small" />
                    <span>{dateLabel}</span>
                </div>
                <div className="card-footer">
                    <p className="price price-dark"><strong><Price amount={tour.price} /></strong> <span>/ person</span></p>
                    <span className="tour-slots">{tour.availableSlots} spots left</span>
                </div>
            </div>
        </article>
    );
};

export default TourCard;
