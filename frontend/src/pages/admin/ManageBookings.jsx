import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";

const ManageBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchBookings = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/bookings");
            setBookings(data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);

    const updateStatus = async (id, status) => {
        await api.put(`/bookings/${id}`, { status });
        await fetchBookings();
    };

    return (
        <section className="section page-shell section-light">
            <div className="container">
                <div className="page-header">
                    <span className="eyebrow page-eyebrow">Admin bookings</span>
                    <h2>Manage Bookings</h2>
                    <p className="page-copy">Review travelers, totals, and confirmation status with a cleaner operational view.</p>
                </div>
                <div className="admin-stack">
                    {bookings.map((booking) => (
                        <article className="card info-card-light" key={booking._id}>
                            <div className="card-body">
                                <div className="card-topline">
                                    <span className={`status-badge status-${booking.status}`}>{booking.status}</span>
                                    <span className="muted-dark">${booking.totalPrice}</span>
                                </div>
                                <h3>{booking.tour?.title}</h3>
                                <div className="meta-list">
                                    <p><strong>Traveler</strong> {booking.user?.name} ({booking.user?.email})</p>
                                    <p><strong>Count</strong> {booking.travelers}</p>
                                    <p><strong>Payment</strong> {booking.paymentStatus}</p>
                                    <p><strong>Card</strong> {booking.paymentCard?.brand || "Card"} ending in {booking.paymentCard?.last4 || "----"}</p>
                                    <p><strong>Reference</strong> {booking.paymentReference || "Pending"}</p>
                                </div>
                                <div className="row-gap action-row spaced-top">
                                    <button className="btn small" onClick={() => updateStatus(booking._id, "confirmed")}>Confirm</button>
                                    <button className="btn small danger" onClick={() => updateStatus(booking._id, "cancelled")}>Cancel</button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
                {!loading && bookings.length === 0 && (
                    <div className="empty-state light-empty-state">
                        <h3>No bookings to manage</h3>
                        <p>Incoming reservations will appear here for review.</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default ManageBookings;
