import { useState } from "react";
import api from "../api/axios";
import useAuth from "../context/useAuth";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
    const [form, setForm] = useState({ email: "", password: "" });
    const { setUserInfo } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const { data } = await api.post("/auth/login", form);
            setUserInfo(data);
            navigate("/");
        } catch (error) {
            alert(error.response?.data?.message || "Login failed");
        }
    };

    return (
        <section className="section page-shell section-light auth-shell">
            <div className="container auth-layout">
                <div className="auth-intro-panel">
                    <span className="eyebrow page-eyebrow">Welcome back</span>
                    <h2>Access your travel dashboard</h2>
                    <p className="page-copy">
                        Review bookings, manage your account details, and continue planning your next escape.
                    </p>
                </div>
                <form className="auth-form auth-form-light" onSubmit={handleSubmit}>
                    <h3>Login</h3>
                    <input
                        type="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                    />
                    <input
                        type="password"
                        placeholder="Password"
                        value={form.password}
                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                    />
                    <button className="btn" type="submit">Login</button>
                    <p className="auth-link-row">Don't have an account? <Link to="/register">Register</Link></p>
                </form>
            </div>
        </section>
    );
};

export default Login;
