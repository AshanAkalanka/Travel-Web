import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import api from "../api/axios";
import Price from "../components/Price";

const formatCardNumber = (value) =>
    value
        .replace(/\D/g, "")
        .slice(0, 19)
        .replace(/(.{4})/g, "$1 ")
        .trim();

const formatExpiry = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
};

const Checkout = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [tour, setTour] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [paymentForm, setPaymentForm] = useState({
        holderName: "Cardholder Name",
        cardNumber: "",
        expiry: "",
        cvv: ""
    });

    const travelers = useMemo(() => Math.max(Number(searchParams.get("travelers") || 1), 1), [searchParams]);
    const travelDate = searchParams.get("travelDate") || "";
    const paymentMethod = searchParams.get("paymentMethod") || "card";

    const fetchTour = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get(`/tours/${id}`);
            setTour(data);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        fetchTour();
    }, [fetchTour]);

    useEffect(() => {
        if (paymentMethod !== "card") {
            navigate(`/tours/${id}`, { replace: true });
        }
    }, [id, navigate, paymentMethod]);

    const total = tour ? travelers * tour.price : 0;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!paymentForm.holderName.trim()) {
            alert("Enter the cardholder name");
            return;
        }

        if (paymentForm.cardNumber.replace(/\s/g, "").length < 13) {
            alert("Enter a valid card number");
            return;
        }

        if (!/^\d{2}\/\d{2}$/.test(paymentForm.expiry)) {
            alert("Enter expiry as MM/YY");
            return;
        }

        if (!/^\d{3,4}$/.test(paymentForm.cvv)) {
            alert("Enter a valid CVV");
            return;
        }

        setProcessing(true);
        try {
            await api.post("/bookings", {
                tourId: id,
                travelers,
                travelDate,
                paymentMethod: "card",
                paymentDetails: paymentForm
            });
            alert("Payment approved and booking confirmed.");
            navigate("/my-bookings");
        } catch (error) {
            alert(error.response?.data?.message || "Payment failed");
        } finally {
            setProcessing(false);
        }
    };

    if (loading) {
        return (
            <section className="section page-shell section-light">
                <div className="container center-text">
                    <p>Preparing secure checkout...</p>
                </div>
            </section>
        );
    }

    if (!tour) {
        return (
            <section className="section page-shell section-light">
                <div className="container empty-state light-empty-state">
                    <h2>Checkout unavailable</h2>
                    <p>The selected tour could not be loaded.</p>
                    <Link to="/tours" className="btn small">Back to Tours</Link>
                </div>
            </section>
        );
    }

    return (
        <section className="section page-shell section-light">
            <div className="container">
                <div className="page-header page-header-left">
                    <span className="eyebrow page-eyebrow">Secure checkout</span>
                    <h2>Complete your payment</h2>
                    <p className="page-copy">Review your booking details and complete payment securely.</p>
                </div>

                <div className="checkout-layout">
                    <form className="details-panel details-panel-light checkout-panel" onSubmit={handleSubmit}>
                        <div className="payment-card-shell">
                            <div className="payment-card-visual">
                                <div className="payment-card-topline">
                                    <span>TravelGo Pay</span>
                                    <span>Secure Payment</span>
                                </div>
                                <strong>{paymentForm.cardNumber || "4242 4242 4242 4242"}</strong>
                                <div className="payment-card-meta">
                                    <div>
                                        <span>Cardholder</span>
                                        <p>{paymentForm.holderName || "Cardholder Name"}</p>
                                    </div>
                                    <div>
                                        <span>Expires</span>
                                        <p>{paymentForm.expiry || "12/28"}</p>
                                    </div>
                                </div>
                            </div>
                            <p className="payment-note">
                                Enter your card details to complete this booking.
                            </p>
                            <label className="profile-field">
                                <span>Cardholder name</span>
                                <input
                                    type="text"
                                    placeholder="Cardholder Name"
                                    value={paymentForm.holderName}
                                    onChange={(e) => setPaymentForm((current) => ({ ...current, holderName: e.target.value }))}
                                />
                            </label>
                            <label className="profile-field">
                                <span>Card number</span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="4242 4242 4242 4242"
                                    value={paymentForm.cardNumber}
                                    onChange={(e) =>
                                        setPaymentForm((current) => ({
                                            ...current,
                                            cardNumber: formatCardNumber(e.target.value)
                                        }))
                                    }
                                />
                            </label>
                            <div className="payment-card-row">
                                <label className="profile-field">
                                    <span>Expiry</span>
                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        placeholder="MM/YY"
                                        value={paymentForm.expiry}
                                        onChange={(e) =>
                                            setPaymentForm((current) => ({
                                                ...current,
                                                expiry: formatExpiry(e.target.value)
                                            }))
                                        }
                                    />
                                </label>
                                <label className="profile-field">
                                    <span>CVV</span>
                                    <input
                                        type="password"
                                        inputMode="numeric"
                                        placeholder="123"
                                        value={paymentForm.cvv}
                                        onChange={(e) =>
                                            setPaymentForm((current) => ({
                                                ...current,
                                                cvv: e.target.value.replace(/\D/g, "").slice(0, 4)
                                            }))
                                        }
                                    />
                                </label>
                            </div>
                        </div>
                        <button className="btn" type="submit" disabled={processing}>
                            {processing ? "Processing Payment..." : "Pay Securely"}
                        </button>
                    </form>

                    <aside className="details-panel details-panel-light checkout-summary">
                        <h3>{tour.title}</h3>
                        <div className="meta-list">
                            <p><strong>Destination</strong> {tour.location?.title || "Tour"}</p>
                            <p><strong>Travelers</strong> {travelers}</p>
                            <p><strong>Travel date</strong> {travelDate ? new Date(travelDate).toLocaleDateString() : "TBD"}</p>
                            <p><strong>Price per traveler</strong> <Price amount={tour.price} /></p>
                        </div>
                        <div className="payment-box">
                            <strong>Total</strong>
                            <span><Price amount={total} /></span>
                        </div>
                        <Link to={`/tours/${tour._id}`} className="btn btn-secondary checkout-back-link">
                            Back to Tour
                        </Link>
                    </aside>
                </div>
            </div>
        </section>
    );
};

export default Checkout;
