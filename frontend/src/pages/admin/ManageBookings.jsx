import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import AdminShell, { AdminIcon } from "../../components/AdminShell";
import MaterialIcon from "../../components/MaterialIcon";

const ManageBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [updatingId, setUpdatingId] = useState(null);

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
        if (status === "cancelled" && !window.confirm("Cancel this booking?")) return;
        setUpdatingId(id);
        try {
            await api.put(`/bookings/${id}`, { status });
            await fetchBookings();
        } finally {
            setUpdatingId(null);
        }
    };

    const statusCounts = ["pending", "confirmed", "cancelled"].reduce((counts, status) => ({
        ...counts,
        [status]: bookings.filter((booking) => booking.status === status).length
    }), {});

    const filteredBookings = bookings.filter((booking) => {
        const searchable = `${booking.tour?.title || ""} ${booking.user?.name || ""} ${booking.user?.email || ""} ${booking.paymentReference || ""}`.toLowerCase();
        return searchable.includes(searchTerm.toLowerCase()) && (statusFilter === "all" || booking.status === statusFilter);
    });

    return (
        <AdminShell
            eyebrow="Reservation operations"
            title="Bookings"
            description="Review traveler details, payment records, and reservation status from one queue."
            actions={<span className="admin-header-count"><strong>{bookings.length}</strong> reservations</span>}
        >
            <div className="admin-booking-metrics">
                <button className={statusFilter === "all" ? "is-active" : ""} onClick={() => setStatusFilter("all")}><span>All bookings</span><strong>{bookings.length}</strong></button>
                <button className={statusFilter === "pending" ? "is-active" : ""} onClick={() => setStatusFilter("pending")}><span><i className="status-dot-pending" /> Pending</span><strong>{statusCounts.pending || 0}</strong></button>
                <button className={statusFilter === "confirmed" ? "is-active" : ""} onClick={() => setStatusFilter("confirmed")}><span><i className="status-dot-confirmed" /> Confirmed</span><strong>{statusCounts.confirmed || 0}</strong></button>
                <button className={statusFilter === "cancelled" ? "is-active" : ""} onClick={() => setStatusFilter("cancelled")}><span><i className="status-dot-cancelled" /> Cancelled</span><strong>{statusCounts.cancelled || 0}</strong></button>
            </div>

            <section className="admin-panel admin-bookings-table-panel">
                <div className="admin-panel-heading admin-bookings-heading">
                    <div><span>Reservation queue</span><h2>{statusFilter === "all" ? "All bookings" : `${statusFilter} bookings`}</h2></div>
                    <label className="admin-search-field admin-booking-search">
                        <MaterialIcon name="search" />
                        <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search traveler or reference..." />
                    </label>
                </div>

                <div className="admin-booking-list">
                    {filteredBookings.map((booking) => (
                        <article className="admin-booking-card" key={booking._id}>
                            <div className="admin-booking-main">
                                <span className="admin-booking-avatar">{booking.user?.name?.charAt(0)?.toUpperCase() || "T"}</span>
                                <div>
                                    <div className="admin-booking-title"><h3>{booking.tour?.title || "Tour booking"}</h3><span className={`admin-status-badge admin-status-${booking.status}`}>{booking.status}</span></div>
                                    <p>{booking.user?.name || "Traveler"} <span>•</span> {booking.user?.email || "No email"}</p>
                                    <small>Reference: {booking.paymentReference || booking._id?.slice(-8).toUpperCase() || "Pending"}</small>
                                </div>
                            </div>
                            <div className="admin-booking-details">
                                <span><small>Travelers</small><strong>{booking.travelers}</strong></span>
                                <span><small>Payment</small><strong>{booking.paymentStatus || "Pending"}</strong></span>
                                <span><small>Card</small><strong>{booking.paymentCard?.brand || "Card"} •••• {booking.paymentCard?.last4 || "----"}</strong></span>
                                <span><small>Total</small><strong>${booking.totalPrice}</strong></span>
                            </div>
                            <div className="admin-booking-actions">
                                <button className="admin-confirm-button" disabled={updatingId === booking._id || booking.status === "confirmed"} onClick={() => updateStatus(booking._id, "confirmed")}>
                                    <MaterialIcon name="check" />
                                    {booking.status === "confirmed" ? "Confirmed" : "Confirm"}
                                </button>
                                <button className="admin-cancel-button" disabled={updatingId === booking._id || booking.status === "cancelled"} onClick={() => updateStatus(booking._id, "cancelled")}>
                                    <MaterialIcon name="close" />
                                    {booking.status === "cancelled" ? "Cancelled" : "Cancel"}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>

                {loading && <div className="admin-list-state">Loading bookings...</div>}
                {!loading && filteredBookings.length === 0 && (
                    <div className="admin-list-state">
                        <AdminIcon name="bookings" />
                        <h3>No matching bookings</h3>
                        <p>New or matching reservations will appear in this queue.</p>
                    </div>
                )}
            </section>
        </AdminShell>
    );
};

export default ManageBookings;
