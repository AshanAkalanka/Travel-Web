import { useState } from "react";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import MaterialIcon from "../components/MaterialIcon";
import { Link, useNavigate } from "react-router-dom";

const Register = () => {
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const { setUserInfo } = useAuth();
    const navigate = useNavigate();

    const handleChange = (field) => (e) => {
        setForm({ ...form, [field]: e.target.value });
        if (errorMessage) {
            setErrorMessage("");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
            setErrorMessage("Please fill in all fields.");
            return;
        }

        if (form.password.length < 6) {
            setErrorMessage("Password must be at least 6 characters long.");
            return;
        }

        setSubmitting(true);
        setErrorMessage("");

        try {
            const payload = {
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password
            };
            const { data } = await api.post("/auth/register", payload);
            setUserInfo(data);
            navigate("/");
        } catch (error) {
            const apiErrors = error.response?.data?.errors;
            const message = error.response?.data?.message || apiErrors?.[0]?.msg || "Registration failed";
            setErrorMessage(message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section
            className="auth-experience auth-experience-register"
            style={{ "--auth-background": "url('https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=2200&q=88')" }}
        >
            <div className="auth-experience-overlay" />
            <div className="auth-experience-layout">
                <div className="auth-story">
                    <span className="auth-story-kicker">
                        <MaterialIcon name="verified_user" />
                        Start travelling smarter
                    </span>
                    <h1>One account. A world of possibilities.</h1>
                    <p>Save inspiring places, reserve memorable tours, and manage your travel plans without the usual complexity.</p>
                    <ul className="auth-story-list">
                        <li><span>01</span>Save tours and destinations you love</li>
                        <li><span>02</span>Keep every booking in one dashboard</li>
                        <li><span>03</span>Update your profile and security anytime</li>
                    </ul>
                </div>

                <div className="auth-card-wrap">
                    <form className="auth-experience-card" onSubmit={handleSubmit}>
                        <div className="auth-card-heading">
                            <span>Join TravelGo</span>
                            <h2>Create your account</h2>
                            <p>It only takes a minute to start planning.</p>
                        </div>

                        {errorMessage && <p className="auth-message auth-message-error" role="alert">{errorMessage}</p>}

                        <label className="auth-field">
                            <span>Full name</span>
                            <span className="auth-input-shell">
                                <MaterialIcon name="person" />
                                <input type="text" placeholder="Your full name" autoComplete="name" value={form.name} onChange={handleChange("name")} required />
                            </span>
                        </label>

                        <label className="auth-field">
                            <span>Email address</span>
                            <span className="auth-input-shell">
                                <MaterialIcon name="mail" />
                                <input type="email" placeholder="you@example.com" autoComplete="email" value={form.email} onChange={handleChange("email")} required />
                            </span>
                        </label>

                        <label className="auth-field">
                            <span>Password</span>
                            <span className="auth-input-shell">
                                <MaterialIcon name="lock" />
                                <input type={showPassword ? "text" : "password"} placeholder="At least 6 characters" autoComplete="new-password" value={form.password} onChange={handleChange("password")} minLength="6" required />
                                <button className="auth-password-toggle" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"}>
                                    <MaterialIcon name={showPassword ? "visibility_off" : "visibility"} />
                                </button>
                            </span>
                        </label>

                        <button className="auth-submit" type="submit" disabled={submitting}>
                            {submitting ? "Creating account..." : "Create account"}
                            {!submitting && <MaterialIcon name="arrow_forward" />}
                        </button>

                        <p className="auth-terms">By creating an account, you agree to use TravelGo responsibly.</p>
                        <p className="auth-switch">Already a member? <Link to="/login">Sign in</Link></p>
                    </form>
                </div>
            </div>
        </section>
    );
};

export default Register;
