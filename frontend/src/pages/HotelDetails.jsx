import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import MaterialIcon from "../components/MaterialIcon";
import FormModal from "../components/FormModal";
import useAuth from "../context/useAuth";

const amenityIcons = { wifi: "wifi", pool: "pool", breakfast: "restaurant", restaurant: "restaurant", parking: "local_parking", spa: "spa" };

const HotelDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { userInfo } = useAuth();
    const [hotel, setHotel] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingOpen, setBookingOpen] = useState(false);
    const tomorrow = useMemo(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10), []);
    const afterTomorrow = useMemo(() => new Date(Date.now() + 172800000).toISOString().slice(0, 10), []);
    const [stay, setStay] = useState({ checkIn: tomorrow, checkOut: afterTomorrow, guests: "2", rooms: "1" });

    const fetchHotel = useCallback(async () => {
        setLoading(true);
        try { const { data } = await api.get(`/hotels/${id}`); setHotel(data); } finally { setLoading(false); }
    }, [id]);
    useEffect(() => { fetchHotel(); }, [fetchHotel]);

    const nights = Math.max(Math.ceil((new Date(stay.checkOut) - new Date(stay.checkIn)) / 86400000), 0);
    const total = hotel ? nights * Number(stay.rooms) * hotel.pricePerNight : 0;
    const reserve = (event) => {
        event.preventDefault();
        if (nights < 1) return alert("Check-out must be after check-in");
        const query = new URLSearchParams(stay).toString();
        navigate(userInfo ? `/hotel-checkout/${id}?${query}` : "/login");
    };

    if (loading) return <section className="section page-shell section-light"><div className="container catalog-loading">Loading hotel details...</div></section>;
    if (!hotel) return <section className="section page-shell section-light"><div className="container booking-empty-state"><h2>Hotel unavailable</h2><Link className="btn" to="/hotels">Back to hotels</Link></div></section>;

    const gallery = [...new Set([hotel.image, ...(hotel.gallery || [])].filter(Boolean))];
    return (
        <section className="section page-shell section-light hotel-details-page">
            <div className="container">
                <Link to="/hotels" className="tour-detail-back"><MaterialIcon name="arrow_back" /> Back to hotels</Link>
                <header className="hotel-detail-heading"><div><p><MaterialIcon name="location_on" /> {hotel.address}, {hotel.city}</p><h1>{hotel.name}</h1></div><div className="hotel-detail-rating"><MaterialIcon name="star" filled /><strong>{Number(hotel.rating).toFixed(1)}</strong><span>{hotel.reviewsCount} reviews</span></div></header>

                <div className={`hotel-gallery hotel-gallery-${Math.min(gallery.length, 4)}`}>
                    {gallery.slice(0, 4).map((image, index) => <img className={index === 0 ? "hotel-gallery-main" : ""} src={image} alt={`${hotel.name} view ${index + 1}`} key={image} />)}
                    {!gallery.length && <div className="hotel-gallery-empty"><MaterialIcon name="hotel" /></div>}
                </div>

                <div className="hotel-detail-layout">
                    <main className="hotel-detail-content">
                        <section><span className="eyebrow page-eyebrow">Your stay</span><h2>{hotel.roomType}</h2><p>{hotel.description}</p></section>
                        <section><h2>What this place offers</h2><div className="hotel-amenity-grid">{(hotel.amenities || []).map((amenity) => { const key = amenity.toLowerCase(); const icon = Object.entries(amenityIcons).find(([name]) => key.includes(name))?.[1] || "check_circle"; return <span key={amenity}><MaterialIcon name={icon} /> {amenity}</span>; })}</div></section>
                        <section className="hotel-stay-note"><MaterialIcon name="verified_user" /><div><h3>Book with confidence</h3><p>Your card details are validated securely and cancelled reservations are marked for refund.</p></div></section>
                    </main>

                    <aside className="hotel-booking-card">
                        <div className="hotel-booking-price"><strong>${hotel.pricePerNight}</strong><span> / night</span></div>
                        <button className="btn hotel-reserve-button" type="button" disabled={!hotel.availableRooms} onClick={() => setBookingOpen(true)}>
                            {hotel.availableRooms ? "Check availability" : "Sold out"}
                        </button>
                        <p className="hotel-no-charge">You will review payment before booking.</p>
                        <div className="hotel-total-row"><span>{nights || 0} nights · {stay.rooms} room</span><strong>${total}</strong></div>
                    </aside>
                </div>

                <FormModal
                    isOpen={bookingOpen}
                    onClose={() => setBookingOpen(false)}
                    eyebrow="Reserve your stay"
                    title={hotel.name}
                    description="Choose your dates, guests, and rooms. You will review payment before booking."
                >
                    <form className="hotel-popup-form" onSubmit={reserve}>
                        <div className="hotel-date-row"><label><span>Check in</span><input type="date" min={tomorrow} value={stay.checkIn} onChange={(event) => setStay({ ...stay, checkIn: event.target.value })} /></label><label><span>Check out</span><input type="date" min={stay.checkIn} value={stay.checkOut} onChange={(event) => setStay({ ...stay, checkOut: event.target.value })} /></label></div>
                        <div className="hotel-date-row"><label><span>Guests</span><select value={stay.guests} onChange={(event) => setStay({ ...stay, guests: event.target.value })}>{[1, 2, 3, 4, 5, 6].map((value) => <option key={value} value={value}>{value}</option>)}</select></label><label><span>Rooms</span><select value={stay.rooms} onChange={(event) => setStay({ ...stay, rooms: event.target.value })}>{Array.from({ length: Math.min(hotel.availableRooms, 6) || 1 }, (_, index) => index + 1).map((value) => <option key={value} value={value}>{value}</option>)}</select></label></div>
                        <div className="hotel-total-row"><span>{nights || 0} nights · {stay.rooms} room</span><strong>${total}</strong></div>
                        <button className="btn hotel-reserve-button" disabled={!hotel.availableRooms}>{hotel.availableRooms ? "Continue to booking" : "Sold out"}</button>
                    </form>
                </FormModal>
            </div>
        </section>
    );
};

export default HotelDetails;
