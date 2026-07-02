import { useState } from "react";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import { Link, useNavigate } from "react-router-dom";

const Register = () => {
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });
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
        <section className="section page-shell section-light auth-shell">
            <div className="container auth-layout">
                <div className="auth-intro-panel">
                    <span className="eyebrow page-eyebrow">Start your next trip</span>
                    <h2>Create your TravelGo account</h2>
                    <p className="page-copy">
                        Join to save your details, manage bookings, and move through every trip with a smoother experience.
                    </p>
                </div>
                <form className="auth-form auth-form-light" onSubmit={handleSubmit}>
                    <h3>Register</h3>
                    {errorMessage && <p className="form-error form-error-light">{errorMessage}</p>}
                    <input
                        type="text"
                        placeholder="Full name"
                        value={form.name}
                        onChange={handleChange("name")}
                    />
                    <input
                        type="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={handleChange("email")}
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={handleChange("password")}
                    />
                    <button className="btn" type="submit" disabled={submitting}>
                        {submitting ? "Creating account..." : "Create Account"}
                    </button>
                    <p className="auth-link-row">Already have an account? <Link to="/login">Login</Link></p>
                </form>
            </div>
        </section>
    );
};

export default Register;
