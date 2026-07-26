import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import RatingStars from "../components/RatingStars";
import MaterialIcon from "../components/MaterialIcon";
import FormModal from "../components/FormModal";

const TourDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { userInfo, setUserInfo } = useAuth();
    const [tour, setTour] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingForm, setBookingForm] = useState({
        travelers: 1,
        travelDate: "",
        paymentMethod: "card"
    });
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
    const [hoverRating, setHoverRating] = useState(0);
    const [bookingOpen, setBookingOpen] = useState(false);
    const [reviewOpen, setReviewOpen] = useState(false);

    const fetchTour = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/tours/${id}`);
            setTour(data);
            setBookingForm((current) => ({
                ...current,
                travelDate: data.startDate ? new Date(data.startDate).toISOString().split("T")[0] : ""
            }));
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchTour();
    }, [fetchTour]);

    const gallery = useMemo(() => {
        if (!tour) return [];
        const images = Array.isArray(tour.gallery) && tour.gallery.length ? tour.gallery : [tour.image || tour.location?.image];
        return images.filter(Boolean);
    }, [tour]);

    const isFavorite = userInfo?.favoriteTours?.some((item) =>
        (typeof item === "string" ? item : item._id) === tour?._id
    );

    const formattedStartDate = tour?.startDate
        ? new Date(tour.startDate).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
        : "Flexible start";
    const heroImage = tour?.image || tour?.location?.image || gallery[0];

    const handleFavorite = async () => {
        if (!userInfo) {
            navigate("/login");
            return;
        }

        const { data } = await api.put(`/users/favorites/tours/${tour._id}`);
        setUserInfo((current) => ({ ...current, ...data }));
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        if (!userInfo) {
            navigate("/login");
            return;
        }

        if (!Number.isInteger(Number(bookingForm.travelers)) || Number(bookingForm.travelers) < 1) {
            alert("Enter a valid traveler count");
            return;
        }

        const params = new URLSearchParams({
            travelers: String(Number(bookingForm.travelers)),
            travelDate: bookingForm.travelDate || "",
            paymentMethod: bookingForm.paymentMethod
        });

        navigate(`/checkout/${tour._id}?${params.toString()}`);
    };

    const handleReview = async (e) => {
        e.preventDefault();
        if (!userInfo) {
            navigate("/login");
            return;
        }

        try {
            const { data } = await api.post(`/tours/${tour._id}/reviews`, reviewForm);
            setTour(data);
            setReviewForm({ rating: 5, comment: "" });
            setReviewOpen(false);
        } catch (error) {
            alert(error.response?.data?.message || "Unable to save review");
        }
    };

    if (loading) {
        return (
            <section className="section page-shell section-light">
                <div className="container center-text">
                    <p>Loading tour details...</p>
                </div>
            </section>
        );
    }

    if (!tour) {
        return (
            <section className="section page-shell section-light">
                <div className="container empty-state light-empty-state">
                    <h2>Tour not found</h2>
                    <p>The tour you requested could not be found.</p>
                    <Link to="/tours" className="btn small">Back to Tours</Link>
                </div>
            </section>
        );
    }

    return (
        <section className="section page-shell section-light compact-tour-details">
            <div className="container">
                <Link to="/tours" className="tour-detail-back"><MaterialIcon name="arrow_back" /> Back to all tours</Link>
                <div className="page-header page-header-left tour-detail-header">
                    <span className="eyebrow page-eyebrow">{tour.location?.title || "Sri Lanka"}</span>
                    <h2>{tour.title}</h2>
                    <p className="page-copy">{tour.duration || "Multi-day tour"} · Starts {formattedStartDate} · {tour.availableSlots} places available</p>
                </div>

                <div className="tour-details-layout">
                    <div className="tour-details-main">
                        <div className="details-panel details-panel-light">
                            {heroImage && (
                                <div className="tour-detail-hero-image">
                                    <img src={heroImage} alt={tour.title} />
                                    <span>{tour.duration || "Curated tour"}</span>
                                </div>
                            )}
                            <div className="tour-summary-row">
                                <RatingStars value={tour.averageRating} count={tour.reviewsCount} />
                                <button
                                    type="button"
                                    className={`favorite-btn inline-favorite ${isFavorite ? "favorite-btn-active" : ""}`}
                                    onClick={handleFavorite}
                                >
                                    <MaterialIcon name={isFavorite ? "favorite" : "favorite_border"} filled={isFavorite} className="favorite-heart-icon" />
                                    {isFavorite ? "Saved" : "Save"}
                                </button>
                            </div>
                            <h3 className="tour-overview-title">About this experience</h3>
                            <p className="details-copy details-copy-dark">{tour.description}</p>
                            <div className="details-stats details-stats-light">
                                <div className="stat-box stat-box-light">
                                    <span>Price</span>
                                    <strong>${tour.price} <small>/ person</small></strong>
                                </div>
                                <div className="stat-box stat-box-light">
                                    <span>Slots left</span>
                                    <strong>{tour.availableSlots}</strong>
                                </div>
                                <div className="stat-box stat-box-light">
                                    <span>Duration</span>
                                    <strong>{tour.duration || "Flexible"}</strong>
                                </div>
                            </div>
                        </div>
                    </div>

                    <aside className="booking-sidebar">
                        <div className="details-panel details-panel-light sticky-panel">
                            <h3>Book this tour</h3>
                            <p className="booking-panel-copy">Choose your date and group size in a quick booking popup.</p>
                            <div className="payment-box">
                                <strong>From</strong>
                                <span>${tour.price} / person</span>
                            </div>
                            <button className="btn" type="button" onClick={() => setBookingOpen(true)}>Plan this tour</button>
                        </div>
                    </aside>
                </div>

                <FormModal
                    isOpen={bookingOpen}
                    onClose={() => setBookingOpen(false)}
                    eyebrow="Tour booking"
                    title={tour.title}
                    description="Choose your date and group size. You will confirm payment on the next page."
                >
                    <form className="tour-popup-booking-form" onSubmit={handleBooking}>
                        <label className="profile-field">
                            <span>Travel date</span>
                            <input
                                type="date"
                                value={bookingForm.travelDate}
                                onChange={(e) => setBookingForm((current) => ({ ...current, travelDate: e.target.value }))}
                            />
                        </label>
                        <label className="profile-field">
                            <span>Travelers</span>
                            <input
                                type="number"
                                min="1"
                                max={tour.availableSlots}
                                value={bookingForm.travelers}
                                onChange={(e) => setBookingForm((current) => ({ ...current, travelers: e.target.value }))}
                            />
                        </label>
                        <label className="profile-field">
                            <span>Payment method</span>
                            <select
                                value={bookingForm.paymentMethod}
                                onChange={(e) => setBookingForm((current) => ({ ...current, paymentMethod: e.target.value }))}
                            >
                                <option value="card">Credit / Debit Card</option>
                            </select>
                        </label>
                        <div className="payment-box">
                            <strong>Total</strong>
                            <span>${Number(bookingForm.travelers || 0) * tour.price}</span>
                        </div>
                        <button className="btn" type="submit">Continue to payment</button>
                    </form>
                </FormModal>

                {gallery.length > 1 && (
                    <div className="gallery-section compact-gallery-section">
                        <h3 className="section-title">Gallery</h3>
                        <div className="image-gallery-grid">
                            {gallery.map((image) => (
                                <div className="gallery-img-wrapper" key={image}>
                                    <img src={image} alt={tour.title} />
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                <div className="details-panel details-panel-light reviews-panel">
                    <div className="reviews-panel-heading">
                        <h3>Reviews & Ratings</h3>
                        <button className="popup-form-launch" type="button" onClick={() => setReviewOpen(true)}>
                            <MaterialIcon name="star" />
                            Write a review
                        </button>
                    </div>
                    <FormModal
                        isOpen={reviewOpen}
                        onClose={() => setReviewOpen(false)}
                        eyebrow="Share your experience"
                        title="Write a review"
                        description="Your feedback helps other travelers choose with confidence."
                        size="small"
                    >
                    <form className="review-form" onSubmit={handleReview}>
                        <div className="star-rating-input">
                            <span className="star-rating-label">Your rating</span>
                            <div className="star-rating-row">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        className={`star-btn ${
                                            (hoverRating || reviewForm.rating) >= star ? "star-btn-active" : ""
                                        }`}
                                        onClick={() => setReviewForm((c) => ({ ...c, rating: star }))}
                                        onMouseEnter={() => setHoverRating(star)}
                                        onMouseLeave={() => setHoverRating(0)}
                                        aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                                    >
                                        <MaterialIcon name="star" filled={(hoverRating || reviewForm.rating) >= star} />
                                    </button>
                                ))}
                                <span className="star-rating-count">
                                    {hoverRating || reviewForm.rating} / 5
                                </span>
                            </div>
                        </div>
                        <textarea
                            placeholder="Share what you loved about this tour"
                            value={reviewForm.comment}
                            onChange={(e) => setReviewForm((current) => ({ ...current, comment: e.target.value }))}
                        />
                        <button className="btn small" type="submit">Submit Review</button>
                    </form>
                    </FormModal>

                    <div className="review-list grid-2">
                        {tour.reviews?.length ? tour.reviews.map((review) => (
                            <article className="review-card" key={review._id}>
                                <div className="card-topline">
                                    <strong>{review.userName}</strong>
                                    <RatingStars value={review.rating} size="small" />
                                </div>
                                <p className="muted-dark">{review.comment || "Great tour experience."}</p>
                            </article>
                        )) : (
                            <div className="empty-state light-empty-state">
                                <h3>No reviews yet</h3>
                                <p>Be the first traveler to rate this experience.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default TourDetails;
