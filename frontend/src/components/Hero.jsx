import { Link } from "react-router-dom";
import image14 from "../assets/image14.jpg";

const Hero = () => {
    return (
        <section className="hero hero-editorial">
            <div className="hero-fullwidth-image">
                <img
                    src={image14}
                    alt="Scenic Sri Lankan landscape"
                />
            </div>
            <div className="hero-editorial-overlay">
                <div className="container hero-editorial-content">
                    <h1 className="hero-editorial-title">
                        Luxury coastal stays, cultural journeys, and curated island escapes.
                    </h1>
                    <p className="hero-editorial-copy">
                        Everything you need for the perfect travel experience, from inspiring destinations to curated tours.
                    </p>
                    <div className="hero-actions hero-editorial-actions">
                        <Link to="/locations" className="btn">Explore Locations</Link>
                        <Link to="/tours" className="btn btn-outline">View Tours</Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
