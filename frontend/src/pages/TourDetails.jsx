import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import RatingStars from "../components/RatingStars";
import MaterialIcon from "../components/MaterialIcon";
import FormModal from "../components/FormModal";
import Dropdown from "../components/Dropdown";
import Price from "../components/Price";
import CustomerReviews from "../components/CustomerReviews";

const TourDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { userInfo, setUserInfo } = useAuth();
    const [tour, setTour] = useState(() => (
        api.peekCache(`/tours/${id}`) ||
        api.peekCache("/tours")?.find((item) => item._id === id) ||
        null
    ));
    const [loading, setLoading] = useState(() => !(
        api.peekCache(`/tours/${id}`) ||
        api.peekCache("/tours")?.some((item) => item._id === id)
    ));
    const [bookingForm, setBookingForm] = useState({
        travelers: 1,
        travelDate: "",
        paymentMethod: "card",
        language: "English"
    });
    const [bookingOpen, setBookingOpen] = useState(false);
    const [shareCopied, setShareCopied] = useState(false);

    const handleShare = async () => {
        try {
            if (navigator.share) {
                await navigator.share({
                    title: tour?.title || "Tour details",
                    url: window.location.href
                });
            } else {
                await navigator.clipboard.writeText(window.location.href);
                setShareCopied(true);
                setTimeout(() => setShareCopied(false), 2200);
            }
        } catch {
            // share cancelled or error
        }
    };

    const fetchTour = useCallback(async () => {
        const cached = api.peekCache(`/tours/${id}`) || api.peekCache("/tours")?.find((item) => item._id === id);
        if (cached) {
            setTour((prev) => prev || cached);
            setLoading(false);
        } else {
            setLoading(true);
        }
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

    const handleAddReview = async (formData) => {
        if (!userInfo) {
            navigate("/login");
            return;
        }

        try {
            const { data } = await api.post(`/tours/${tour._id}/reviews`, formData);
            setTour(data);
        } catch (error) {
            alert(error.response?.data?.message || "Unable to save review");
            throw error;
        }
    };

    const handleEditReview = async (reviewId, formData) => {
        try {
            const { data } = await api.put(`/tours/${tour._id}/reviews/${reviewId}`, formData);
            setTour(data);
        } catch (error) {
            alert(error.response?.data?.message || "Unable to update review");
            throw error;
        }
    };

    const handleDeleteReview = async (reviewId) => {
        try {
            const { data } = await api.delete(`/tours/${tour._id}/reviews/${reviewId}`);
            setTour(data);
        } catch (error) {
            alert(error.response?.data?.message || "Unable to delete review");
            throw error;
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
                        <div className="details-panel details-panel-light tour-main-panel">
                            {heroImage && (
                                <div className="tour-detail-hero-image">
                                    <img src={heroImage} alt={tour.title} />
                                    <span className="tour-hero-duration-badge">
                                        <MaterialIcon name="schedule" />
                                        {tour.duration || "Curated tour"}
                                    </span>
                                </div>
                            )}
                            <div className="tour-main-content">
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
                                        <strong><Price amount={tour.price} /> <small>/ person</small></strong>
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
                    </div>

                    <aside className="booking-sidebar">
                        <div className="details-panel details-panel-light sticky-panel">
                            <h3>Book this tour</h3>
                            <p className="booking-panel-copy">Choose your date and group size in a quick booking popup.</p>
                            <div className="payment-box">
                                <strong>From</strong>
                                <span><Price amount={tour.price} /> / person</span>
                            </div>
                            <button className="btn" type="button" onClick={() => setBookingOpen(true)}>Plan this tour</button>

                            {/* Free cancellation & Reserve now & pay later */}
                            <div className="tour-guarantees-under">
                                <div className="tour-guarantee-row">
                                    <span className="tour-guarantee-icon" aria-hidden="true">
                                        <MaterialIcon name="check_circle" />
                                    </span>
                                    <div className="tour-guarantee-body">
                                        <strong className="tour-guarantee-title">Free cancellation</strong>
                                        <p>Cancel up to 24 hours in advance for a full refund</p>
                                    </div>
                                </div>

                                <div className="tour-guarantee-row">
                                    <span className="tour-guarantee-icon" aria-hidden="true">
                                        <MaterialIcon name="check_circle" />
                                    </span>
                                    <div className="tour-guarantee-body">
                                        <strong className="tour-guarantee-title">
                                            Reserve now & pay later
                                            <span className="tour-guarantee-info" title="Keep your travel plans flexible — book your spot and pay nothing today">
                                                <MaterialIcon name="info_outline" />
                                            </span>
                                        </strong>
                                        <p>Keep your travel plans flexible — book your spot and pay nothing today</p>
                                    </div>
                                </div>
                            </div>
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
                            <Dropdown
                                value={bookingForm.paymentMethod}
                                onChange={(e) => setBookingForm((current) => ({ ...current, paymentMethod: e.target.value }))}
                                name="paymentMethod"
                                ariaLabel="Payment method"
                                options={[{ value: "card", label: "Credit / Debit Card" }]}
                            />
                        </label>
                        <div className="payment-box">
                            <strong>Total</strong>
                            <span><Price amount={Number(bookingForm.travelers || 0) * tour.price} /></span>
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

                {/* Customer Reviews Section (Matching Reference Images with Yellow Stars) */}
                <CustomerReviews
                    title="Customer reviews"
                    subtitle="Overall rating"
                    rating={tour.averageRating || 0}
                    reviewsCount={tour.reviewsCount || tour.reviews?.length || 0}
                    reviews={tour.reviews}
                    itemType="tour"
                    itemName={tour.title}
                    onSubmitReview={handleAddReview}
                    onEditReview={handleEditReview}
                    onDeleteReview={handleDeleteReview}
                />
            </div>
        </section>
    );
};

export default TourDetails;
