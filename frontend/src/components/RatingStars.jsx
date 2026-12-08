import MaterialIcon from "./MaterialIcon";

const RatingStars = ({ value = 0, count, size = "normal", showScore = false }) => {
    const numericValue = typeof value === "number" ? value : parseFloat(value) || 0;
    const fullStars = Math.round(numericValue);

    return (
        <div className={`rating-stars rating-stars-${size}`}>
            <span className="rating-star-row">
                {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star} className={star <= fullStars ? "rating-star active" : "rating-star"}>
                        <MaterialIcon name="star" filled={star <= fullStars} />
                    </span>
                ))}
            </span>
            {showScore && <strong className="rating-score-badge">{numericValue % 1 === 0 ? numericValue : numericValue.toFixed(1)}</strong>}
            {typeof count === "number" && <span className="rating-count">({count})</span>}
        </div>
    );
};

export default RatingStars;
