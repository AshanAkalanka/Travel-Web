import { Link } from "react-router-dom";

const Footer = () => {
    return (
        <footer className="site-footer">
            <div className="container footer-top-row">
                <div className="footer-col-logo">
                    <Link to="/" className="footer-logo-block">
                        <strong>TravelGo</strong>
                        <span>World Tours</span>
                    </Link>
                </div>
                <div className="footer-col-text">
                    <p>TravelGo brings destinations, tours, favorites, and booking management into one polished, seamless experience.</p>
                    <p>Start your island journey here.</p>
                </div>
                <div className="footer-col-links">
                    <Link to="/about">About Us</Link>
                    <Link to="/tours">Tours</Link>
                    <Link to="/locations">Locations</Link>
                    <Link to="/wishlist">Wishlist</Link>
                    <Link to="/contact">Contact Us</Link>
                </div>
                <div className="footer-col-social">
                    <a href="#" target="_blank" rel="noopener noreferrer">Facebook</a>
                    <a href="#" target="_blank" rel="noopener noreferrer">Instagram</a>
                </div>
                <div className="footer-col-cta">
                    <Link to="/tours" className="btn footer-btn">Book Now</Link>
                </div>
            </div>
            <div className="container footer-bottom-row">
                <div className="footer-legal-links">
                    <a href="#">Terms & Conditions</a>
                    <a href="#">Privacy Policy</a>
                    <a href="#">Refund Policy</a>
                    <a href="#">Accessibility statement</a>
                </div>
                <div className="footer-copyright">
                    &copy; 2026 by TravelGo. Your adventure awaits.
                </div>
            </div>
        </footer>
    );
};

export default Footer;
