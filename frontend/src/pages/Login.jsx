import { useState } from "react";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import MaterialIcon from "../components/MaterialIcon";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
    const [form, setForm] = useState({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const { setUserInfo } = useAuth();
    const navigate = useNavigate();

    const handleChange = (field) => (event) => {
        setForm((current) => ({ ...current, [field]: event.target.value }));
        if (errorMessage) setErrorMessage("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setErrorMessage("");

        try {
            const { data } = await api.post("/auth/login", form);
            setUserInfo(data);
            navigate("/");
        } catch (error) {
            setErrorMessage(error.response?.data?.message || "We couldn't sign you in. Please check your details.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <section
            className="auth-experience auth-experience-login"
            style={{ "--auth-background": "url('https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=2200&q=88')" }}
        >
            <div className="auth-experience-overlay" />
            <div className="auth-experience-layout">
                <div className="auth-story">
                    <span className="auth-story-kicker">
                        <MaterialIcon name="auto_awesome" />
                        Your journeys, one place
                    </span>
                    <h1>Welcome back to your next adventure.</h1>
                    <p>Sign in to manage bookings, revisit saved tours, and keep every travel detail close at hand.</p>
                    <div className="auth-story-proof">
                        <span className="auth-proof-avatars"><i>A</i><i>M</i><i>J</i></span>
                        <span><strong>10,000+ travellers</strong><small>planning better trips with TravelGo</small></span>
                    </div>
                </div>

                <div className="auth-card-wrap">
                    <form className="auth-experience-card" onSubmit={handleSubmit}>
                        <div className="auth-card-heading">
                            <span>Member access</span>
                            <h2>Sign in to TravelGo</h2>
                            <p>Enter your details to continue to your account.</p>
                        </div>

                        {errorMessage && <p className="auth-message auth-message-error" role="alert">{errorMessage}</p>}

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
                                <input type={showPassword ? "text" : "password"} placeholder="Enter your password" autoComplete="current-password" value={form.password} onChange={handleChange("password")} required />
                                <button className="auth-password-toggle" type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Hide password" : "Show password"}>
                                    <MaterialIcon name={showPassword ? "visibility_off" : "visibility"} />
                                </button>
                            </span>
                        </label>

                        <button className="auth-submit" type="submit" disabled={submitting}>
                            {submitting ? "Signing in..." : "Sign in"}
                            {!submitting && <MaterialIcon name="arrow_forward" />}
                        </button>

                        <div className="auth-security-note">
                            <MaterialIcon name="verified_user" />
                            Secure, encrypted account access
                        </div>

                        <p className="auth-switch">New to TravelGo? <Link to="/register">Create an account</Link></p>
                    </form>
                </div>
            </div>
        </section>
    );
};

export default Login;
