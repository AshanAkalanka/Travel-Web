import { useCallback, useEffect, useState } from "react";
import api from "../../api/axios";
import fileToDataUrl from "../../utils/fileToDataUrl";
import AdminShell, { AdminIcon } from "../../components/AdminShell";
import MaterialIcon from "../../components/MaterialIcon";
import Dropdown from "../../components/Dropdown";
import Price from "../../components/Price";
import FormModal from "../../components/FormModal";

const countryOptions = ["Sri Lanka", "India", "Japan", "Italy", "USA", "Australia", "United Kingdom", "France", "Maldives", "Indonesia"];
const roomTypeOptions = ["Standard room", "Deluxe room", "Superior room", "Family room", "Suite", "Executive suite", "Villa", "Bungalow"];
const amenityOptions = ["Wi-Fi", "Breakfast", "Pool", "Parking", "Restaurant", "Spa", "Air conditioning", "Airport shuttle", "Gym", "Room service"];
const ratingOptions = ["5", "4.5", "4", "3.5", "3", "2.5", "2", "1.5", "1"];

const initialForm = { name: "", city: "", country: "Sri Lanka", address: "", description: "", image: "", gallery: [], pricePerNight: "", rating: "4.5", reviewsCount: "0", availableRooms: "10", roomType: "Deluxe room", amenities: ["Wi-Fi", "Breakfast", "Pool"], featured: false };

const ManageHotels = () => {
    const [hotels, setHotels] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [editorOpen, setEditorOpen] = useState(false);

    const fetchHotels = useCallback(async () => { setLoading(true); try { const { data } = await api.get("/hotels"); setHotels(data); } finally { setLoading(false); } }, []);
    useEffect(() => { fetchHotels(); }, [fetchHotels]);

    const submit = async (event) => {
        event.preventDefault(); setSubmitting(true);
        try { if (editId) await api.put(`/hotels/${editId}`, form); else await api.post("/hotels", form); setForm(initialForm); setEditId(null); setEditorOpen(false); await fetchHotels(); } finally { setSubmitting(false); }
    };
    const edit = (hotel) => { setEditId(hotel._id); setForm({ name: hotel.name || "", city: hotel.city || "", country: hotel.country || "Sri Lanka", address: hotel.address || "", description: hotel.description || "", image: hotel.image || "", gallery: hotel.gallery || [], pricePerNight: hotel.pricePerNight || "", rating: hotel.rating || "4.5", reviewsCount: hotel.reviewsCount || "0", availableRooms: hotel.availableRooms || "", roomType: hotel.roomType || "Deluxe room", amenities: hotel.amenities || [], featured: Boolean(hotel.featured) }); setEditorOpen(true); };
    const remove = async (id) => { if (!window.confirm("Delete this hotel?")) return; await api.delete(`/hotels/${id}`); await fetchHotels(); };
    const handleImages = async (event) => { const files = Array.from(event.target.files || []); if (!files.length) return; const gallery = await Promise.all(files.map(fileToDataUrl)); setForm((current) => ({ ...current, image: gallery[0], gallery })); };
    const toggleAmenity = (amenity) => setForm((current) => ({
        ...current,
        amenities: current.amenities.includes(amenity)
            ? current.amenities.filter((item) => item !== amenity)
            : [...current.amenities, amenity]
    }));
    const filtered = hotels.filter((hotel) => `${hotel.name} ${hotel.city} ${hotel.country}`.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <AdminShell eyebrow="Stay inventory" title="Hotels" description="Create hotel pages, manage rooms, amenities, pricing, and featured stays." actions={<span className="admin-header-count"><strong>{hotels.length}</strong> hotels</span>}>
            <div className="admin-popup-toolbar"><button className="admin-primary-button" type="button" onClick={() => { setEditId(null); setForm(initialForm); setEditorOpen(true); }}><MaterialIcon name="hotel" /> Add hotel</button></div>
            <div className="admin-content-grid admin-popup-content-grid">
                <FormModal isOpen={editorOpen} onClose={() => setEditorOpen(false)} eyebrow="Stay inventory" title={editId ? "Update hotel" : "Add hotel"} description="Manage rooms, amenities, pricing, and gallery details." size="large">
                <section className="admin-panel admin-editor-panel"><div className="admin-panel-heading admin-editor-heading"><div><span>{editId ? "Editing property" : "New property"}</span><h2>{editId ? "Update hotel" : "Add hotel"}</h2></div>{editId && <button className="admin-text-button" type="button" onClick={() => { setEditId(null); setForm(initialForm); }}>Cancel edit</button>}</div>
                    <form className="admin-editor-form" onSubmit={submit}>
                        <div className="form-group"><label>Hotel name</label><input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="E.g., Ocean View Resort" /></div>
                        <div className="form-group"><label>City</label><input required value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })} placeholder="Galle" /></div>
                        <div className="form-group"><label>Country</label><Dropdown required value={form.country} name="country" ariaLabel="Country" onChange={(event) => setForm({ ...form, country: event.target.value })}>{!countryOptions.includes(form.country) && form.country && <option value={form.country}>{form.country}</option>}{countryOptions.map((country) => <option value={country} key={country}>{country}</option>)}</Dropdown></div>
                        <div className="form-group"><label>Address</label><input required value={form.address} onChange={(event) => setForm({ ...form, address: event.target.value })} placeholder="Street and area" /></div>
                        <div className="form-group"><label>Room type</label><Dropdown required value={form.roomType} name="roomType" ariaLabel="Room type" onChange={(event) => setForm({ ...form, roomType: event.target.value })}>{!roomTypeOptions.includes(form.roomType) && form.roomType && <option value={form.roomType}>{form.roomType}</option>}{roomTypeOptions.map((roomType) => <option value={roomType} key={roomType}>{roomType}</option>)}</Dropdown></div>
                        <div className="form-group"><label>Price per night ($)</label><input required min="0" type="number" value={form.pricePerNight} onChange={(event) => setForm({ ...form, pricePerNight: event.target.value })} /></div>
                        <div className="form-group"><label>Available rooms</label><input required min="0" type="number" value={form.availableRooms} onChange={(event) => setForm({ ...form, availableRooms: event.target.value })} /></div>
                        <div className="form-group"><label>Rating</label><Dropdown required value={form.rating} name="minRating" ariaLabel="Rating" onChange={(event) => setForm({ ...form, rating: event.target.value })}>{!ratingOptions.includes(String(form.rating)) && form.rating && <option value={form.rating}>{form.rating} / 5</option>}{ratingOptions.map((rating) => <option value={rating} key={rating}>{rating} / 5</option>)}</Dropdown></div>
                        <div className="form-group form-group-full"><label>Amenities</label><details className="admin-multi-select"><summary>{form.amenities.length ? form.amenities.join(", ") : "Select amenities"}</summary><div className="admin-multi-select-menu">{[...new Set([...amenityOptions, ...form.amenities])].map((amenity) => <label key={amenity}><input type="checkbox" checked={form.amenities.includes(amenity)} onChange={() => toggleAmenity(amenity)} /><span>{amenity}</span></label>)}</div></details></div>
                        <div className="form-group form-group-full"><label>Hotel gallery</label><input type="file" accept="image/*" multiple onChange={handleImages} />{form.image && <div className="multi-upload-grid">{(form.gallery.length ? form.gallery : [form.image]).map((image) => <div className="upload-preview" key={image}><img src={image} alt="Hotel preview" className="upload-preview-image" /></div>)}</div>}</div>
                        <div className="form-group form-group-full"><label>Description</label><textarea required value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Describe the stay, setting, and guest experience." /></div>
                        <label className="admin-feature-checkbox"><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} /><span>Feature this hotel on the home page</span></label>
                        <div className="form-actions"><button className="admin-primary-button" disabled={submitting}><MaterialIcon name="save" /> {submitting ? "Saving..." : editId ? "Save hotel" : "Save hotel"}</button></div>
                    </form>
                </section>
                </FormModal>

                <section className="admin-panel admin-catalog-panel"><div className="admin-panel-heading"><div><span>Hotel inventory</span><h2>Available properties</h2></div><strong>{filtered.length} shown</strong></div><div className="admin-filter-bar admin-filter-bar-single"><label className="admin-search-field"><MaterialIcon name="search" /><input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search hotels or cities..." /></label></div>
                    <div className="admin-record-list">{filtered.map((hotel) => <article className="admin-record-card" key={hotel._id}><div className="admin-record-media">{hotel.image ? <img src={hotel.image} alt="" /> : <AdminIcon name="hotels" />}</div><div className="admin-record-copy"><div className="admin-record-title"><h3>{hotel.name}</h3>{hotel.featured && <span className="admin-record-pill">Featured</span>}</div><p>{hotel.city}, {hotel.country}</p><div className="admin-record-meta admin-record-meta-tour"><span><small>Nightly</small><strong><Price amount={hotel.pricePerNight} /></strong></span><span><small>Rooms</small><strong>{hotel.availableRooms}</strong></span><span><small>Rating</small><strong>{hotel.rating} / 5</strong></span></div></div><div className="admin-record-actions"><button className="admin-icon-button" onClick={() => edit(hotel)} aria-label={`Edit ${hotel.name}`}><MaterialIcon name="edit" /></button><button className="admin-icon-button admin-icon-danger" onClick={() => remove(hotel._id)} aria-label={`Delete ${hotel.name}`}><MaterialIcon name="delete" /></button></div></article>)}</div>
                    {loading && <div className="admin-list-state">Loading hotels...</div>}{!loading && !filtered.length && <div className="admin-list-state"><AdminIcon name="hotels" /><h3>{hotels.length ? "No matching hotels" : "No hotels created"}</h3><p>Use the form to add a bookable hotel.</p></div>}
                </section>
            </div>
        </AdminShell>
    );
};

export default ManageHotels;
