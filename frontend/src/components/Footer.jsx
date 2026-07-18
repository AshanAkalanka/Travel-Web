import { Link } from "react-router-dom";
import BrandLogo from "./BrandLogo";
import MaterialIcon from "./MaterialIcon";

const Footer = () => {
    return (
        <footer className="site-footer">
            <div className="footer-glow footer-glow-one" />
            <div className="footer-glow footer-glow-two" />
            <div className="container footer-main-grid">
                <div className="footer-brand-column">
                    <Link to="/" className="footer-logo-block">
                        <BrandLogo className="footer-logo-mark" />
                        <span className="footer-logo-copy">
                            <strong>TravelGo</strong>
                            <span>Journeys made memorable.</span>
                        </span>
                    </Link>
                    <p>
                        Discover inspiring destinations and thoughtfully planned tours,
                        all from one simple place.
                    </p>
                    <div className="footer-social-links">
                        <a href="#" aria-label="TravelGo on Instagram">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <rect x="3" y="3" width="18" height="18" rx="5" />
                                <circle cx="12" cy="12" r="4" />
                                <circle className="social-icon-dot" cx="17.4" cy="6.7" r="1" />
                            </svg>
                        </a>
                        <a href="#" aria-label="TravelGo on Facebook">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M14 8h3V4.2c-.7-.1-1.9-.2-3.3-.2C10.9 4 9 5.7 9 8.9V12H6v4h3v8h4v-8h3.3l.7-4H13V9.3c0-.9.3-1.3 1-1.3Z" />
                            </svg>
                        </a>
                        <a href="#" aria-label="TravelGo on YouTube">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M21.6 7.1a3 3 0 0 0-2.1-2.2C17.6 4.4 12 4.4 12 4.4s-5.6 0-7.5.5a3 3 0 0 0-2.1 2.2A31 31 0 0 0 2 12a31 31 0 0 0 .4 4.9 3 3 0 0 0 2.1 2.2c1.9.5 7.5.5 7.5.5s5.6 0 7.5-.5a3 3 0 0 0 2.1-2.2A31 31 0 0 0 22 12a31 31 0 0 0-.4-4.9ZM10 15.5v-7l6 3.5-6 3.5Z" />
                            </svg>
                        </a>
                    </div>
                </div>

                <div className="footer-link-column">
                    <h3>Explore</h3>
                    <Link to="/locations">Destinations</Link>
                    <Link to="/tours">Curated tours</Link>
                    <Link to="/hotels">Hotels and stays</Link>
                    <Link to="/wishlist">Saved trips</Link>
                    <Link to="/about">About TravelGo</Link>
                </div>

                <div className="footer-link-column">
                    <h3>Support</h3>
                    <Link to="/contact">Contact us</Link>
                    <Link to="/faq">Help & FAQ</Link>
                    <Link to="/my-bookings">My bookings</Link>
                    <Link to="/profile">My account</Link>
                </div>

                <div className="footer-journey-card">
                    <span>Start your next chapter</span>
                    <h3>Where will you go next?</h3>
                    <p>Browse island escapes selected for every kind of traveler.</p>
                    <Link to="/tours" className="footer-journey-button">
                        Explore tours <MaterialIcon name="arrow_forward" />
                    </Link>
                </div>
            </div>

            <div className="container footer-bottom-row">
                <div className="footer-copyright">
                    &copy; 2026 TravelGo. Made for memorable journeys.
                </div>
            </div>
        </footer>
    );
};

export default Footer;
