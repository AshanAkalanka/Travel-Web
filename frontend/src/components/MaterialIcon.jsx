const MaterialIcon = ({ name, filled = false, className = "" }) => (
    <span
        className={`material-symbols-outlined material-icon${filled ? " material-icon-filled" : ""}${className ? ` ${className}` : ""}`}
        aria-hidden="true"
    >
        {name}
    </span>
);

export default MaterialIcon;
