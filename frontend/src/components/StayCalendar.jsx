import { useMemo, useState } from "react";
import MaterialIcon from "./MaterialIcon";

const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const toDateKey = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const formatTourDate = (raw) => {
    if (!raw) return "";
    try {
        const [y, m, d] = raw.split("-");
        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        return `${parseInt(d, 10)} ${months[parseInt(m, 10) - 1]} ${y}`;
    } catch (_) {
        return raw;
    }
};

const StayCalendar = ({
    checkIn = "",
    checkOut = "",
    minDate = "",
    onChange,
    mode = "range",
    compact = false,
    tours = [],
    onSelectTour
}) => {
    const initialDate = checkIn ? new Date(`${checkIn}T12:00:00`) : new Date();
    const [visibleMonth, setVisibleMonth] = useState(() => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
    const [selectedDate, setSelectedDate] = useState(checkIn || "");

    const tourDatesMap = useMemo(() => {
        const map = {};
        (tours || []).forEach((tour) => {
            if (!tour || !tour.startDate) return;
            const dateStr = String(tour.startDate).split("T")[0];
            if (!map[dateStr]) map[dateStr] = [];
            map[dateStr].push(tour);
        });
        return map;
    }, [tours]);

    const activeDateKey = selectedDate || checkIn || "";
    const activeTours = useMemo(() => {
        if (!activeDateKey) return [];
        return tourDatesMap[activeDateKey] || [];
    }, [activeDateKey, tourDatesMap]);

    const calendarDays = useMemo(() => {
        const firstDay = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1);
        const startOffset = (firstDay.getDay() + 6) % 7;
        const monthLength = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
        const cells = Array.from({ length: startOffset }, () => null);

        for (let day = 1; day <= monthLength; day += 1) {
            cells.push(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day));
        }

        while (cells.length % 7) cells.push(null);
        return cells;
    }, [visibleMonth]);

    const chooseDate = (date) => {
        const selected = toDateKey(date);
        setSelectedDate(selected);
        if (mode === "single") {
            onChange?.({ checkIn: selected, checkOut: "" });
            return;
        }

        if (!checkIn || checkOut || selected <= checkIn) {
            onChange?.({ checkIn: selected, checkOut: "" });
        } else {
            onChange?.({ checkIn, checkOut: selected });
        }
    };

    const previousMonth = () => setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1));
    const nextMonth = () => setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1));
    const currentMonth = new Date();
    const previousDisabled = visibleMonth.getFullYear() === currentMonth.getFullYear() && visibleMonth.getMonth() <= currentMonth.getMonth();

    return (
        <div className={`stay-calendar${compact ? " stay-calendar-compact" : ""}`}>
            <div className="stay-calendar-heading">
                <button type="button" onClick={previousMonth} disabled={previousDisabled} aria-label="Previous month">
                    <MaterialIcon name="arrow_back" />
                </button>
                <strong>{visibleMonth.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</strong>
                <button type="button" onClick={nextMonth} aria-label="Next month">
                    <MaterialIcon name="arrow_forward" />
                </button>
            </div>
            <div className="stay-calendar-weekdays">
                {weekDays.map((day) => <span key={day}>{day}</span>)}
            </div>
            <div className="stay-calendar-grid">
                {calendarDays.map((date, index) => {
                    if (!date) return <span className="stay-calendar-empty" key={`empty-${index}`} />;
                    const key = toDateKey(date);
                    const disabled = Boolean(minDate && key < minDate);
                    const isEdge = key === (selectedDate || checkIn) || key === checkOut;
                    const inRange = Boolean(checkIn && checkOut && key > checkIn && key < checkOut);
                    const dayTours = tourDatesMap[key] || [];
                    const hasTour = dayTours.length > 0;

                    return (
                        <button
                            type="button"
                            className={`${isEdge ? "is-selected" : ""}${inRange ? " is-in-range" : ""}${hasTour ? " has-tour-date" : ""}`}
                            disabled={disabled}
                            onClick={() => chooseDate(date)}
                            aria-label={`${date.toLocaleDateString()}${hasTour ? ` (${dayTours.length} tour${dayTours.length > 1 ? "s" : ""})` : ""}`}
                            aria-pressed={isEdge}
                            key={key}
                        >
                            <span>{date.getDate()}</span>
                            {hasTour && <span className="stay-calendar-tour-dot" />}
                        </button>
                    );
                })}
            </div>

            {activeTours.length > 0 && (
                <div className="stay-calendar-tours-panel">
                    <div className="stay-calendar-tours-header">
                        <span>{formatTourDate(activeDateKey)}</span>
                        <span className="stay-calendar-tours-count">
                            {activeTours.length} tour{activeTours.length > 1 ? "s" : ""}
                        </span>
                    </div>
                    <div className="stay-calendar-tours-list">
                        {activeTours.map((t) => (
                            <div
                                key={t._id || t.title}
                                className="stay-calendar-tour-card"
                                onClick={() => onSelectTour?.(t)}
                                role="button"
                                tabIndex={0}
                            >
                                {t.image ? (
                                    <img src={t.image} alt={t.title} className="stay-calendar-tour-thumb" />
                                ) : (
                                    <div className="stay-calendar-tour-thumb-placeholder">
                                        <MaterialIcon name="explore" />
                                    </div>
                                )}
                                <div className="stay-calendar-tour-meta">
                                    <span className="stay-calendar-tour-title" title={t.title}>{t.title}</span>
                                    <div className="stay-calendar-tour-sub">
                                        {t.duration && <span>{t.duration}</span>}
                                        {t.duration && t.price != null && <span>·</span>}
                                        {t.price != null && <strong className="stay-calendar-tour-price">${t.price}</strong>}
                                    </div>
                                </div>
                                <span className="stay-calendar-tour-arrow">
                                    <MaterialIcon name="chevron_right" />
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default StayCalendar;
