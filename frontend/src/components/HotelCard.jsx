import { Link } from "react-router-dom";
import MaterialIcon from "./MaterialIcon";
import Price from "./Price";

const HotelCard = ({ hotel }) => (
    <article className="hotel-card">
        <Link className="hotel-card-media" to={`/hotels/${hotel._id}`}>
            {hotel.image ? <img src={hotel.image} alt={hotel.name} loading="lazy" decoding="async" /> : <span className="hotel-card-fallback"><MaterialIcon name="hotel" /></span>}
            {hotel.featured && <span className="hotel-featured-badge">Featured stay</span>}
        </Link>
        <div className="hotel-card-body">
            <p className="hotel-card-location"><MaterialIcon name="location_on" /> {hotel.city}, {hotel.country}</p>
            <Link to={`/hotels/${hotel._id}`}><h3>{hotel.name}</h3></Link>
            <p className="hotel-card-room">{hotel.roomType || "Deluxe room"} · {hotel.availableRooms} rooms available</p>
            <div className="hotel-card-amenities">
                {(hotel.amenities || []).slice(0, 3).map((amenity) => <span key={amenity}>{amenity}</span>)}
            </div>
            <div className="hotel-card-footer">
                <span className="hotel-rating"><MaterialIcon name="star" filled /> <strong>{Number(hotel.rating || 0).toFixed(1)}</strong> ({hotel.reviewsCount || 0})</span>
                <p><strong><Price amount={hotel.pricePerNight} /></strong><span> / night</span></p>
            </div>
        </div>
    </article>
);

export default HotelCard;
