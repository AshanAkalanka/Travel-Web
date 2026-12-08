import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import fileToDataUrl from "../utils/fileToDataUrl";
import MaterialIcon from "../components/MaterialIcon";
import FormModal from "../components/FormModal";

const Profile = () => {
    const [form, setForm] = useState({ name: "", email: "", profileImage: "" });
    const [saving, setSaving] = useState(false);
    const [profileFeedback, setProfileFeedback] = useState({ type: "", text: "" });

    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });
    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordFeedback, setPasswordFeedback] = useState({ type: "", text: "" });

    // Payment method state (Image 1)
    const [savedPayment, setSavedPayment] = useState(() => {
        try {
            const raw = localStorage.getItem("travelgo_payment_method");
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    });
    const [paymentType, setPaymentType] = useState(savedPayment?.type || "card"); // "card" | "paypal" | "property"
    const [cardName, setCardName] = useState(savedPayment?.cardName || "");
    const [cardNumber, setCardNumber] = useState(savedPayment?.cardNumber || "");
    const [cardExpiry, setCardExpiry] = useState(savedPayment?.cardExpiry || "");
    const [paypalEmail, setPaypalEmail] = useState(savedPayment?.paypalEmail || "");
    const [paymentFeedback, setPaymentFeedback] = useState({ type: "", text: "" });
    const [savingPayment, setSavingPayment] = useState(false);

    // Separate modals state: "edit" | "password" | "payment" | null
    const [activeModal, setActiveModal] = useState(null);

    const { setUserInfo, userInfo } = useAuth();

    const fetchProfile = useCallback(async () => {
        try {
            const { data } = await api.get("/users/profile");
            setForm({
                name: data.name || "",
                email: data.email || "",
                profileImage: data.profileImage || ""
            });
        } catch (error) {
            setProfileFeedback({
                type: "error",
                text: error.response?.data?.message || "Unable to load profile"
            });
        }
    }, []);

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    const source = form.name || userInfo?.name || "Traveler";
    const initials = source
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("");

    const openModal = (type = "edit") => {
        setActiveModal(type);
        setProfileFeedback({ type: "", text: "" });
        setPasswordFeedback({ type: "", text: "" });
        setPaymentFeedback({ type: "", text: "" });
    };

    const closeModal = () => {
        setActiveModal(null);
    };

    const openSettings = openModal;
    const closeSettings = closeModal;

    const handleCardNumberChange = (e) => {
        const val = e.target.value.replace(/\D/g, "").slice(0, 16);
        const formatted = val.replace(/(.{4})/g, "$1 ").trim();
        setCardNumber(formatted);
    };

    const handleExpiryChange = (e) => {
        let val = e.target.value.replace(/\D/g, "").slice(0, 4);
        if (val.length >= 3) {
            val = `${val.slice(0, 2)}/${val.slice(2)}`;
        }
        setCardExpiry(val);
    };

    const handlePaymentSubmit = (e) => {
        e.preventDefault();
        setSavingPayment(true);
        setPaymentFeedback({ type: "", text: "" });
        try {
            const dataToSave = {
                type: paymentType,
                cardName: paymentType === "card" ? (cardName || form.name || userInfo?.name || "") : "",
                cardNumber: paymentType === "card" ? cardNumber : "",
                cardExpiry: paymentType === "card" ? cardExpiry : "",
                paypalEmail: paymentType === "paypal" ? (paypalEmail || form.email || userInfo?.email || "") : "",
                updatedAt: new Date().toISOString()
            };
            localStorage.setItem("travelgo_payment_method", JSON.stringify(dataToSave));
            setSavedPayment(dataToSave);
            setPaymentFeedback({ type: "success", text: "Payment method saved successfully!" });
        } catch {
            setPaymentFeedback({ type: "error", text: "Unable to save payment method." });
        } finally {
            setSavingPayment(false);
        }
    };

    const getPaymentSummary = () => {
        if (!savedPayment) return "Manage credit card, PayPal, or arrival payments";
        if (savedPayment.type === "card") {
            const last4 = savedPayment.cardNumber ? savedPayment.cardNumber.replace(/\s+/g, "").slice(-4) : "4242";
            return `Credit Card ending in •••• ${last4}`;
        }
        if (savedPayment.type === "paypal") {
            return savedPayment.paypalEmail ? `PayPal (${savedPayment.paypalEmail})` : "PayPal digital wallet connected";
        }
        if (savedPayment.type === "property") {
            return "Pay at Property / Arrival selected";
        }
        return "Manage credit card, PayPal, or arrival payments";
    };

    const handleImageChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
            const profileImage = await fileToDataUrl(file);
            setForm((current) => ({ ...current, profileImage }));
            // Auto-save avatar to profile
            const { data } = await api.put("/users/profile", { ...form, profileImage });
            setUserInfo((current) => ({
                ...current,
                ...data
            }));
            setProfileFeedback({ type: "success", text: "Profile photo updated successfully!" });
        } catch (error) {
            setProfileFeedback({
                type: "error",
                text: error.response?.data?.message || "Unable to update profile image."
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setProfileFeedback({ type: "", text: "" });
        try {
            const { data } = await api.put("/users/profile", form);
            setUserInfo((current) => ({
                ...current,
                ...data
            }));
            setProfileFeedback({ type: "success", text: "Profile information updated successfully!" });
        } catch (error) {
            setProfileFeedback({
                type: "error",
                text: error.response?.data?.message || "Unable to update profile."
            });
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordFeedback({ type: "", text: "" });

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            setPasswordFeedback({ type: "error", text: "New passwords do not match." });
            return;
        }

        if (passwordForm.newPassword.length < 8) {
            setPasswordFeedback({ type: "error", text: "Use at least 8 characters for your new password." });
            return;
        }

        setChangingPassword(true);
        try {
            const { data } = await api.put("/users/profile/password", {
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword
            });
            setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
            setPasswordFeedback({ type: "success", text: data.message || "Password changed successfully." });
        } catch (error) {
            setPasswordFeedback({
                type: "error",
                text: error.response?.data?.message || "Unable to change password."
            });
        } finally {
            setChangingPassword(false);
        }
    };

    return (
        <section className="section page-shell section-light profile-page">
            <div className="container profile-page-container">
                {/* Clean White Profile Card */}
                <div className="profile-hero-card">
                    <div className="profile-avatar-wrapper">
                        <div className="profile-avatar-ring">
                            {form.profileImage ? (
                                <img src={form.profileImage} alt={form.name || "Profile"} />
                            ) : (
                                <span className="profile-avatar-initials">{initials}</span>
                            )}
                        </div>
                        <label className="profile-avatar-edit-badge" title="Change profile photo" aria-label="Change profile photo">
                            <MaterialIcon name="photo_camera" />
                            <input type="file" accept="image/*" onChange={handleImageChange} hidden />
                        </label>
                    </div>

                    <div className="profile-role-badge">
                        <span>{userInfo?.role === "admin" ? "Admin" : "Traveler"}</span>
                    </div>

                    <h1 className="profile-user-name">{form.name || userInfo?.name || "Traveler"}</h1>
                    <p className="profile-user-email">{form.email || userInfo?.email || "No email provided"}</p>

                    {/* Centered 2 Action Buttons opening the Settings popup */}
                    <div className="profile-actions-centered">
                        <button
                            type="button"
                            className="btn profile-action-btn profile-btn-primary"
                            onClick={() => openSettings("edit")}
                        >
                            <MaterialIcon name="person" />
                            <span>Edit Profile</span>
                        </button>
                        <button
                            type="button"
                            className="btn profile-action-btn profile-btn-secondary"
                            onClick={() => openSettings("password")}
                        >
                            <MaterialIcon name="lock" />
                            <span>Change Password</span>
                        </button>
                    </div>

                    {/* Quick profile info badges */}
                    <div className="profile-stats-grid">
                        <div className="profile-stat-box">
                            <MaterialIcon name="verified_user" />
                            <div>
                                <strong>Account Status</strong>
                                <span>Verified traveler</span>
                            </div>
                        </div>
                        <div className="profile-stat-box">
                            <MaterialIcon name="badge" />
                            <div>
                                <strong>Role Permission</strong>
                                <span>{userInfo?.role === "admin" ? "Administrator" : "Standard member"}</span>
                            </div>
                        </div>
                        <div className="profile-stat-box">
                            <MaterialIcon name="mail" />
                            <div>
                                <strong>Email Status</strong>
                                <span>Confirmed & active</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Grouped Settings Sections (Matching Image 2 - TravelGo Light Theme) */}
                <div className="profile-settings-groups">
                    {/* Section 1: Account */}
                    <div className="profile-settings-group">
                        <h2 className="profile-settings-group-title">Account</h2>
                        <div className="profile-settings-card">
                            <button
                                type="button"
                                className="profile-settings-item"
                                onClick={() => openSettings("edit")}
                            >
                                <div className="profile-settings-icon">
                                    <MaterialIcon name="person" />
                                </div>
                                <div className="profile-settings-text">
                                    <strong>Edit personal info</strong>
                                    <span>Update your name, email address, and profile photo</span>
                                </div>
                                <div className="profile-settings-chevron">
                                    <MaterialIcon name="chevron_right" />
                                </div>
                            </button>

                            <button
                                type="button"
                                className="profile-settings-item"
                                onClick={() => openSettings("password")}
                            >
                                <div className="profile-settings-icon">
                                    <MaterialIcon name="lock" />
                                </div>
                                <div className="profile-settings-text">
                                    <strong>Security & password</strong>
                                    <span>Change account password and credentials</span>
                                </div>
                                <div className="profile-settings-chevron">
                                    <MaterialIcon name="chevron_right" />
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Section 2: Payment */}
                    <div className="profile-settings-group">
                        <h2 className="profile-settings-group-title">Payment</h2>
                        <div className="profile-settings-card">
                            <button
                                type="button"
                                className="profile-settings-item"
                                onClick={() => openSettings("payment")}
                            >
                                <div className="profile-settings-icon">
                                    <MaterialIcon name="credit_card" />
                                </div>
                                <div className="profile-settings-text">
                                    <strong>Payment methods and billing</strong>
                                    <span>{getPaymentSummary()}</span>
                                </div>
                                <div className="profile-settings-chevron">
                                    <MaterialIcon name="chevron_right" />
                                </div>
                            </button>

                            <Link to="/my-bookings" className="profile-settings-item">
                                <div className="profile-settings-icon">
                                    <MaterialIcon name="receipt_long" />
                                </div>
                                <div className="profile-settings-text">
                                    <strong>Payment history</strong>
                                    <span>View past receipts, booking invoices, and charges</span>
                                </div>
                                <div className="profile-settings-chevron">
                                    <MaterialIcon name="chevron_right" />
                                </div>
                            </Link>
                        </div>
                    </div>

                    {/* Section 3: Journeys & Saved */}
                    <div className="profile-settings-group">
                        <h2 className="profile-settings-group-title">Journeys & Saved</h2>
                        <div className="profile-settings-card">
                            <Link to="/my-bookings" className="profile-settings-item">
                                <div className="profile-settings-icon">
                                    <MaterialIcon name="luggage" />
                                </div>
                                <div className="profile-settings-text">
                                    <strong>My reservations</strong>
                                    <span>Check active, upcoming, and completed trips</span>
                                </div>
                                <div className="profile-settings-chevron">
                                    <MaterialIcon name="chevron_right" />
                                </div>
                            </Link>

                            <Link to="/wishlist" className="profile-settings-item">
                                <div className="profile-settings-icon">
                                    <MaterialIcon name="favorite_border" />
                                </div>
                                <div className="profile-settings-text">
                                    <strong>Saved wishlists</strong>
                                    <span>Destinations and experiences you bookmarked</span>
                                </div>
                                <div className="profile-settings-chevron">
                                    <MaterialIcon name="chevron_right" />
                                </div>
                            </Link>
                        </div>
                    </div>

                    {/* Section 4 (Admin only): Administration */}
                    {userInfo?.role === "admin" && (
                        <div className="profile-settings-group">
                            <h2 className="profile-settings-group-title">Administration</h2>
                            <div className="profile-settings-card">
                                <Link to="/admin" className="profile-settings-item">
                                    <div className="profile-settings-icon">
                                        <MaterialIcon name="admin_panel_settings" />
                                    </div>
                                    <div className="profile-settings-text">
                                        <strong>Admin Management Dashboard</strong>
                                        <span>Manage tours, hotels, bookings, and system users</span>
                                    </div>
                                    <div className="profile-settings-chevron">
                                        <MaterialIcon name="chevron_right" />
                                    </div>
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* 1. Edit Profile Modal (Separate, Small, No Tabs) */}
            <FormModal
                isOpen={activeModal === "edit"}
                onClose={closeModal}
                eyebrow="Account Settings"
                title="Edit Profile"
                description="Update your personal details and how others see you on TravelGo."
                size="small"
            >
                <div className="profile-settings-modal-content">
                    <form className="profile-compact-form" onSubmit={handleSubmit}>
                        {profileFeedback.text && (
                            <div className={`profile-compact-feedback feedback-${profileFeedback.type}`} role="status">
                                <MaterialIcon name={profileFeedback.type === "success" ? "check_circle" : "error"} />
                                <span>{profileFeedback.text}</span>
                            </div>
                        )}

                        <div className="profile-compact-inputs">
                            <label className="profile-compact-field">
                                <span>Full Name</span>
                                <div className="profile-compact-input-box">
                                    <MaterialIcon name="person_outline" />
                                    <input
                                        type="text"
                                        value={form.name}
                                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                                        placeholder="Enter your full name"
                                        required
                                    />
                                </div>
                                <small>Displayed on your traveler profile and bookings.</small>
                            </label>

                            <label className="profile-compact-field">
                                <span>Email Address</span>
                                <div className="profile-compact-input-box">
                                    <MaterialIcon name="mail_outline" />
                                    <input
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                                        placeholder="name@example.com"
                                        required
                                    />
                                </div>
                                <small>Used for trip receipts, notifications, and security alerts.</small>
                            </label>
                        </div>

                        <div className="profile-compact-actions-center">
                            <button className="btn profile-modal-submit-btn" type="submit" disabled={saving}>
                                {saving ? "Saving changes…" : "Save changes"}
                            </button>
                        </div>
                    </form>
                </div>
            </FormModal>

            {/* 2. Change Password Modal (Separate, Small, No Tabs) */}
            <FormModal
                isOpen={activeModal === "password"}
                onClose={closeModal}
                eyebrow="Security Settings"
                title="Change Password"
                description="Ensure your account is using a long, random password to stay secure."
                size="small"
            >
                <div className="profile-settings-modal-content">
                    <form className="profile-compact-form" onSubmit={handlePasswordSubmit}>
                        {passwordFeedback.text && (
                            <div className={`profile-compact-feedback feedback-${passwordFeedback.type}`} role="status">
                                <MaterialIcon name={passwordFeedback.type === "success" ? "check_circle" : "error"} />
                                <span>{passwordFeedback.text}</span>
                            </div>
                        )}

                        <div className="profile-compact-inputs">
                            <label className="profile-compact-field">
                                <span>Current Password</span>
                                <div className="profile-compact-input-box">
                                    <MaterialIcon name="lock_outline" />
                                    <input
                                        type="password"
                                        autoComplete="current-password"
                                        value={passwordForm.currentPassword}
                                        onChange={(e) => setPasswordForm((current) => ({ ...current, currentPassword: e.target.value }))}
                                        placeholder="Enter current password"
                                        required
                                    />
                                </div>
                            </label>

                            <label className="profile-compact-field">
                                <span>New Password</span>
                                <div className="profile-compact-input-box">
                                    <MaterialIcon name="vpn_key" />
                                    <input
                                        type="password"
                                        autoComplete="new-password"
                                        value={passwordForm.newPassword}
                                        onChange={(e) => setPasswordForm((current) => ({ ...current, newPassword: e.target.value }))}
                                        placeholder="At least 8 characters"
                                        minLength="8"
                                        required
                                    />
                                </div>
                                <small>Must be at least 8 characters long.</small>
                            </label>

                            <label className="profile-compact-field">
                                <span>Confirm New Password</span>
                                <div className="profile-compact-input-box">
                                    <MaterialIcon name="check" />
                                    <input
                                        type="password"
                                        autoComplete="new-password"
                                        value={passwordForm.confirmPassword}
                                        onChange={(e) => setPasswordForm((current) => ({ ...current, confirmPassword: e.target.value }))}
                                        placeholder="Repeat new password"
                                        minLength="8"
                                        required
                                    />
                                </div>
                            </label>
                        </div>

                        <div className="profile-compact-actions-center">
                            <button className="btn profile-modal-submit-btn" type="submit" disabled={changingPassword}>
                                {changingPassword ? "Updating password…" : "Update password"}
                            </button>
                        </div>
                    </form>
                </div>
            </FormModal>

            {/* 3. Payment Methods Modal (Separate, Small, No Tabs) */}
            <FormModal
                isOpen={activeModal === "payment"}
                onClose={closeModal}
                eyebrow="Billing & Payment"
                title="Payment methods"
                description="Choose and configure your preferred payment method for effortless bookings."
                size="small"
            >
                <div className="profile-settings-modal-content">
                    <form className="profile-compact-form" onSubmit={handlePaymentSubmit}>
                        {paymentFeedback.text && (
                            <div className={`profile-compact-feedback feedback-${paymentFeedback.type}`} role="status">
                                <MaterialIcon name={paymentFeedback.type === "success" ? "check_circle" : "error"} />
                                <span>{paymentFeedback.text}</span>
                            </div>
                        )}

                        {/* 3 Payment Options */}
                        <div className="payment-methods-options" role="radiogroup" aria-label="Select Payment Method">
                            {/* Option 1: Credit or Debit Card */}
                            <button
                                type="button"
                                className={`payment-method-tile ${paymentType === "card" ? "is-active" : ""}`}
                                onClick={() => setPaymentType("card")}
                                role="radio"
                                aria-checked={paymentType === "card"}
                            >
                                <div className="payment-tile-icon">
                                    <MaterialIcon name="credit_card" />
                                </div>
                                <div className="payment-tile-content">
                                    <strong>Credit or Debit Card</strong>
                                    <span>Visa, Mastercard, Amex</span>
                                </div>
                                <div className="payment-tile-check">
                                    {paymentType === "card" && <MaterialIcon name="check" />}
                                </div>
                            </button>

                            {/* Option 2: PayPal */}
                            <button
                                type="button"
                                className={`payment-method-tile ${paymentType === "paypal" ? "is-active" : ""}`}
                                onClick={() => setPaymentType("paypal")}
                                role="radio"
                                aria-checked={paymentType === "paypal"}
                            >
                                <div className="payment-tile-icon">
                                    <MaterialIcon name="account_balance_wallet" />
                                </div>
                                <div className="payment-tile-content">
                                    <strong>PayPal</strong>
                                    <span>Fast and secure digital wallet</span>
                                </div>
                                <div className="payment-tile-check">
                                    {paymentType === "paypal" && <MaterialIcon name="check" />}
                                </div>
                            </button>

                            {/* Option 3: Pay at Property / Arrival */}
                            <button
                                type="button"
                                className={`payment-method-tile ${paymentType === "property" ? "is-active" : ""}`}
                                onClick={() => setPaymentType("property")}
                                role="radio"
                                aria-checked={paymentType === "property"}
                            >
                                <div className="payment-tile-icon">
                                    <MaterialIcon name="storefront" />
                                </div>
                                <div className="payment-tile-content">
                                    <strong>Pay at Property / Arrival</strong>
                                    <span>Settle payment directly during check-in</span>
                                </div>
                                <div className="payment-tile-check">
                                    {paymentType === "property" && <MaterialIcon name="check" />}
                                </div>
                            </button>
                        </div>

                        {/* Configurable Inputs for Selected Payment Method */}
                        {paymentType === "card" && (
                            <div className="payment-card-fields">
                                <div className="payment-field-group">
                                    <label className="payment-field-label" htmlFor="cardholder-name-input">
                                        Cardholder Name
                                    </label>
                                    <input
                                        id="cardholder-name-input"
                                        type="text"
                                        className="payment-field-input"
                                        value={cardName}
                                        onChange={(e) => setCardName(e.target.value)}
                                        placeholder={`e.g. ${form.name || "Ashan Perera"}`}
                                        required
                                    />
                                </div>

                                <div className="payment-field-group">
                                    <label className="payment-field-label" htmlFor="card-number-input">
                                        Card Number
                                    </label>
                                    <input
                                        id="card-number-input"
                                        type="text"
                                        className="payment-field-input"
                                        value={cardNumber}
                                        onChange={handleCardNumberChange}
                                        placeholder="•••• •••• •••• 4242"
                                        maxLength={19}
                                        required
                                    />
                                </div>

                                <div className="payment-field-group">
                                    <label className="payment-field-label" htmlFor="expiry-date-input">
                                        Expiry Date
                                    </label>
                                    <input
                                        id="expiry-date-input"
                                        type="text"
                                        className="payment-field-input"
                                        value={cardExpiry}
                                        onChange={handleExpiryChange}
                                        placeholder="MM/YY"
                                        maxLength={5}
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        {paymentType === "paypal" && (
                            <div className="payment-card-fields">
                                <div className="payment-field-group">
                                    <label className="payment-field-label" htmlFor="paypal-email-input">
                                        PayPal Account Email
                                    </label>
                                    <input
                                        id="paypal-email-input"
                                        type="email"
                                        className="payment-field-input"
                                        value={paypalEmail}
                                        onChange={(e) => setPaypalEmail(e.target.value)}
                                        placeholder={`e.g. ${form.email || "ashan@example.com"}`}
                                        required
                                    />
                                </div>
                            </div>
                        )}

                        {paymentType === "property" && (
                            <div className="payment-property-notice">
                                <MaterialIcon name="info" />
                                <p>
                                    No upfront card charge required. You will settle your payment at the counter or front desk upon arrival.
                                </p>
                            </div>
                        )}

                        <div className="payment-submit-container">
                            <button className="btn payment-submit-btn" type="submit" disabled={savingPayment}>
                                {savingPayment ? "Saving Payment Method…" : "Save Payment Method"}
                            </button>
                        </div>
                    </form>
                </div>
            </FormModal>
        </section>
    );
};

export default Profile;
