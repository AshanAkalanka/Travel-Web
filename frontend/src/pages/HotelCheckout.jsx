import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import Price from "../components/Price";

const formatCardNumber = (value) => value.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();
const formatExpiry = (value) => { const digits = value.replace(/\D/g, "").slice(0, 4); return digits.length <= 2 ? digits : `${digits.slice(0, 2)}/${digits.slice(2)}`; };

const HotelCheckout = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [hotel, setHotel] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [paymentForm, setPaymentForm] = useState({ holderName: "Cardholder Name", cardNumber: "", expiry: "", cvv: "" });
    const details = useMemo(() => ({ checkIn: searchParams.get("checkIn"), checkOut: searchParams.get("checkOut"), guests: Number(searchParams.get("guests") || 1), rooms: Number(searchParams.get("rooms") || 1) }), [searchParams]);
    const nights = Math.max(Math.ceil((new Date(details.checkOut) - new Date(details.checkIn)) / 86400000), 0);

    const fetchHotel = useCallback(async () => { setLoading(true); try { const { data } = await api.get(`/hotels/${id}`); setHotel(data); } finally { setLoading(false); } }, [id]);
    useEffect(() => { fetchHotel(); }, [fetchHotel]);

    const submit = async (event) => {
        event.preventDefault();
        if (paymentForm.cardNumber.replace(/\s/g, "").length < 13 || !/^\d{2}\/\d{2}$/.test(paymentForm.expiry) || !/^\d{3,4}$/.test(paymentForm.cvv)) return alert("Please enter complete card details");
        setProcessing(true);
        try {
            await api.post("/hotel-bookings", { hotelId: id, ...details, paymentMethod: "card", paymentDetails: paymentForm });
            alert("Hotel payment approved. Your reservation is now in My Bookings.");
            navigate("/my-bookings");
        } catch (error) { alert(error.response?.data?.message || "Payment failed"); } finally { setProcessing(false); }
    };

    if (loading) return <section className="section page-shell section-light"><div className="container catalog-loading">Preparing hotel checkout...</div></section>;
    if (!hotel || nights < 1) return <section className="section page-shell section-light"><div className="container booking-empty-state"><h2>Checkout unavailable</h2><Link className="btn" to="/hotels">Back to hotels</Link></div></section>;

    return (
        <section className="section page-shell section-light"><div className="container">
            <div className="page-header page-header-left"><span className="eyebrow page-eyebrow">Secure hotel checkout</span><h2>Complete your reservation</h2><p className="page-copy">Confirm your stay and enter your payment details.</p></div>
            <div className="checkout-layout">
                <form className="details-panel details-panel-light checkout-panel" onSubmit={submit}>
                    <div className="payment-card-shell"><div className="payment-card-visual"><div className="payment-card-topline"><span>TravelGo Stay</span><span>Secure Payment</span></div><strong>{paymentForm.cardNumber || "4242 4242 4242 4242"}</strong><div className="payment-card-meta"><div><span>Cardholder</span><p>{paymentForm.holderName}</p></div><div><span>Expires</span><p>{paymentForm.expiry || "12/28"}</p></div></div></div>
                        <p className="payment-note">Enter your card details to reserve this hotel.</p>
                        <label className="profile-field"><span>Cardholder name</span><input value={paymentForm.holderName} onChange={(event) => setPaymentForm({ ...paymentForm, holderName: event.target.value })} /></label>
                        <label className="profile-field"><span>Card number</span><input inputMode="numeric" placeholder="4242 4242 4242 4242" value={paymentForm.cardNumber} onChange={(event) => setPaymentForm({ ...paymentForm, cardNumber: formatCardNumber(event.target.value) })} /></label>
                        <div className="payment-card-row"><label className="profile-field"><span>Expiry</span><input inputMode="numeric" placeholder="MM/YY" value={paymentForm.expiry} onChange={(event) => setPaymentForm({ ...paymentForm, expiry: formatExpiry(event.target.value) })} /></label><label className="profile-field"><span>CVV</span><input type="password" inputMode="numeric" placeholder="123" value={paymentForm.cvv} onChange={(event) => setPaymentForm({ ...paymentForm, cvv: event.target.value.replace(/\D/g, "").slice(0, 4) })} /></label></div>
                    </div><button className="btn" disabled={processing}>{processing ? "Processing payment..." : "Pay and reserve"}</button>
                </form>
                <aside className="details-panel details-panel-light checkout-summary"><img className="hotel-checkout-image" src={hotel.image} alt={hotel.name} /><h3>{hotel.name}</h3><div className="meta-list"><p><strong>Location</strong> {hotel.city}, {hotel.country}</p><p><strong>Dates</strong> {new Date(details.checkIn).toLocaleDateString()} – {new Date(details.checkOut).toLocaleDateString()}</p><p><strong>Stay</strong> {nights} nights, {details.rooms} rooms</p><p><strong>Guests</strong> {details.guests}</p></div><div className="payment-box"><strong>Total</strong><span><Price amount={nights * details.rooms * hotel.pricePerNight} /></span></div><Link to={`/hotels/${id}`} className="btn btn-secondary checkout-back-link">Back to hotel</Link></aside>
            </div>
        </div></section>
    );
};

export default HotelCheckout;
