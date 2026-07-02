import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import fileToDataUrl from "../../utils/fileToDataUrl";

const initialForm = {
    title: "",
    country: "",
    city: "",
    description: "",
    image: "",
    gallery: [],
    priceFrom: "",
    category: "city"
};

const ManageLocations = () => {
    const [locations, setLocations] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const fetchLocations = useCallback(async () => {
        setLoading(true);
        try {
            const { data } = await api.get("/locations");
            setLocations(data);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLocations();
    }, [fetchLocations]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editId) {
                await api.put(`/locations/${editId}`, form);
            } else {
                await api.post("/locations", form);
            }
            setForm(initialForm);
            setEditId(null);
            await fetchLocations();
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (loc) => {
        setEditId(loc._id);
        setForm({
            title: loc.title || "",
            country: loc.country || "",
            city: loc.city || "",
            description: loc.description || "",
            image: loc.image || "",
            gallery: [],
            priceFrom: loc.priceFrom || "",
            category: loc.category || "city"
        });
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const cancelEdit = () => {
        setEditId(null);
        setForm(initialForm);
    };

    const handleImageChange = async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const gallery = await Promise.all(files.map((file) => fileToDataUrl(file)));
        setForm((current) => ({
            ...current,
            image: gallery[0],
            gallery
        }));
    };

    const deleteLocation = async (id) => {
        if (!window.confirm("Are you sure you want to delete this location?")) return;
        await api.delete(`/locations/${id}`);
        await fetchLocations();
    };

    return (
        <section className="section page-shell section-light">
            <div className="container">
                <div className="page-header">
                    <span className="eyebrow page-eyebrow">Admin locations</span>
                    <h2>Manage Locations</h2>
                    <p className="page-copy">Add destinations, refine details, and keep your catalog up to date.</p>
                </div>

                <div className="admin-layout">
                    <form className="admin-form-horizontal admin-form-light" onSubmit={handleSubmit}>
                        <h3>{editId ? "Edit Destination" : "Add a Destination"}</h3>
                        
                        <div className="form-group">
                            <label>Title</label>
                            <input required placeholder="E.g., Sigiriya Rock Fortress" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
                        </div>
                        
                        <div className="form-group">
                            <label>Country</label>
                            <input required placeholder="E.g., Sri Lanka" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} />
                        </div>
                        
                        <div className="form-group">
                            <label>City</label>
                            <input required placeholder="E.g., Dambulla" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                        </div>

                        <div className="form-group">
                            <label>Starting Price ($)</label>
                            <input required type="number" placeholder="0" value={form.priceFrom} onChange={(e) => setForm({ ...form, priceFrom: e.target.value })} />
                        </div>

                        <div className="form-group">
                            <label>Category</label>
                            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                                <option value="city">City</option>
                                <option value="beach">Beach</option>
                                <option value="mountain">Mountain</option>
                                <option value="adventure">Adventure</option>
                                <option value="culture">Culture</option>
                            </select>
                        </div>
                        
                        <div className="form-group form-group-full">
                            <label>Destination Gallery</label>
                            <input type="file" accept="image/*" multiple onChange={handleImageChange} />
                            
                            {form.gallery.length > 0 ? (
                                <div className="multi-upload-grid">
                                    {form.gallery.map((image) => (
                                        <div className="upload-preview" key={image}>
                                            <img src={image} alt="Location preview" className="upload-preview-image" />
                                        </div>
                                    ))}
                                </div>
                            ) : form.image && (
                                <div className="image-preview-area">
                                    <img src={form.image} alt="Current location" />
                                </div>
                            )}
                        </div>

                        <div className="form-group form-group-full">
                            <label>Description</label>
                            <textarea required placeholder="Describe what makes this location special..." value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}></textarea>
                        </div>
                        
                        <div className="form-actions">
                            <button className="btn btn-submit" disabled={submitting}>
                                {submitting ? "Saving..." : editId ? "Update Location" : "Add Location"}
                            </button>
                            {editId && (
                                <button type="button" className="btn btn-outline btn-submit" onClick={cancelEdit}>
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>

                    <div className="admin-stack">
                        {locations.map((loc) => (
                            <article className="card info-card-light" key={loc._id}>
                                <div className="card-body row-between">
                                    <div>
                                        <div className="card-topline">
                                            <span className="pill">{loc.category}</span>
                                            <span className="muted-dark">From ${loc.priceFrom}</span>
                                        </div>
                                        <h3>{loc.title}</h3>
                                        <p className="muted-dark">{loc.city}, {loc.country}</p>
                                    </div>
                                    <div className="row-gap action-row">
                                        <button className="btn small" onClick={() => handleEdit(loc)}>
                                            Edit
                                        </button>
                                        <button className="btn small danger" onClick={() => deleteLocation(loc._id)}>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
                {!loading && locations.length === 0 && (
                    <div className="empty-state light-empty-state">
                        <h3>No locations created</h3>
                        <p>Add a destination above to start building the catalog.</p>
                    </div>
                )}
            </div>
        </section>
    );
};

export default ManageLocations;
