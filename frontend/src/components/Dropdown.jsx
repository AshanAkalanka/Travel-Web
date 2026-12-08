import { useState, useRef, useEffect, Children } from "react";
import {
    FaChevronDown,
    FaChevronUp,
    FaCheck,
    FaBuilding,
    FaCity,
    FaHotel,
    FaMapMarkerAlt,
    FaStar,
    FaUsers,
    FaUser,
    FaSortAmountDown,
    FaUmbrellaBeach,
    FaTree,
    FaLandmark,
    FaHiking,
    FaDollarSign,
    FaEuroSign,
    FaPoundSign,
    FaMoneyBillWave,
    FaBed,
    FaCreditCard
} from "react-icons/fa";

const getIconForOption = (opt, name = "") => {
    if (opt.icon) return opt.icon;
    const text = String(opt.label || opt.value || "").toLowerCase();
    const field = String(name || "").toLowerCase();

    // Facilities / Amenities
    if (
        text.includes("facility") ||
        text.includes("facilities") ||
        text.includes("pool") ||
        text.includes("gym") ||
        text.includes("hall") ||
        text.includes("court") ||
        text.includes("banquet") ||
        text.includes("fitness")
    ) {
        return <FaBuilding className="dropdown-opt-icon" />;
    }

    // Hotels, Rooms, Stays
    if (
        text.includes("hotel") ||
        text.includes("room") ||
        text.includes("bed") ||
        text.includes("stay") ||
        field.includes("hotel") ||
        field.includes("room") ||
        field.includes("stay")
    ) {
        return <FaBed className="dropdown-opt-icon" />;
    }

    // Cities / Destinations
    if (
        text.includes("colombo") ||
        text.includes("kandy") ||
        text.includes("galle") ||
        text.includes("negombo") ||
        text.includes("destination") ||
        text.includes("city") ||
        field.includes("city")
    ) {
        return <FaCity className="dropdown-opt-icon" />;
    }

    // Locations / Attractions
    if (
        text.includes("ella") ||
        text.includes("sigiriya") ||
        text.includes("mirissa") ||
        text.includes("yala") ||
        text.includes("nuwara") ||
        text.includes("location") ||
        field.includes("location")
    ) {
        return <FaMapMarkerAlt className="dropdown-opt-icon" />;
    }

    // Ratings / Stars
    if (text.includes("star") || text.includes("rating") || field.includes("rating")) {
        return <FaStar className="dropdown-opt-icon dropdown-star-icon" />;
    }

    // Travelers / Guests / People
    if (
        text.includes("traveler") ||
        text.includes("guest") ||
        field.includes("traveler") ||
        field.includes("guest") ||
        field.includes("travelers") ||
        field.includes("guests")
    ) {
        return <FaUsers className="dropdown-opt-icon" />;
    }

    // Categories
    if (text.includes("beach")) return <FaUmbrellaBeach className="dropdown-opt-icon" />;
    if (text.includes("mountain") || text.includes("nature")) return <FaTree className="dropdown-opt-icon" />;
    if (text.includes("culture") || text.includes("landmark")) return <FaLandmark className="dropdown-opt-icon" />;
    if (text.includes("adventure") || text.includes("hiking")) return <FaHiking className="dropdown-opt-icon" />;

    // Sorting
    if (
        text.includes("price") ||
        text.includes("recommended") ||
        text.includes("newest") ||
        text.includes("rated") ||
        text.includes("sort") ||
        field.includes("sort") ||
        text.includes("nearest") ||
        text.includes("date")
    ) {
        return <FaSortAmountDown className="dropdown-opt-icon" />;
    }

    // Currencies
    if (text === "usd") return <FaDollarSign className="dropdown-opt-icon" />;
    if (text === "eur") return <FaEuroSign className="dropdown-opt-icon" />;
    if (text === "gbp") return <FaPoundSign className="dropdown-opt-icon" />;
    if (text === "lkr" || text === "cad" || text === "aud" || field.includes("currency")) {
        return <FaMoneyBillWave className="dropdown-opt-icon" />;
    }

    // Payment methods
    if (text.includes("card") || text.includes("payment")) {
        return <FaCreditCard className="dropdown-opt-icon" />;
    }

    // Roles / Users
    if (text.includes("user") || text.includes("admin") || text.includes("role") || field.includes("role")) {
        return <FaUser className="dropdown-opt-icon" />;
    }

    // Default icon
    return <FaBuilding className="dropdown-opt-icon" />;
};

const Dropdown = ({
    value,
    onChange,
    options = [],
    children,
    placeholder = "Select...",
    className = "",
    name = "",
    id,
    disabled = false,
    ariaLabel,
    buttonStyle,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);

    // Normalize items from either `options` prop or `<option>` children
    const items = [];
    if (Array.isArray(options) && options.length > 0) {
        options.forEach((opt) => {
            if (typeof opt === "object" && opt !== null) {
                items.push({
                    value: opt.value ?? "",
                    label: opt.label ?? String(opt.value ?? ""),
                    icon: opt.icon,
                });
            } else {
                items.push({
                    value: opt,
                    label: String(opt),
                });
            }
        });
    } else if (children) {
        Children.forEach(children, (child) => {
            if (child && child.props) {
                items.push({
                    value: child.props.value ?? child.props.children ?? "",
                    label: child.props.children ?? String(child.props.value ?? ""),
                    icon: child.props.icon,
                });
            }
        });
    }

    const selectedItem = items.find((item) => String(item.value) === String(value));
    const displayLabel = selectedItem ? selectedItem.label : (placeholder || (items[0] ? items[0].label : "Select..."));

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener("mousedown", handleClickOutside);
            document.addEventListener("keydown", handleKeyDown);
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen]);

    const handleSelect = (item) => {
        if (disabled) return;
        setIsOpen(false);
        if (onChange) {
            onChange({
                target: {
                    value: item.value,
                    name: name,
                },
            });
        }
    };

    return (
        <div
            className={`custom-dropdown-container ${isOpen ? "is-open" : ""} ${className}`}
            ref={containerRef}
        >
            <button
                type="button"
                className={`custom-dropdown-trigger ${isOpen ? "is-active" : ""}`}
                onClick={() => !disabled && setIsOpen((prev) => !prev)}
                disabled={disabled}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                aria-label={ariaLabel || placeholder}
                id={id}
                style={buttonStyle}
            >
                <span className="custom-dropdown-label">
                    {displayLabel}
                </span>
                <span className="custom-dropdown-chevron" aria-hidden="true">
                    {isOpen ? <FaChevronUp /> : <FaChevronDown />}
                </span>
            </button>

            {isOpen && (
                <div className="custom-dropdown-menu" role="listbox">
                    <div className="custom-dropdown-menu-inner">
                        {items.map((item, index) => {
                            const isSelected = String(item.value) === String(value);
                            const itemIcon = getIconForOption(item, name);

                            return (
                                <div
                                    key={`${item.value}-${index}`}
                                    className={`custom-dropdown-item ${isSelected ? "is-selected" : ""}`}
                                    onClick={() => handleSelect(item)}
                                    role="option"
                                    aria-selected={isSelected}
                                >
                                    <span className="custom-dropdown-item-icon" aria-hidden="true">
                                        {itemIcon}
                                    </span>
                                    <span className="custom-dropdown-item-text">
                                        {item.label}
                                    </span>
                                    {isSelected && (
                                        <span className="custom-dropdown-item-check" aria-hidden="true">
                                            <FaCheck />
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dropdown;
