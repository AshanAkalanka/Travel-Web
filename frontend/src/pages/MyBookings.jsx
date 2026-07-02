import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";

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

    return (
        <section className="section page-shell section-light">
            <div className="container">
                <div className="page-header">
                    <span className="eyebrow page-eyebrow">Your trips</span>
                    <h2>My Bookings</h2>
                    <p className="page-copy">Track booking status, travel dates, payment state, and cancel plans when needed.</p>
                </div>
                <div className="grid-2 dashboard-grid">
                    {bookings.map((booking) => (
                        <article className="card info-card-light" key={booking._id}>
                            <div className="card-body">
                                <div className="card-topline">
                                    <span className={`status-badge status-${booking.status}`}>{booking.status}</span>
                                    <span className="muted-dark">{booking.tour?.location?.title}</span>
                                </div>
                                <h3>{booking.tour?.title}</h3>
                                <div className="meta-list">
                                    <p><strong>Travelers</strong> {booking.travelers}</p>
                                    <p><strong>Total</strong> ${booking.totalPrice}</p>
                                    <p><strong>Travel date</strong> {booking.travelDate ? new Date(booking.travelDate).toLocaleDateString() : "TBD"}</p>
                                    <p><strong>Payment</strong> {booking.paymentMethod} | {booking.paymentStatus}</p>
                                    <p><strong>Card</strong> {booking.paymentCard?.brand || "Card"} ending in {booking.paymentCard?.last4 || "----"}</p>
                                    <p><strong>Reference</strong> {booking.paymentReference || "Pending"}</p>
                                </div>
                                {booking.status !== "cancelled" && (
                                    <div className="spaced-top">
                                        <button className="btn small danger" onClick={() => cancelBooking(booking._id)}>
                                            Cancel Booking
                                        </button>
                                    </div>
                                )}
                            </div>
                        </article>
                    ))}
                </div>
                {!loading && bookings.length === 0 && (
                    <div className="empty-state light-empty-state">
                        <h3>No bookings yet</h3>
                        <p>Your future trips will appear here once you reserve a tour.</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default MyBookings;
