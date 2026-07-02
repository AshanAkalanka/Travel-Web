import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import RatingStars from "../components/RatingStars";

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
        <section className="section page-shell section-light">
            <div className="container">
                <div className="page-header page-header-left">
                    <span className="eyebrow page-eyebrow">Tour details</span>
                    <h2>{tour.title}</h2>
                    <p className="page-copy">{tour.location?.title} · {tour.duration} · starts {new Date(tour.startDate).toLocaleDateString()}</p>
                </div>

                <div className="tour-details-layout">
                    <div className="tour-details-main">
                        <div className="details-panel details-panel-light">
                            <div className="tour-summary-row">
                                <RatingStars value={tour.averageRating} count={tour.reviewsCount} />
                                <button
                                    type="button"
                                    className={`favorite-btn inline-favorite ${isFavorite ? "favorite-btn-active" : ""}`}
                                    onClick={handleFavorite}
                                >
                                    ♥ Favorite
                                </button>
                            </div>
                            <p className="details-copy details-copy-dark">{tour.description}</p>
                            <div className="details-stats details-stats-light">
                                <div className="stat-box stat-box-light">
                                    <span>Price</span>
                                    <strong>${tour.price}</strong>
                                </div>
                                <div className="stat-box stat-box-light">
                                    <span>Slots left</span>
                                    <strong>{tour.availableSlots}</strong>
                                </div>
                            </div>
                        </div>
                    </div>

                    <aside className="booking-sidebar">
                        <form className="details-panel details-panel-light sticky-panel" onSubmit={handleBooking}>
                            <h3>Book this tour</h3>
                            <label className="profile-field">
                                <span>Payment gateway</span>
                                <select
                                    value={bookingForm.paymentMethod}
                                    onChange={(e) => setBookingForm((current) => ({ ...current, paymentMethod: e.target.value }))}
                                >
                                    <option value="card">Credit / Debit Card</option>
                                </select>
                            </label>
                            <div className="checkout-intro-box">
                                <strong>Payment step</strong>
                                <p>Continue to the payment page to confirm this booking.</p>
                            </div>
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
                            <div className="payment-box">
                                <strong>Total</strong>
                                <span>${Number(bookingForm.travelers || 0) * tour.price}</span>
                            </div>
                            <button className="btn" type="submit">Continue to Payment</button>
                        </form>
                    </aside>
                </div>

                <div className="gallery-section">
                    <h3 className="section-title">Gallery</h3>
                    <div className="image-gallery-grid">
                        {gallery.map((image) => (
                            <div className="gallery-img-wrapper" key={image}>
                                <img src={image} alt={tour.title} />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="details-panel details-panel-light reviews-panel">
                    <h3>Reviews & Ratings</h3>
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
                                        ★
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
