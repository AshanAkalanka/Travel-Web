import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import fileToDataUrl from "../utils/fileToDataUrl";

const Profile = () => {
    const [form, setForm] = useState({ name: "", email: "", profileImage: "" });
    const [saving, setSaving] = useState(false);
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
            alert("Profile updated");
        } catch (error) {
            alert(error.response?.data?.message || "Unable to update profile");
        } finally {
            setSaving(false);
        }
    };

    return (
        <section className="section page-shell section-light">
            <div className="container">
                <div className="profile-cover">
                    <div className="profile-cover-overlay">
                        <div className="profile-hero">
                            <div className="profile-avatar-stack">
                                <div className="profile-avatar-large">
                                    {form.profileImage ? (
                                        <img src={form.profileImage} alt={form.name || "Profile"} />
                                    ) : (
                                        <span>{initials}</span>
                                    )}
                                </div>
                                <label className="btn small profile-avatar-button">
                                    Change Photo
                                    <input type="file" accept="image/*" onChange={handleImageChange} hidden />
                                </label>
                            </div>
                            <div className="profile-hero-copy">
                                <span className="eyebrow page-eyebrow">Traveler profile</span>
                                <h2>{form.name || "Your profile"}</h2>
                                <p className="page-copy">
                                    Keep your account details polished, recognizable, and ready for future bookings.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="profile-facebook-layout">
                    <aside className="profile-side-card">
                        <h3>About you</h3>
                        <p className="muted-dark">Update how your identity appears across bookings and account screens.</p>
                        <div className="profile-side-meta">
                            <p><strong>Email</strong> {form.email || "Not set"}</p>
                            <p><strong>Status</strong> Active traveler</p>
                            <p><strong>Photo</strong> {form.profileImage ? "Uploaded" : "Using initials"}</p>
                        </div>
                    </aside>

                    <form className="auth-form auth-form-light profile-editor" onSubmit={handleSubmit}>
                        <h3>Edit profile</h3>
                        <label className="profile-field">
                            <span>Full name</span>
                            <input
                                type="text"
                                value={form.name}
                                onChange={(e) => setForm({ ...form, name: e.target.value })}
                            />
                        </label>
                        <label className="profile-field">
                            <span>Email address</span>
                            <input
                                type="email"
                                value={form.email}
                                onChange={(e) => setForm({ ...form, email: e.target.value })}
                            />
                        </label>
                        <label className="profile-field">
                            <span>Profile picture</span>
                            <input type="file" accept="image/*" onChange={handleImageChange} />
                        </label>
                        <button className="btn" type="submit" disabled={saving}>
                            {saving ? "Saving..." : "Update Profile"}
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
};

export default Profile;
