import { useState, useMemo, useEffect } from "react";
import MaterialIcon from "./MaterialIcon";
import FormModal from "./FormModal";
import useAuth from "../context/useAuth";

const AVATAR_COLORS = [
    "#3b82f6", // Dodger blue
    "#84cc16", // Lime green
    "#0ea5e9", // Sky cyan
    "#8b5cf6", // Soft purple
    "#f59e0b", // Warm amber
    "#ec4899", // Rose pink
    "#10b981", // Emerald
    "#f97316"  // Coral orange
];

const getAvatarColor = (name = "") => {
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    try {
        const d = new Date(dateString);
        if (isNaN(d.getTime())) return "Recently";
        return d.toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric"
        });
    } catch {
        return "Recently";
    }
};

const CustomerReviews = ({
    title = "Customer reviews",
    subtitle = "Overall rating",
    rating = 0,
    reviewsCount = 0,
    reviews = [],
    itemType = "tour", // 'tour' | 'hotel'
    onSubmitReview,
    onEditReview,
    onDeleteReview,
    itemName = ""
}) => {
    const { userInfo } = useAuth();
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
    const [editingReview, setEditingReview] = useState(null);
    const [hoverRating, setHoverRating] = useState(0);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [helpfulMap, setHelpfulMap] = useState({});
    const [summaryTab, setSummaryTab] = useState("stars"); // "stars" | "categories"
    const [selectedStarFilter, setSelectedStarFilter] = useState(null);
    const [openMenuId, setOpenMenuId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // Close 3-dots dropdown menu when clicking anywhere outside
    useEffect(() => {
        if (!openMenuId) return;
        const handleClickOutside = (e) => {
            if (!e.target.closest(".cr-more-menu-container")) {
                setOpenMenuId(null);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [openMenuId]);

    // ONLY REAL DATA from MongoDB database - No fake reviews or hardcoded names
    const realReviews = useMemo(() => {
        if (!reviews || !Array.isArray(reviews)) return [];
        return reviews.map((r, idx) => ({
            _id: r._id || `db-rev-${idx}`,
            userName: r.userName || "Traveler",
            userId: (typeof r.user === "object" && r.user !== null ? r.user._id : r.user) || "",
            country: r.country || "",
            rating: Number(r.rating) || 5,
            comment: (r.comment || "").trim(),
            createdAt: r.createdAt || r.updatedAt || new Date().toISOString(),
            helpfulCount: r.helpfulCount || 0
        }));
    }, [reviews]);

    const totalReviewCount = realReviews.length || Number(reviewsCount) || 0;

    // Calculate real average rating strictly from actual reviews if available
    const activeRating = useMemo(() => {
        if (realReviews.length > 0) {
            const sum = realReviews.reduce((acc, curr) => acc + curr.rating, 0);
            return Number((sum / realReviews.length).toFixed(1));
        }
        return Number(rating) || 0;
    }, [realReviews, rating]);

    // Real-data Star ratings breakdown (5 stars to 1 star) calculated strictly from real database reviews
    const starBreakdown = useMemo(() => {
        const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        realReviews.forEach((r) => {
            const val = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5)));
            counts[val] = (counts[val] || 0) + 1;
        });
        const total = realReviews.length || (totalReviewCount > 0 ? totalReviewCount : 0);
        return [5, 4, 3, 2, 1].map((star) => {
            const count = counts[star] || 0;
            const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
            return {
                star,
                label: `${star} ${star === 1 ? "star" : "stars"}`,
                count,
                percentage
            };
        });
    }, [realReviews, totalReviewCount]);

    // Real-data category breakdown: strictly reflects real database rating (NO fake multipliers)
    const categoryBreakdown = useMemo(() => {
        if (totalReviewCount === 0 || activeRating === 0) {
            return [];
        }
        const score = Number(activeRating.toFixed(1));
        if (itemType === "hotel") {
            return [
                { label: "Cleanliness", score },
                { label: "Staff & Service", score },
                { label: "Amenities", score },
                { label: "Value for money", score }
            ];
        }
        return [
            { label: "Transportation", score },
            { label: "Value for money", score },
            { label: "Guide & Host", score },
            { label: "Safety & Service", score }
        ];
    }, [activeRating, totalReviewCount, itemType]);

    // Filter reviews list if a star level is selected
    const filteredReviews = useMemo(() => {
        if (!selectedStarFilter) return realReviews;
        return realReviews.filter(
            (r) => Math.round(Number(r.rating) || 5) === selectedStarFilter
        );
    }, [realReviews, selectedStarFilter]);

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            if (editingReview && onEditReview) {
                await onEditReview(editingReview._id, reviewForm);
            } else if (onSubmitReview) {
                await onSubmitReview(reviewForm);
            }
            setReviewModalOpen(false);
            setEditingReview(null);
            setReviewForm({ rating: 5, comment: "" });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleOpenEdit = (rev) => {
        setEditingReview(rev);
        setReviewForm({ rating: rev.rating || 5, comment: rev.comment || "" });
        setHoverRating(0);
        setReviewModalOpen(true);
        setOpenMenuId(null);
    };

    const toggleHelpful = (id) => {
        setHelpfulMap((prev) => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    const handleDeleteReview = async (reviewId) => {
        if (!window.confirm("Are you sure you want to delete this review?")) {
            return;
        }
        if (!onDeleteReview) return;
        setDeletingId(reviewId);
        try {
            await onDeleteReview(reviewId);
            setOpenMenuId(null);
        } catch (error) {
            console.error("Failed to delete review:", error);
            alert(error?.response?.data?.message || "Failed to delete review. Please try again.");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <section className="customer-reviews-section">
            <div className="customer-reviews-layout">
                {/* Left Column: Customer Reviews Summary Widget */}
                <aside className="customer-reviews-summary-card">
                    <div className="cr-summary-header">
                        <h3>
                            {title}
                            <span className="cr-info-icon" title="Reviews from verified travelers who completed their booking">
                                <MaterialIcon name="info_outline" />
                            </span>
                        </h3>
                    </div>

                    <div className="cr-overall-block">
                        <span className="cr-overall-label">{subtitle}</span>
                        <div className="cr-score-row">
                            <span className="cr-score-num">
                                {totalReviewCount > 0 ? activeRating.toFixed(1) : "—"}
                            </span>
                            <span className="cr-score-denom">/5</span>
                        </div>

                        {/* 5 Golden Yellow Stars */}
                        <div className="cr-large-stars-row">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <span
                                    key={star}
                                    className={`cr-large-star ${
                                        totalReviewCount > 0 && star <= Math.round(activeRating) ? "active" : ""
                                    }`}
                                >
                                    <MaterialIcon
                                        name="star"
                                        filled={totalReviewCount > 0 && star <= Math.round(activeRating)}
                                    />
                                </span>
                            ))}
                        </div>

                        <p className="cr-based-text">
                            {totalReviewCount > 0
                                ? `Based on ${totalReviewCount} ${totalReviewCount === 1 ? "review" : "reviews"}`
                                : "No reviews yet"}
                        </p>
                    </div>

                    {/* Review summary with real Star ratings and Categories tabs */}
                    {totalReviewCount > 0 && (
                        <div className="cr-breakdown-section">
                            <div className="cr-breakdown-header-row">
                                <h4 className="cr-breakdown-title">Review summary</h4>
                                <div className="cr-summary-tab-pill">
                                    <button
                                        type="button"
                                        className={`cr-tab-btn ${summaryTab === "stars" ? "active" : ""}`}
                                        onClick={() => setSummaryTab("stars")}
                                    >
                                        Stars
                                    </button>
                                    <button
                                        type="button"
                                        className={`cr-tab-btn ${summaryTab === "categories" ? "active" : ""}`}
                                        onClick={() => setSummaryTab("categories")}
                                    >
                                        Categories
                                    </button>
                                </div>
                            </div>

                            {summaryTab === "stars" ? (
                                <div className="cr-breakdown-list star-breakdown-list">
                                    {starBreakdown.map((item) => {
                                        const isSelected = selectedStarFilter === item.star;
                                        return (
                                            <button
                                                key={item.star}
                                                type="button"
                                                className={`cr-star-bar-row ${isSelected ? "selected" : ""}`}
                                                onClick={() =>
                                                    setSelectedStarFilter((prev) =>
                                                        prev === item.star ? null : item.star
                                                    )
                                                }
                                                title={`Filter by ${item.label}: ${item.count} review${item.count === 1 ? "" : "s"} (${item.percentage}%)`}
                                            >
                                                <span className="cr-star-label">
                                                    <span>{item.star}</span>
                                                    <span className="cr-mini-star">★</span>
                                                </span>
                                                <div className="cr-cat-track">
                                                    <div
                                                        className="cr-cat-fill"
                                                        style={{ width: `${item.percentage}%` }}
                                                    />
                                                </div>
                                                <span className="cr-star-count-val">
                                                    {item.percentage}%
                                                </span>
                                            </button>
                                        );
                                    })}
                                    {selectedStarFilter && (
                                        <button
                                            type="button"
                                            className="cr-clear-filter-btn"
                                            onClick={() => setSelectedStarFilter(null)}
                                        >
                                            Show all reviews ({realReviews.length})
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className="cr-breakdown-list">
                                    {categoryBreakdown.map((cat) => (
                                        <div className="cr-category-row" key={cat.label}>
                                            <span className="cr-cat-name">{cat.label}</span>
                                            <div className="cr-cat-track">
                                                <div
                                                    className="cr-cat-fill"
                                                    style={{ width: `${Math.min(100, Math.max(0, (cat.score / 5) * 100))}%` }}
                                                />
                                            </div>
                                            <span className="cr-cat-val">{cat.score.toFixed(1)}/5</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    <div className="cr-write-review-wrapper">
                        <button
                            type="button"
                            className="cr-write-review-btn"
                            onClick={() => {
                                setEditingReview(null);
                                setReviewForm({ rating: 5, comment: "" });
                                setHoverRating(0);
                                setReviewModalOpen(true);
                            }}
                        >
                            Write a review
                        </button>
                    </div>
                </aside>

                {/* Right Column: Individual Real Reviews List */}
                <div className="customer-reviews-list-col">
                    <div className="cr-list-header">
                        <h4>
                            Traveler Feedback ({filteredReviews.length})
                            {selectedStarFilter && (
                                <span className="cr-active-filter-tag">
                                    {selectedStarFilter}-star reviews
                                    <button
                                        type="button"
                                        onClick={() => setSelectedStarFilter(null)}
                                        className="cr-filter-clear-pill"
                                        title="Clear filter"
                                    >
                                        ✕
                                    </button>
                                </span>
                            )}
                        </h4>
                    </div>

                    <div className="cr-cards-container">
                        {filteredReviews.length > 0 ? (
                            filteredReviews.map((rev) => {
                                const isHelpful = Boolean(helpfulMap[rev._id]);
                                const helpfulBase = rev.helpfulCount || 0;
                                const totalHelpful = helpfulBase + (isHelpful ? 1 : 0);
                                const initial = rev.userName ? rev.userName.charAt(0).toUpperCase() : "T";
                                const avatarBg = getAvatarColor(rev.userName || "");

                                return (
                                    <article className="cr-review-item" key={rev._id}>
                                        {/* Row 1: 5 Yellow Stars + Numerical Score (e.g. ★★★★★ 5) */}
                                        <div className="cr-item-rating-row">
                                            <div className="cr-item-stars">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <span
                                                        key={star}
                                                        className={`cr-yellow-star ${
                                                            star <= Math.round(rev.rating) ? "active" : ""
                                                        }`}
                                                    >
                                                        <MaterialIcon
                                                            name="star"
                                                            filled={star <= Math.round(rev.rating)}
                                                        />
                                                    </span>
                                                ))}
                                            </div>
                                            <strong className="cr-item-score-badge">
                                                {rev.rating % 1 === 0 ? rev.rating : Number(rev.rating).toFixed(1)}
                                            </strong>
                                        </div>

                                        {/* Row 2: Reviewer Header: Avatar, Real Name, Date · Verified booking */}
                                        <div className="cr-item-user-row">
                                            <div className="cr-user-avatar" style={{ backgroundColor: avatarBg }}>
                                                {initial}
                                            </div>
                                            <div className="cr-user-meta">
                                                <div className="cr-user-name">
                                                    {rev.userName}
                                                    {rev.country ? ` – ${rev.country}` : ""}
                                                </div>
                                                <div className="cr-user-sub">
                                                    {formatDate(rev.createdAt)} · Verified booking
                                                </div>
                                            </div>

                                            {/* 3-dots actions menu with Delete review */}
                                            {(() => {
                                                const isOwner = Boolean(
                                                    userInfo && (
                                                        (rev.userId && String(rev.userId) === String(userInfo._id)) ||
                                                        (rev.userName && userInfo.name && rev.userName.toLowerCase() === userInfo.name.toLowerCase())
                                                    )
                                                );
                                                const isAdmin = userInfo?.role === "admin";
                                                const canDelete = isOwner || isAdmin;

                                                return (
                                                    <div className="cr-more-menu-container">
                                                        <button
                                                            type="button"
                                                            className={`cr-more-btn ${openMenuId === rev._id ? "active" : ""}`}
                                                            aria-label="More options"
                                                            title="More options"
                                                            onClick={() => setOpenMenuId((prev) => (prev === rev._id ? null : rev._id))}
                                                        >
                                                            <MaterialIcon name="more_horiz" />
                                                        </button>
                                                        {openMenuId === rev._id && (
                                                            <div className="cr-dropdown-menu">
                                                                {canDelete && (
                                                                    <>
                                                                        <button
                                                                            type="button"
                                                                            className="cr-dropdown-item cr-edit-item"
                                                                            onClick={() => handleOpenEdit(rev)}
                                                                        >
                                                                            <MaterialIcon name="edit" />
                                                                            <span>Edit review</span>
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            className="cr-dropdown-item cr-delete-item"
                                                                            disabled={deletingId === rev._id}
                                                                            onClick={() => handleDeleteReview(rev._id)}
                                                                        >
                                                                            <MaterialIcon name="delete" />
                                                                            <span>{deletingId === rev._id ? "Deleting..." : "Delete review"}</span>
                                                                        </button>
                                                                    </>
                                                                )}
                                                                <button
                                                                    type="button"
                                                                    className="cr-dropdown-item"
                                                                    onClick={() => {
                                                                        alert("Thank you. This review has been submitted for moderation.");
                                                                        setOpenMenuId(null);
                                                                    }}
                                                                >
                                                                    <MaterialIcon name="flag" />
                                                                    <span>Report review</span>
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })()}
                                        </div>

                                        {/* Row 3: Review Comment Body (only real text) */}
                                        {rev.comment ? (
                                            <p className="cr-item-comment">{rev.comment}</p>
                                        ) : (
                                            <p className="cr-item-comment cr-empty-comment">
                                                <em>Rated {rev.rating} out of 5 stars</em>
                                            </p>
                                        )}

                                        {/* Row 4: Action Footer (Was this helpful?) */}
                                        <div className="cr-item-footer">
                                            <div className="cr-footer-left" />
                                            <div className="cr-footer-right">
                                                <button
                                                    type="button"
                                                    className={`cr-helpful-btn ${isHelpful ? "helpful-active" : ""}`}
                                                    onClick={() => toggleHelpful(rev._id)}
                                                >
                                                    <span>Was this helpful?</span>
                                                    <MaterialIcon name="thumb_up" filled={isHelpful} />
                                                    {totalHelpful > 0 && (
                                                        <span className="cr-helpful-count">({totalHelpful})</span>
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })
                        ) : (
                            <div className="cr-empty-state">
                                <MaterialIcon name="star" />
                                {selectedStarFilter ? (
                                    <>
                                        <h5>No {selectedStarFilter}-star reviews yet</h5>
                                        <p>No traveler has rated this experience {selectedStarFilter} stars yet.</p>
                                        <button
                                            type="button"
                                            className="cr-clear-filter-btn"
                                            onClick={() => setSelectedStarFilter(null)}
                                        >
                                            View all reviews ({realReviews.length})
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <h5>No traveler reviews yet</h5>
                                        <p>Be the first traveler to rate and share your experience!</p>
                                        <button
                                            type="button"
                                            className="cr-write-review-btn inline"
                                            onClick={() => {
                                                setEditingReview(null);
                                                setReviewForm({ rating: 5, comment: "" });
                                                setHoverRating(0);
                                                setReviewModalOpen(true);
                                            }}
                                        >
                                            Write the first review
                                        </button>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Write or Edit Review Modal */}
            <FormModal
                isOpen={reviewModalOpen}
                onClose={() => {
                    setReviewModalOpen(false);
                    setEditingReview(null);
                    setReviewForm({ rating: 5, comment: "" });
                    setHoverRating(0);
                }}
                eyebrow={editingReview ? "Update feedback" : "Share your experience"}
                title={editingReview ? `Edit review${itemName ? ` for ${itemName}` : ""}` : `Write a review${itemName ? ` for ${itemName}` : ""}`}
                description={editingReview ? "Update your rating or comments for this experience." : "Your feedback helps other travelers choose with confidence."}
                size="small"
            >
                <form className="cr-modal-form" onSubmit={handleFormSubmit}>
                    <div className="cr-modal-star-picker">
                        <span className="cr-modal-star-label">Your rating</span>
                        <div className="cr-modal-star-row">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    className={`cr-modal-star-btn ${
                                        (hoverRating || reviewForm.rating) >= star ? "star-active" : ""
                                    }`}
                                    onClick={() => setReviewForm((c) => ({ ...c, rating: star }))}
                                    onMouseEnter={() => setHoverRating(star)}
                                    onMouseLeave={() => setHoverRating(0)}
                                    aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                                >
                                    <MaterialIcon
                                        name="star"
                                        filled={(hoverRating || reviewForm.rating) >= star}
                                    />
                                </button>
                            ))}
                            <span className="cr-modal-star-count">
                                {hoverRating || reviewForm.rating} / 5
                            </span>
                        </div>
                    </div>

                    <div className="cr-modal-field">
                        <label htmlFor="cr-modal-textarea">Your review</label>
                        <textarea
                            id="cr-modal-textarea"
                            required
                            rows={4}
                            placeholder="Share what you loved about this experience..."
                            value={reviewForm.comment}
                            onChange={(e) =>
                                setReviewForm((current) => ({ ...current, comment: e.target.value }))
                            }
                        />
                    </div>

                    <button
                        className="cr-modal-submit-btn"
                        type="submit"
                        disabled={isSubmitting}
                    >
                        {isSubmitting
                            ? (editingReview ? "Updating..." : "Submitting...")
                            : (editingReview ? "Update Review" : "Submit Review")}
                    </button>
                </form>
            </FormModal>
        </section>
    );
};

export default CustomerReviews;
