import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import AdminShell, { AdminIcon } from "../../components/AdminShell";
import MaterialIcon from "../../components/MaterialIcon";
import Dropdown from "../../components/Dropdown";
import Price from "../../components/Price";

const ManageAllBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [typeFilter, setTypeFilter] = useState("all");
    const [updatingId, setUpdatingId] = useState(null);

    const fetchBookings = useCallback(async () => {
        setLoading(true);
        try {
            const [tourResponse, hotelResponse] = await Promise.all([api.get("/bookings"), api.get("/hotel-bookings")]);
            setBookings([...tourResponse.data.map((booking) => ({ ...booking, bookingType: "tour" })), ...hotelResponse.data.map((booking) => ({ ...booking, bookingType: "hotel" }))].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        } finally { setLoading(false); }
    }, []);
    useEffect(() => { fetchBookings(); }, [fetchBookings]);

    const updateStatus = async (booking, status) => {
        if (status === "cancelled" && !window.confirm("Cancel this booking?")) return;
        setUpdatingId(booking._id);
        try { await api.put(booking.bookingType === "hotel" ? `/hotel-bookings/${booking._id}` : `/bookings/${booking._id}`, { status }); await fetchBookings(); } finally { setUpdatingId(null); }
    };

    const statusCounts = ["pending", "confirmed", "cancelled"].reduce((counts, status) => ({ ...counts, [status]: bookings.filter((booking) => booking.status === status).length }), {});
    const filtered = bookings.filter((booking) => {
        const subject = booking.bookingType === "hotel" ? booking.hotel?.name : booking.tour?.title;
        const searchable = `${subject || ""} ${booking.user?.name || ""} ${booking.user?.email || ""} ${booking.paymentReference || ""}`.toLowerCase();
        return searchable.includes(searchTerm.toLowerCase()) && (statusFilter === "all" || booking.status === statusFilter) && (typeFilter === "all" || booking.bookingType === typeFilter);
    });

    return <AdminShell eyebrow="Reservation operations" title="Bookings" description="Review tour and hotel reservations, payments, and status from one queue." actions={<span className="admin-header-count"><strong>{bookings.length}</strong> reservations</span>}>
        <div className="admin-booking-metrics"><button className={statusFilter === "all" ? "is-active" : ""} onClick={() => setStatusFilter("all")}><span>All bookings</span><strong>{bookings.length}</strong></button>{["pending", "confirmed", "cancelled"].map((status) => <button key={status} className={statusFilter === status ? "is-active" : ""} onClick={() => setStatusFilter(status)}><span><i className={`status-dot-${status}`} /> {status}</span><strong>{statusCounts[status] || 0}</strong></button>)}</div>
        <section className="admin-panel admin-bookings-table-panel"><div className="admin-panel-heading admin-bookings-heading"><div><span>Reservation queue</span><h2>{statusFilter === "all" ? "All bookings" : `${statusFilter} bookings`}</h2></div><div className="admin-booking-toolbar"><Dropdown value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)} name="typeFilter" ariaLabel="Filter by booking type" options={[{ value: "all", label: "Tours and hotels" }, { value: "tour", label: "Tours only" }, { value: "hotel", label: "Hotels only" }]} /><label className="admin-search-field admin-booking-search"><MaterialIcon name="search" /><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search traveler or reference..." /></label></div></div>
            <div className="admin-booking-list">{filtered.map((booking) => {
                const isHotel = booking.bookingType === "hotel";
                const subject = isHotel ? booking.hotel?.name : booking.tour?.title;
                return <article className="admin-booking-card" key={`${booking.bookingType}-${booking._id}`}><div className="admin-booking-main"><span className="admin-booking-avatar"><MaterialIcon name={isHotel ? "hotel" : "luggage"} /></span><div><div className="admin-booking-title"><h3>{subject || `${isHotel ? "Hotel" : "Tour"} booking`}</h3><span className={`admin-status-badge admin-status-${booking.status}`}>{booking.status}</span></div><p>{booking.user?.name || "Traveler"} <span>•</span> {booking.user?.email || "No email"}</p><small>{isHotel ? "Hotel stay" : "Guided tour"} · {booking.paymentReference || booking._id?.slice(-8).toUpperCase()}</small></div></div>
                    <div className="admin-booking-details"><span><small>{isHotel ? "Rooms / nights" : "Travelers"}</small><strong>{isHotel ? `${booking.rooms} / ${booking.nights}` : booking.travelers}</strong></span><span><small>Payment</small><strong>{booking.paymentStatus || "Pending"}</strong></span><span><small>Card</small><strong>{booking.paymentCard?.brand || "Card"} •••• {booking.paymentCard?.last4 || "----"}</strong></span><span><small>Total</small><strong><Price amount={booking.totalPrice} /></strong></span></div>
                    <div className="admin-booking-actions"><button className="admin-confirm-button" disabled={updatingId === booking._id || booking.status === "confirmed"} onClick={() => updateStatus(booking, "confirmed")}><MaterialIcon name="check" />{booking.status === "confirmed" ? "Confirmed" : "Confirm"}</button><button className="admin-cancel-button" disabled={updatingId === booking._id || booking.status === "cancelled"} onClick={() => updateStatus(booking, "cancelled")}><MaterialIcon name="close" />{booking.status === "cancelled" ? "Cancelled" : "Cancel"}</button></div>
                </article>;
            })}</div>
            {loading && <div className="admin-list-state">Loading bookings...</div>}{!loading && !filtered.length && <div className="admin-list-state"><AdminIcon name="bookings" /><h3>No matching bookings</h3><p>New tour and hotel reservations will appear here.</p></div>}
        </section>
    </AdminShell>;
};

export default ManageAllBookings;
