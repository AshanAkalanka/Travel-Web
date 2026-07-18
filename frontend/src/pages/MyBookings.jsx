import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import MaterialIcon from "../components/MaterialIcon";

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchBookings = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/bookings/my");
            setBookings(data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);

    const cancelBooking = async (id) => {
        await api.put(`/bookings/my/${id}/cancel`);
        await fetchBookings();
    };

    const activeBookings = bookings.filter((booking) => booking.status !== "cancelled").length;
    const confirmedBookings = bookings.filter((booking) => booking.status === "confirmed").length;

    const formatDate = (value) => value
        ? new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
        : "To be confirmed";

    return (
        <section className="section page-shell section-light bookings-page">
            <div className="container">
                <div className="bookings-page-header">
                    <div>
                        <span className="eyebrow page-eyebrow">Your journeys</span>
                        <h2>My bookings</h2>
                        <p>Everything you need for your upcoming and previous TravelGo adventures.</p>
                    </div>
                    <Link to="/tours" className="bookings-explore-button">Explore new tours <MaterialIcon name="arrow_forward" /></Link>
                </div>

                <div className="booking-summary-grid">
                    <div className="booking-summary-card">
                        <span>All bookings</span>
                        <strong>{bookings.length}</strong>
                        <small>Your complete trip history</small>
                    </div>
                    <div className="booking-summary-card">
                        <span>Active trips</span>
                        <strong>{activeBookings}</strong>
                        <small>Plans still on your calendar</small>
                    </div>
                    <div className="booking-summary-card">
                        <span>Confirmed</span>
                        <strong>{confirmedBookings}</strong>
                        <small>Ready for departure</small>
                    </div>
                </div>

                {loading && (
                    <div className="booking-loading-state">Loading your journeys…</div>
                )}

                <div className="booking-list">
                    {bookings.map((booking) => (
                        <article className={`booking-trip-card booking-trip-${booking.status}`} key={booking._id}>
                            <div className="booking-trip-image">
                                {(booking.tour?.image || booking.tour?.location?.image) ? (
                                    <img
                                        src={booking.tour?.image || booking.tour?.location?.image}
                                        alt={booking.tour?.title || "Booked tour"}
                                    />
                                ) : (
                                    <div className="booking-image-fallback">TravelGo</div>
                                )}
                                <span className={`status-badge status-${booking.status}`}>{booking.status}</span>
                            </div>

                            <div className="booking-trip-content">
                                <div className="booking-trip-heading">
                                    <div>
                                        <span className="booking-location"><MaterialIcon name="location_on" /> {booking.tour?.location?.title || "Sri Lanka"}</span>
                                        <h3>{booking.tour?.title || "TravelGo experience"}</h3>
                                    </div>
                                    <span className="booking-reference">{booking.paymentReference || "Reference pending"}</span>
                                </div>

                                <div className="booking-detail-grid">
                                    <div>
                                        <span>Travel date</span>
                                        <strong>{formatDate(booking.travelDate)}</strong>
                                    </div>
                                    <div>
                                        <span>Travelers</span>
                                        <strong>{booking.travelers} {booking.travelers === 1 ? "person" : "people"}</strong>
                                    </div>
                                    <div>
                                        <span>Total paid</span>
                                        <strong>${booking.totalPrice}</strong>
                                    </div>
                                </div>

                                <div className="booking-trip-footer">
                                    <div className="booking-payment-method">
                                        <span className="booking-card-icon"><MaterialIcon name="payments" /></span>
                                        <p>
                                            <strong>{booking.paymentCard?.brand || "Card"} •••• {booking.paymentCard?.last4 || "----"}</strong>
                                            <span className={`payment-state payment-${booking.paymentStatus}`}>{booking.paymentStatus}</span>
                                        </p>
                                    </div>
                                    <div className="booking-actions">
                                        {booking.tour?._id && (
                                            <Link to={`/tours/${booking.tour._id}`} className="booking-view-link">View tour</Link>
                                        )}
                                        {booking.status !== "cancelled" && (
                                            <button type="button" className="booking-cancel-button" onClick={() => cancelBooking(booking._id)}>
                                                Cancel booking
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
                {!loading && bookings.length === 0 && (
                    <div className="booking-empty-state">
                        <MaterialIcon name="flight_takeoff" />
                        <h3>Your travel story starts here</h3>
                        <p>You have no bookings yet. Browse our curated tours and find a journey worth remembering.</p>
                        <Link to="/tours" className="btn">Browse tours</Link>
                    </div>
                )}
            </div>
        </section>
    );
};

export default MyBookings;
