import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import MaterialIcon from "../components/MaterialIcon";
import Price from "../components/Price";

const MyBookingsHotels = () => {
    const [bookings, setBookings] = useState([]);
    const [activeTab, setActiveTab] = useState("all");
    const [loading, setLoading] = useState(true);

    const fetchBookings = useCallback(async () => {
        setLoading(true);
        try {
            const [tourResponse, hotelResponse] = await Promise.all([api.get("/bookings/my"), api.get("/hotel-bookings/my")]);
            setBookings([...tourResponse.data.map((booking) => ({ ...booking, bookingType: "tour" })), ...hotelResponse.data.map((booking) => ({ ...booking, bookingType: "hotel" }))].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
        } finally { setLoading(false); }
    }, []);
    useEffect(() => { fetchBookings(); }, [fetchBookings]);

    const cancelBooking = async (booking) => {
        const endpoint = booking.bookingType === "hotel" ? `/hotel-bookings/my/${booking._id}/cancel` : `/bookings/my/${booking._id}/cancel`;
        await api.put(endpoint);
        await fetchBookings();
    };

    const activeBookings = bookings.filter((booking) => booking.status !== "cancelled").length;
    const confirmedBookings = bookings.filter((booking) => booking.status === "confirmed").length;
    const hotelBookings = bookings.filter((booking) => booking.bookingType === "hotel").length;
    const visibleBookings = activeTab === "all" ? bookings : bookings.filter((booking) => booking.bookingType === activeTab);
    const formatDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "To be confirmed";

    return <section className="section page-shell section-light bookings-page"><div className="container">
        <div className="bookings-page-header"><div><span className="eyebrow page-eyebrow">Your journeys</span><h2>My bookings</h2><p>Manage your tours and hotel stays from one clear travel timeline.</p></div><div className="bookings-header-actions"><Link to="/hotels" className="bookings-explore-secondary">Find a hotel</Link><Link to="/tours" className="bookings-explore-button">Explore tours <MaterialIcon name="arrow_forward" /></Link></div></div>
        <div className="booking-summary-grid"><div className="booking-summary-card"><span>All bookings</span><strong>{bookings.length}</strong><small>Your complete trip history</small></div><div className="booking-summary-card"><span>Active plans</span><strong>{activeBookings}</strong><small>Still on your calendar</small></div><div className="booking-summary-card"><span>Hotel stays</span><strong>{hotelBookings}</strong><small>Your reserved rooms</small></div></div>
        <div className="booking-type-tabs" role="tablist" aria-label="Booking type"><button className={activeTab === "all" ? "is-active" : ""} onClick={() => setActiveTab("all")}>All <span>{bookings.length}</span></button><button className={activeTab === "tour" ? "is-active" : ""} onClick={() => setActiveTab("tour")}>Tours <span>{bookings.length - hotelBookings}</span></button><button className={activeTab === "hotel" ? "is-active" : ""} onClick={() => setActiveTab("hotel")}>Hotels <span>{hotelBookings}</span></button><p>{confirmedBookings} confirmed</p></div>
        {loading && <div className="booking-loading-state">Loading your journeys...</div>}
        <div className="booking-list">{visibleBookings.map((booking) => {
            const isHotel = booking.bookingType === "hotel";
            const image = isHotel ? booking.hotel?.image : (booking.tour?.image || booking.tour?.location?.image);
            const title = isHotel ? booking.hotel?.name : booking.tour?.title;
            const location = isHotel ? `${booking.hotel?.city || ""}${booking.hotel?.country ? `, ${booking.hotel.country}` : ""}` : (booking.tour?.location?.title || "Sri Lanka");
            return <article className={`booking-trip-card booking-trip-${booking.status}`} key={`${booking.bookingType}-${booking._id}`}>
                <div className="booking-trip-image">{image ? <img src={image} alt={title || "Booked trip"} /> : <div className="booking-image-fallback">TravelGo</div>}<span className={`status-badge status-${booking.status}`}>{booking.status}</span><span className="booking-type-badge"><MaterialIcon name={isHotel ? "hotel" : "luggage"} /> {isHotel ? "Hotel" : "Tour"}</span></div>
                <div className="booking-trip-content"><div className="booking-trip-heading"><div><span className="booking-location"><MaterialIcon name="location_on" /> {location}</span><h3>{title || "TravelGo experience"}</h3></div><span className="booking-reference">{booking.paymentReference || "Reference pending"}</span></div>
                    <div className="booking-detail-grid"><div><span>{isHotel ? "Check in" : "Travel date"}</span><strong>{formatDate(isHotel ? booking.checkIn : booking.travelDate)}</strong></div><div><span>{isHotel ? "Stay details" : "Travelers"}</span><strong>{isHotel ? `${booking.nights} nights · ${booking.rooms} room${booking.rooms === 1 ? "" : "s"}` : `${booking.travelers} ${booking.travelers === 1 ? "person" : "people"}`}</strong></div><div><span>Total paid</span><strong><Price amount={booking.totalPrice} /></strong></div></div>
                    <div className="booking-trip-footer"><div className="booking-payment-method"><span className="booking-card-icon"><MaterialIcon name="payments" /></span><p><strong>{booking.paymentCard?.brand || "Card"} •••• {booking.paymentCard?.last4 || "----"}</strong><span className={`payment-state payment-${booking.paymentStatus}`}>{booking.paymentStatus}</span></p></div><div className="booking-actions">{!isHotel && booking.tour?._id && <Link to={`/tours/${booking.tour._id}`} className="booking-view-link">View tour</Link>}{isHotel && booking.hotel?._id && <Link to={`/hotels/${booking.hotel._id}`} className="booking-view-link">View hotel</Link>}{booking.status !== "cancelled" && <button type="button" className="booking-cancel-button" onClick={() => cancelBooking(booking)}>Cancel booking</button>}</div></div>
                </div>
            </article>;
        })}</div>
        {!loading && !visibleBookings.length && <div className="booking-empty-state"><MaterialIcon name={activeTab === "hotel" ? "hotel" : "flight_takeoff"} /><h3>No {activeTab === "all" ? "bookings" : `${activeTab} bookings`} yet</h3><p>Explore a thoughtfully selected tour or reserve a hotel for your next journey.</p><div className="booking-empty-actions"><Link to="/tours" className="btn">Browse tours</Link><Link to="/hotels" className="btn btn-secondary">Browse hotels</Link></div></div>}
    </div></section>;
};

export default MyBookingsHotels;
