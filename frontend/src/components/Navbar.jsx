import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import useAuth from "../context/useAuth";
import useCurrency from "../context/useCurrency";
import BrandLogo from "./BrandLogo";
import MaterialIcon from "./MaterialIcon";
import Dropdown from "./Dropdown";

const Navbar = () => {
    const { pathname } = useLocation();
    const { userInfo, logout } = useAuth();
    const { currency, setCurrency, currencies } = useCurrency();
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const scrolledRef = useRef(false);

    useEffect(() => {
        let animationFrame = 0;

        const updateNavbar = () => {
            if (animationFrame) return;

            animationFrame = window.requestAnimationFrame(() => {
                const nextScrolled = window.scrollY > 48;
                if (nextScrolled !== scrolledRef.current) {
                    scrolledRef.current = nextScrolled;
                    setScrolled(nextScrolled);
                }
                animationFrame = 0;
            });
        };

        updateNavbar();
        window.addEventListener("scroll", updateNavbar, { passive: true });
        return () => {
            window.removeEventListener("scroll", updateNavbar);
            if (animationFrame) window.cancelAnimationFrame(animationFrame);
        };
    }, []);

    const closeMenu = () => setMenuOpen(false);
    const navClass = ({ isActive }) => `site-nav-link${isActive ? " site-nav-link-active" : ""}`;

    const handleLogout = () => {
        closeMenu();
        logout();
    };

    return (
        <nav className={`navbar site-navbar site-navbar-teardrop${pathname === "/" ? " site-navbar-home" : ""}${scrolled ? " site-navbar-scrolled" : ""}`} aria-label="Main navigation">
            <div className="site-nav-shell">
                <div className="site-nav-left">
                    <Link to="/" className="site-nav-brand" onClick={closeMenu} aria-label="TravelGo home">
                        <BrandLogo className="site-nav-logo-mark" />
                    </Link>

                    <div id="site-navigation-menu" className={`site-nav-menu${menuOpen ? " is-open" : ""}`}>
                        <div className="site-nav-primary">
                            <NavLink className={navClass} to="/" onClick={closeMenu}>Home</NavLink>
                            <NavLink className={navClass} to="/locations" onClick={closeMenu}>Locations</NavLink>
                            <NavLink className={navClass} to="/tours" onClick={closeMenu}>Tours</NavLink>
                            <NavLink className={navClass} to="/hotels" onClick={closeMenu}>Hotels</NavLink>
                            <NavLink className={navClass} to="/about" onClick={closeMenu}>About</NavLink>
                        </div>

                        <div className="site-nav-actions site-nav-actions-mobile">
                            {userInfo ? (
                                <>
                                    {userInfo.role !== "admin" && (
                                        <NavLink className="site-nav-icon-link" to="/wishlist" onClick={closeMenu} aria-label="Wishlist">
                                            <MaterialIcon name="favorite" filled />
                                            <span>Wishlist</span>
                                        </NavLink>
                                    )}
                                    {userInfo.role !== "admin" && (
                                        <NavLink className="site-nav-icon-link" to="/my-bookings" onClick={closeMenu} aria-label="My bookings">
                                            <MaterialIcon name="calendar_month" />
                                            <span>Bookings</span>
                                        </NavLink>
                                    )}
                                    {userInfo.role === "admin" && (
                                        <NavLink className="site-nav-icon-link" to="/admin" onClick={closeMenu}>
                                            <MaterialIcon name="dashboard" />
                                            <span>Admin</span>
                                        </NavLink>
                                    )}
                                    <NavLink
                                        className="site-nav-profile"
                                        to="/profile"
                                        onClick={closeMenu}
                                        aria-label="My account"
                                        title={userInfo.name || "My account"}
                                    >
                                        {userInfo.profileImage ? (
                                            <img src={userInfo.profileImage} alt={userInfo.name || "User profile"} className="site-nav-avatar" />
                                        ) : (
                                            <span className="site-nav-avatar site-nav-avatar-fallback" aria-hidden="true">
                                                {userInfo.name?.charAt(0)?.toUpperCase() || "U"}
                                            </span>
                                        )}
                                    </NavLink>
                                    <button className="site-nav-logout" type="button" onClick={handleLogout}>
                                        <MaterialIcon name="logout" />
                                        <span>Sign out</span>
                                    </button>
                                </>
                            ) : (
                                <>
                                    <NavLink className="site-nav-login" to="/login" onClick={closeMenu}>Log in</NavLink>
                                    <NavLink className="site-nav-signup" to="/register" onClick={closeMenu}>
                                        Create account
                                        <MaterialIcon name="arrow_forward" />
                                    </NavLink>
                                </>
                            )}
                        </div>
                    </div>
                </div>

                <Link to="/" className="site-nav-center-wordmark" onClick={closeMenu}>
                    TravelGo
                </Link>

                <div className="site-nav-right">
                    <div className="site-currency-dropdown-wrap">
                        <Dropdown
                            value={currency}
                            onChange={(event) => setCurrency(event.target.value)}
                            name="currency"
                            ariaLabel="Display currency"
                            options={Object.keys(currencies).map((currencyCode) => ({
                                value: currencyCode,
                                label: currencyCode
                            }))}
                        />
                    </div>

                    <div className="site-nav-actions site-nav-actions-desktop">
                        {userInfo ? (
                            <>
                                {userInfo.role !== "admin" && (
                                    <NavLink className="site-nav-icon-link" to="/wishlist" onClick={closeMenu} aria-label="Wishlist">
                                        <MaterialIcon name="favorite" filled />
                                        <span>Wishlist</span>
                                    </NavLink>
                                )}
                                {userInfo.role !== "admin" && (
                                    <NavLink className="site-nav-icon-link" to="/my-bookings" onClick={closeMenu} aria-label="My bookings">
                                        <MaterialIcon name="calendar_month" />
                                        <span>Bookings</span>
                                    </NavLink>
                                )}
                                {userInfo.role === "admin" && (
                                    <NavLink className="site-nav-icon-link" to="/admin" onClick={closeMenu}>
                                        <MaterialIcon name="dashboard" />
                                        <span>Admin</span>
                                    </NavLink>
                                )}
                                <NavLink
                                    className="site-nav-profile"
                                    to="/profile"
                                    onClick={closeMenu}
                                    aria-label="My account"
                                    title={userInfo.name || "My account"}
                                >
                                    {userInfo.profileImage ? (
                                        <img src={userInfo.profileImage} alt={userInfo.name || "User profile"} className="site-nav-avatar" />
                                    ) : (
                                        <span className="site-nav-avatar site-nav-avatar-fallback" aria-hidden="true">
                                            {userInfo.name?.charAt(0)?.toUpperCase() || "U"}
                                        </span>
                                    )}
                                </NavLink>
                                <button className="site-nav-logout" type="button" onClick={handleLogout}>
                                    <MaterialIcon name="logout" />
                                    <span>Sign out</span>
                                </button>
                            </>
                        ) : (
                            <>
                                <NavLink className="site-nav-login" to="/login" onClick={closeMenu}>Log in</NavLink>
                                <NavLink className="site-nav-signup" to="/register" onClick={closeMenu}>
                                    Create account
                                    <MaterialIcon name="arrow_forward" />
                                </NavLink>
                            </>
                        )}
                    </div>

                    <button
                        className={`menu-toggle site-menu-toggle${menuOpen ? " is-open" : ""}`}
                        type="button"
                        onClick={() => setMenuOpen((current) => !current)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        aria-expanded={menuOpen}
                        aria-controls="site-navigation-menu"
                    >
                        <span className="site-menu-bars">
                            <span />
                            <span />
                            <span />
                        </span>
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
