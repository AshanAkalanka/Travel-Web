import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import useAuth from "../context/useAuth";

const Navbar = () => {
    const { userInfo, logout } = useAuth();
    const [menuOpen, setMenuOpen] = useState(false);
    const location = useLocation();
    const isHome = location.pathname === "/";

    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname]);

    return (
        <nav className={`navbar ${isHome ? "navbar-home" : ""}`}>
            <div className="container nav-content">
                <div className="nav-brand-row">
                    <Link to="/" className="logo-block">
                        <strong>TravelGo</strong>
                    </Link>
                    <button
                        className="menu-toggle"
                        type="button"
                        onClick={() => setMenuOpen((current) => !current)}
                        aria-label="Toggle menu"
                    >
                        <span />
                        <span />
                        <span />
                    </button>
                </div>

                <div className={`nav-links ${menuOpen ? "nav-links-open" : ""}`}>
                    <Link className="nav-link" to="/">Home</Link>
                    <Link className="nav-link" to="/locations">Locations</Link>
                    <Link className="nav-link" to="/tours">Tours</Link>

                    {userInfo ? (
                        <>
                            {userInfo.role !== 'admin' && (
                                <Link className="nav-link" to="/wishlist">Wishlist</Link>
                            )}
                            {userInfo.role !== 'admin' && (
                                <Link className="nav-link" to="/my-bookings">My Bookings</Link>
                            )}
                            {userInfo.role === "admin" && (
                                <Link className="nav-link" to="/admin">Admin</Link>
                            )}
                            <Link className="nav-link nav-profile-chip" to="/profile">
                                {userInfo.profileImage ? (
                                    <img src={userInfo.profileImage} alt={userInfo.name} className="nav-avatar" />
                                ) : (
                                    <span className="nav-avatar nav-avatar-fallback">
                                        {userInfo.name?.charAt(0)?.toUpperCase() || "U"}
                                    </span>
                                )}
                                <span>{userInfo.name}</span>
                            </Link>
                            <button className="btn small" onClick={logout}>Logout</button>
                        </>
                    ) : (
                        <>
                            <Link className="nav-link" to="/login">Login</Link>
                            <Link to="/register" className="btn small">Sign Up</Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
