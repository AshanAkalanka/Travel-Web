import { useEffect, useId } from "react";
import { createPortal } from "react-dom";
import MaterialIcon from "./MaterialIcon";

const FormModal = ({ isOpen, onClose, eyebrow, title, description, children, size = "medium" }) => {
    const titleId = useId();
    const descriptionId = useId();

    useEffect(() => {
        if (!isOpen) return undefined;

        const previousOverflow = document.body.style.overflow;
        const handleKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };

        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return createPortal(
        <div
            className="form-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                className={`form-modal form-modal-${size}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={description ? descriptionId : undefined}
            >
                <header className="form-modal-header">
                    <div>
                        {eyebrow && <span>{eyebrow}</span>}
                        <h2 id={titleId}>{title}</h2>
                        {description && <p id={descriptionId}>{description}</p>}
                    </div>
                    <button type="button" onClick={onClose} aria-label="Close form">
                        <MaterialIcon name="close" />
                    </button>
                </header>
                <div className="form-modal-body">{children}</div>
            </section>
        </div>,
        document.body
    );
};

export default FormModal;
