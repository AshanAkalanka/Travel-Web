import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import FormModal from "../components/FormModal";
import MaterialIcon from "../components/MaterialIcon";
import Price from "../components/Price";
import RatingStars from "../components/RatingStars";
import StayCalendar from "../components/StayCalendar";
import Dropdown from "../components/Dropdown";
import useAuth from "../context/useAuth";
import CustomerReviews from "../components/CustomerReviews";

const amenityIcons = {
    wifi: "wifi",
    pool: "pool",
    breakfast: "restaurant",
    restaurant: "restaurant",
    parking: "local_parking",
    spa: "spa"
};

const HotelDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { userInfo } = useAuth();
    const [hotel, setHotel] = useState(() => (
        api.peekCache(`/hotels/${id}`) ||
        api.peekCache("/hotels")?.find((item) => item._id === id) ||
        null
    ));
    const [loading, setLoading] = useState(() => !(
        api.peekCache(`/hotels/${id}`) ||
        api.peekCache("/hotels")?.some((item) => item._id === id)
    ));
    const [bookingOpen, setBookingOpen] = useState(false);
    const tomorrow = useMemo(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10), []);
    const afterTomorrow = useMemo(() => new Date(Date.now() + 172800000).toISOString().slice(0, 10), []);
    const [stay, setStay] = useState({ checkIn: tomorrow, checkOut: afterTomorrow, guests: "2", rooms: "1" });

    const fetchHotel = useCallback(async () => {
        const cached = api.peekCache(`/hotels/${id}`) || api.peekCache("/hotels")?.find((item) => item._id === id);
        if (cached) {
            setHotel((prev) => prev || cached);
            setLoading(false);
        } else {
            setLoading(true);
        }
        try {
            const { data } = await api.get(`/hotels/${id}`);
            setHotel(data);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchHotel();
    }, [fetchHotel]);

    const nights = Math.max(Math.ceil((new Date(stay.checkOut) - new Date(stay.checkIn)) / 86400000), 0);
    const total = hotel ? nights * Number(stay.rooms) * hotel.pricePerNight : 0;

    const reserve = (event) => {
        event.preventDefault();
        if (nights < 1) return alert("Check-out must be after check-in");
        const query = new URLSearchParams(stay).toString();
        navigate(userInfo ? `/hotel-checkout/${id}?${query}` : "/login");
    };

    const handleHotelReview = async (formData) => {
        if (!userInfo) {
            navigate("/login");
            return;
        }

        try {
            const { data } = await api.post(`/hotels/${id}/reviews`, formData);
            setHotel(data);
        } catch (error) {
            alert(error.response?.data?.message || "Unable to save feedback");
            throw error;
        }
    };

    const handleEditHotelReview = async (reviewId, formData) => {
        try {
            const { data } = await api.put(`/hotels/${id}/reviews/${reviewId}`, formData);
            setHotel(data);
        } catch (error) {
            alert(error.response?.data?.message || "Unable to update review");
            throw error;
        }
    };

    const handleDeleteHotelReview = async (reviewId) => {
        try {
            const { data } = await api.delete(`/hotels/${id}/reviews/${reviewId}`);
            setHotel(data);
        } catch (error) {
            alert(error.response?.data?.message || "Unable to delete review");
            throw error;
        }
    };

    if (loading) {
        return <section className="section page-shell section-light"><div className="container catalog-loading">Loading hotel details...</div></section>;
    }

    if (!hotel) {
        return <section className="section page-shell section-light"><div className="container booking-empty-state"><h2>Hotel unavailable</h2><Link className="btn" to="/hotels">Back to hotels</Link></div></section>;
    }

    const gallery = [...new Set([hotel.image, ...(hotel.gallery || [])].filter(Boolean))];
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Stay at ${hotel.name}`)}&details=${encodeURIComponent(`Hotel stay in ${hotel.city}, ${hotel.country}`)}&location=${encodeURIComponent(hotel.address)}&dates=${stay.checkIn.replaceAll("-", "")}/${stay.checkOut.replaceAll("-", "")}`;

    return (
        <section className="section page-shell section-light hotel-details-page">
            <div className="container">
                <Link to="/hotels" className="tour-detail-back"><MaterialIcon name="arrow_back" /> Back to hotels</Link>
                <header className="hotel-detail-heading">
                    <div><p><MaterialIcon name="location_on" /> {hotel.address}, {hotel.city}</p><h1>{hotel.name}</h1></div>
                    <div className="hotel-detail-rating"><MaterialIcon name="star" filled /><strong>{Number(hotel.rating).toFixed(1)}</strong><span>{hotel.reviewsCount} reviews</span></div>
                </header>

                <div className={`hotel-gallery hotel-gallery-${Math.min(gallery.length, 4)}`}>
                    {gallery.slice(0, 4).map((image, index) => <img className={index === 0 ? "hotel-gallery-main" : ""} src={image} alt={`${hotel.name} view ${index + 1}`} key={image} />)}
                    {!gallery.length && <div className="hotel-gallery-empty"><MaterialIcon name="hotel" /></div>}
                </div>

                <div className="hotel-detail-layout">
                    <main className="hotel-detail-content">
                        <section><span className="eyebrow page-eyebrow">Your stay</span><h2>{hotel.roomType}</h2><p>{hotel.description}</p></section>
                        <section>
                            <h2>What this place offers</h2>
                            <div className="hotel-amenity-grid">
                                {(hotel.amenities || []).map((amenity) => {
                                    const key = amenity.toLowerCase();
                                    const icon = Object.entries(amenityIcons).find(([name]) => key.includes(name))?.[1] || "check_circle";
                                    return <span key={amenity}><MaterialIcon name={icon} /> {amenity}</span>;
                                })}
                            </div>
                        </section>
                        <section>
                            <h2>Designed for an easier stay</h2>
                            <div className="hotel-feature-grid">
                                <article><MaterialIcon name="calendar_month" /><div><strong>Flexible dates</strong><p>Choose arrival and departure from the live stay calendar.</p></div></article>
                                <article><MaterialIcon name="shield" /><div><strong>Secure booking</strong><p>Review the full price before entering payment details.</p></div></article>
                                <article><MaterialIcon name="check_circle" /><div><strong>Clear confirmation</strong><p>Receive your booking reference immediately after payment.</p></div></article>
                                <article><MaterialIcon name="groups" /><div><strong>Traveler support</strong><p>Get help before arrival and throughout your stay.</p></div></article>
                            </div>
                        </section>
                        <section className="hotel-stay-note"><MaterialIcon name="verified_user" /><div><h3>Book with confidence</h3><p>Your card details are validated securely and cancelled reservations are marked for refund.</p></div></section>
                    </main>

                    <aside className="hotel-booking-card">
                        <div className="hotel-booking-price"><strong><Price amount={hotel.pricePerNight} /></strong><span> / night</span></div>
                        <button className="btn hotel-reserve-button" type="button" disabled={!hotel.availableRooms} onClick={() => setBookingOpen(true)}>
                            {hotel.availableRooms ? "Check availability" : "Sold out"}
                        </button>
                        <p className="hotel-no-charge">You will review payment before booking.</p>
                        <div className="hotel-total-row"><span>{nights || 0} nights · {stay.rooms} room</span><strong><Price amount={total} /></strong></div>
                    </aside>
                </div>

                {/* Customer Reviews Section (Matching Reference Images with Yellow Stars) */}
                <CustomerReviews
                    title="Customer reviews"
                    subtitle="Overall rating"
                    rating={hotel.rating || 0}
                    reviewsCount={hotel.reviewsCount || hotel.reviews?.length || 0}
                    reviews={hotel.reviews}
                    itemType="hotel"
                    itemName={hotel.name}
                    onSubmitReview={handleHotelReview}
                    onEditReview={handleEditHotelReview}
                    onDeleteReview={handleDeleteHotelReview}
                />

                <FormModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} eyebrow="Reserve your stay" title={hotel.name} description="Choose your dates, guests, and rooms. You will review payment before booking.">
                    <form className="hotel-popup-form" onSubmit={reserve}>
                        <StayCalendar checkIn={stay.checkIn} checkOut={stay.checkOut} minDate={tomorrow} onChange={(dates) => setStay((current) => ({ ...current, ...dates }))} />
                        <div className="hotel-selected-dates">
                            <span><small>Check in</small><strong>{stay.checkIn ? new Date(`${stay.checkIn}T12:00:00`).toLocaleDateString() : "Select a date"}</strong></span>
                            <MaterialIcon name="arrow_forward" />
                            <span><small>Check out</small><strong>{stay.checkOut ? new Date(`${stay.checkOut}T12:00:00`).toLocaleDateString() : "Select a date"}</strong></span>
                        </div>
                        <div className="hotel-date-row">
                            <label>
                                <span>Guests</span>
                                <Dropdown
                                    value={stay.guests}
                                    onChange={(event) => setStay({ ...stay, guests: event.target.value })}
                                    name="guests"
                                    ariaLabel="Guests"
                                    options={[1, 2, 3, 4, 5, 6].map((value) => ({ value: String(value), label: `${value} ${value === 1 ? "Guest" : "Guests"}` }))}
                                />
                            </label>
                            <label>
                                <span>Rooms</span>
                                <Dropdown
                                    value={stay.rooms}
                                    onChange={(event) => setStay({ ...stay, rooms: event.target.value })}
                                    name="rooms"
                                    ariaLabel="Rooms"
                                    options={Array.from({ length: Math.min(hotel.availableRooms, 6) || 1 }, (_, index) => index + 1).map((value) => ({ value: String(value), label: `${value} ${value === 1 ? "Room" : "Rooms"}` }))}
                                />
                            </label>
                        </div>
                        <a className="hotel-google-calendar-link" href={googleCalendarUrl} target="_blank" rel="noreferrer"><MaterialIcon name="calendar_month" /> Add these dates to Google Calendar <MaterialIcon name="open_in_new" /></a>
                        <div className="hotel-total-row"><span>{nights || 0} nights · {stay.rooms} room</span><strong><Price amount={total} /></strong></div>
                        <button className="btn hotel-reserve-button" disabled={!hotel.availableRooms}>{hotel.availableRooms ? "Continue to booking" : "Sold out"}</button>
                    </form>
                </FormModal>
            </div>
        </section>
    );
};

export default HotelDetails;
