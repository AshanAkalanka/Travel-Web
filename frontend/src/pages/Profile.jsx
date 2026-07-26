import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import fileToDataUrl from "../utils/fileToDataUrl";
import MaterialIcon from "../components/MaterialIcon";
import FormModal from "../components/FormModal";

const Profile = () => {
    const [form, setForm] = useState({ name: "", email: "", profileImage: "" });
    const [saving, setSaving] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });
    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordFeedback, setPasswordFeedback] = useState({ type: "", text: "" });
    const [profileFormOpen, setProfileFormOpen] = useState(false);
    const [passwordFormOpen, setPasswordFormOpen] = useState(false);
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
            alert(error.response?.data?.message || "Unable to load profile");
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

    const handleImageChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const profileImage = await fileToDataUrl(file);
        setForm((current) => ({ ...current, profileImage }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const { data } = await api.put("/users/profile", form);
            setUserInfo((current) => ({
                ...current,
                ...data
            }));
            setProfileFormOpen(false);
            alert("Profile updated");
        } catch (error) {
            alert(error.response?.data?.message || "Unable to update profile");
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
            setPasswordFormOpen(false);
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
        <section className="section page-shell section-light account-profile-page">
            <div className="container">
                <div className="account-profile-header">
                    <div className="account-header-pattern" />
                    <div className="account-profile-intro">
                        <div className="account-avatar">
                            {form.profileImage ? (
                                <img src={form.profileImage} alt={form.name || "Profile"} />
                            ) : (
                                <span>{initials}</span>
                            )}
                        </div>
                        <div className="account-profile-title">
                            <span className="account-active-badge"><i /> Active traveler</span>
                            <h2>{form.name || "Your profile"}</h2>
                            <p>{form.email || "Complete your account details"}</p>
                        </div>
                        <label className="account-photo-button">
                            <MaterialIcon name="photo_camera" />
                            <span>Change photo</span>
                            <input type="file" accept="image/*" onChange={handleImageChange} hidden />
                        </label>
                    </div>
                </div>

                <div className="account-profile-layout">
                    <aside className="account-sidebar">
                        <div className="account-sidebar-heading">
                            <span className="account-sidebar-icon">
                                <MaterialIcon name="person" />
                            </span>
                            <div>
                                <h3>Account overview</h3>
                                <p>Your TravelGo identity</p>
                            </div>
                        </div>
                        <div className="account-sidebar-list">
                            <div>
                                <span>Email address</span>
                                <strong>{form.email || "Not provided"}</strong>
                            </div>
                            <div>
                                <span>Account type</span>
                                <strong>{userInfo?.role === "admin" ? "Administrator" : "Traveler"}</strong>
                            </div>
                            <div>
                                <span>Profile photo</span>
                                <strong>{form.profileImage ? "Custom photo" : "Initials avatar"}</strong>
                            </div>
                        </div>
                        <div className="account-sidebar-note">
                            <span>
                                <MaterialIcon name="check" />
                            </span>
                            <p><strong>Your account is ready</strong>These details appear on your bookings and profile.</p>
                        </div>
                    </aside>

                    <div className="account-settings-column">
                    <div className="account-popup-actions">
                        <button className="account-popup-action" type="button" onClick={() => setProfileFormOpen(true)}>
                            <span><MaterialIcon name="person" /></span>
                            <div><strong>Edit profile</strong><small>Update your name and email address.</small></div>
                            <MaterialIcon name="arrow_forward" />
                        </button>
                        <button className="account-popup-action" type="button" onClick={() => setPasswordFormOpen(true)}>
                            <span><MaterialIcon name="lock" /></span>
                            <div><strong>Change password</strong><small>Keep your TravelGo account secure.</small></div>
                            <MaterialIcon name="arrow_forward" />
                        </button>
                    </div>

                    <FormModal
                        isOpen={profileFormOpen}
                        onClose={() => setProfileFormOpen(false)}
                        eyebrow="Personal information"
                        title="Edit your profile"
                        description="Keep your information current for smoother bookings."
                    >
                    <form className="account-editor-card" onSubmit={handleSubmit}>
                        <div className="account-editor-heading">
                            <div>
                                <span>Personal information</span>
                                <h3>Edit your profile</h3>
                            </div>
                            <p>Keep your information current for smoother bookings.</p>
                        </div>

                        <div className="account-form-grid">
                            <label className="account-field">
                                <span>Full name</span>
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="Enter your full name"
                                />
                                <small>Shown on your traveler profile.</small>
                            </label>
                            <label className="account-field">
                                <span>Email address</span>
                                <input
                                    type="email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    placeholder="name@example.com"
                                />
                                <small>Used for booking information.</small>
                            </label>
                        </div>

                        <div className="account-form-actions">
                            <span>Changes are applied across your TravelGo account.</span>
                            <button className="account-save-button" type="submit" disabled={saving}>
                                {saving ? "Saving changes…" : "Save changes"}
                            </button>
                        </div>
                    </form>

                    </FormModal>

                    <FormModal
                        isOpen={passwordFormOpen}
                        onClose={() => setPasswordFormOpen(false)}
                        eyebrow="Account security"
                        title="Change password"
                        description="Choose a unique password you do not use elsewhere."
                    >
                    <form className="account-editor-card account-password-card" onSubmit={handlePasswordSubmit}>
                        <div className="account-editor-heading account-password-heading">
                            <div className="account-heading-with-icon">
                                <span className="account-heading-icon">
                                    <MaterialIcon name="lock" />
                                </span>
                                <div>
                                    <span>Account security</span>
                                    <h3>Change password</h3>
                                </div>
                            </div>
                            <p>Choose a unique password you do not use elsewhere.</p>
                        </div>

                        <div className="account-password-grid">
                            <label className="account-field">
                                <span>Current password</span>
                                <input
                                    type="password"
                                    autoComplete="current-password"
                                    value={passwordForm.currentPassword}
                                    onChange={(e) => setPasswordForm((current) => ({ ...current, currentPassword: e.target.value }))}
                                    placeholder="Enter current password"
                                    required
                                />
                            </label>
                            <label className="account-field">
                                <span>New password</span>
                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    value={passwordForm.newPassword}
                                    onChange={(e) => setPasswordForm((current) => ({ ...current, newPassword: e.target.value }))}
                                    placeholder="At least 8 characters"
                                    minLength="8"
                                    required
                                />
                            </label>
                            <label className="account-field">
                                <span>Confirm new password</span>
                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) => setPasswordForm((current) => ({ ...current, confirmPassword: e.target.value }))}
                                    placeholder="Repeat new password"
                                    minLength="8"
                                    required
                                />
                            </label>
                        </div>

                        {passwordFeedback.text && (
                            <div className={`account-password-feedback password-feedback-${passwordFeedback.type}`} role="status">
                                {passwordFeedback.text}
                            </div>
                        )}

                        <div className="account-form-actions">
                            <span>For security, you must enter your current password.</span>
                            <button className="account-save-button" type="submit" disabled={changingPassword}>
                                {changingPassword ? "Updating password…" : "Update password"}
                            </button>
                        </div>
                    </form>
                    </FormModal>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Profile;
