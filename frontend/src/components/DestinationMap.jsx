import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import useCurrency from "../context/useCurrency";

const mapDestinations = [
    { country: "USA", price: 899, coordinates: [39.8283, -98.5795], anchor: [52, 22] },
    { country: "Italy", price: 1099, coordinates: [41.8719, 12.5674], anchor: [70, 58] },
    { country: "Sri Lanka", price: 799, coordinates: [7.8731, 80.7718], anchor: [12, -4] },
    { country: "India", price: 749, coordinates: [20.5937, 78.9629], anchor: [100, 23] },
    { country: "Australia", price: 1299, coordinates: [-25.2744, 133.7751], anchor: [55, -3] },
    { country: "Japan", price: 1399, coordinates: [36.2048, 138.2529], anchor: [26, 56] }
];

const DestinationMap = () => {
    const mapElementRef = useRef(null);
    const navigate = useNavigate();
    const { formatPrice } = useCurrency();

    useEffect(() => {
        if (!mapElementRef.current) return undefined;

        const map = L.map(mapElementRef.current, {
            center: [18, 55],
            zoom: 1,
            minZoom: 1,
            maxZoom: 6,
            zoomControl: true,
            attributionControl: true,
            worldCopyJump: true
        });

        L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
            maxZoom: 19,
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        }).addTo(map);

        mapDestinations.forEach((destination) => {
            const displayPrice = formatPrice(destination.price);
            const markerIcon = L.divIcon({
                className: "destination-map-marker-shell",
                html: `
                    <span class="destination-map-marker">
                        <small>${destination.country}</small>
                        <strong>${displayPrice}</strong>
                    </span>
                `,
                iconAnchor: destination.anchor,
                iconSize: [104, 42]
            });

            L.marker(destination.coordinates, {
                icon: markerIcon,
                keyboard: true,
                title: `Explore ${destination.country} from ${displayPrice}`,
                riseOnHover: true
            })
                .addTo(map)
                .on("click", () => {
                    navigate(`/locations?search=${encodeURIComponent(destination.country)}`);
                });
        });

        const resizeObserver = new ResizeObserver(() => map.invalidateSize({ animate: false }));
        resizeObserver.observe(mapElementRef.current);

        return () => {
            resizeObserver.disconnect();
            map.remove();
        };
    }, [formatPrice, navigate]);

    return <div className="homev3-world-map destination-leaflet-map" ref={mapElementRef} aria-label="Interactive world destinations map" />;
};

export default DestinationMap;
