import MaterialIcon from "./MaterialIcon";

const RatingStars = ({ value = 0, count, size = "normal" }) => {
    const fullStars = Math.round(value);

    return (
        <div className={`rating-stars rating-stars-${size}`}>
            <span className="rating-star-row">
                {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className={star <= fullStars ? "rating-star active" : "rating-star"}>
                        <MaterialIcon name="star" filled={star <= fullStars} />
                    </span>
                ))}
            </span>
            {typeof count === "number" && <span className="rating-count">({count})</span>}
        </div>
    );
};

export default RatingStars;
