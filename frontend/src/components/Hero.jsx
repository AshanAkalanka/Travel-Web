import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Dropdown from "./Dropdown";
import image14 from "../assets/image14.jpg";

const Hero = () => {
    const navigate = useNavigate();
    const [search, setSearch] = useState("");
    const [startDate, setStartDate] = useState("");
    const [travelers, setTravelers] = useState("2");

    const handleSubmit = (event) => {
        event.preventDefault();
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (startDate) params.set("startDate", startDate);
        if (travelers) params.set("travelers", travelers);
        navigate(`/tours?${params.toString()}`);
    };

    return (
        <section className="travel-hero" style={{ "--hero-image": `url(${image14})` }}>
            <div className="travel-hero-shade" />
            <div className="travel-hero-content">
                <span className="travel-hero-kicker">Curated journeys across Sri Lanka</span>
                <h1>Explore the world with unforgettable journeys</h1>
                <p>Find beautiful destinations, thoughtfully planned tours, and memorable island stays.</p>

                <form className="travel-search-bar" onSubmit={handleSubmit}>
                    <label className="travel-search-field travel-search-destination">
                        <span>Where to?</span>
                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search destinations"
                        />
                    </label>
                    <label className="travel-search-field">
                        <span>Start date</span>
                        <input
                            type="date"
                            value={startDate}
                            onChange={(event) => setStartDate(event.target.value)}
                        />
                    </label>
                    <label className="travel-search-field">
                        <span>Travelers</span>
                        <Dropdown
                            value={travelers}
                            onChange={(event) => setTravelers(event.target.value)}
                            name="travelers"
                            ariaLabel="Select travelers"
                            options={[
                                { value: "1", label: "1 Traveler" },
                                { value: "2", label: "2 Travelers" },
                                { value: "3", label: "3 Travelers" },
                                { value: "4", label: "4 Travelers" },
                                { value: "5", label: "5+ Travelers" }
                            ]}
                        />
                    </label>
                    <button className="travel-search-button" type="submit">
                        <span aria-hidden="true">⌕</span> Search
                    </button>
                </form>

                <div className="popular-searches">
                    <strong>Popular:</strong>
                    {["Ella", "Sigiriya", "Mirissa", "Kandy"].map((place) => (
                        <Link key={place} to={`/tours?search=${encodeURIComponent(place)}`}>{place}</Link>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Hero;
