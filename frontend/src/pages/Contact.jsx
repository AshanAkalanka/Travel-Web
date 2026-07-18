import { useState } from "react";
import MaterialIcon from "../components/MaterialIcon";

const Contact = () => {
    const [submitted, setSubmitted] = useState(false);
    const [form, setForm] = useState({ firstName: "", lastName: "", email: "", subject: "", message: "" });

    const handleSubmit = (e) => {
        e.preventDefault();
        setSubmitted(true);
        setForm({ firstName: "", lastName: "", email: "", subject: "", message: "" });
    };

    return (
        <section className="contact-page">
            {/* Blue Banner Header */}
            <div className="contact-banner">
                <h1 className="contact-banner-title">CONTACT US</h1>
            </div>

            <div className="contact-body container">
                {/* Intro Text */}
                <div className="contact-intro">
                    <p>
                        Have a question about your upcoming trip, a tour booking, or need help with your account? 
                        We're here to help. Reach out to our friendly support team anytime.
                    </p>
                    <p>
                        TravelGo is dedicated to making every journey smooth and memorable. Whether you're planning 
                        your first adventure or your fiftieth, our team is ready to assist you with destination 
                        recommendations, booking inquiries, and everything in between. We value every traveler and 
                        strive to respond promptly.
                    </p>
                    <div className="contact-divider">/</div>
                    <p className="contact-form-intro">
                        Write to us at <strong>hello@travelgo.com</strong> or simply fill this form<br />
                        and we'll get back to you shortly:
                    </p>
                </div>

                {/* Form */}
                {submitted ? (
                    <div className="contact-success">
                        <p><MaterialIcon name="check_circle" filled /> Thank you! Your message has been received. We'll get back to you soon.</p>
                    </div>
                ) : (
                    <form className="contact-form" onSubmit={handleSubmit}>
                        <div className="contact-form-row">
                            <div className="contact-form-field">
                                <label>First name *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.firstName}
                                    onChange={(e) => setForm((c) => ({ ...c, firstName: e.target.value }))}
                                />
                            </div>
                            <div className="contact-form-field">
                                <label>Last name *</label>
                                <input
                                    type="text"
                                    required
                                    value={form.lastName}
                                    onChange={(e) => setForm((c) => ({ ...c, lastName: e.target.value }))}
                                />
                            </div>
                        </div>
                        <div className="contact-form-row">
                            <div className="contact-form-field">
                                <label>Email *</label>
                                <input
                                    type="email"
                                    required
                                    value={form.email}
                                    onChange={(e) => setForm((c) => ({ ...c, email: e.target.value }))}
                                />
                            </div>
                            <div className="contact-form-field">
                                <label>Subject</label>
                                <input
                                    type="text"
                                    value={form.subject}
                                    onChange={(e) => setForm((c) => ({ ...c, subject: e.target.value }))}
                                />
                            </div>
                        </div>
                        <div className="contact-form-field">
                            <label>Message</label>
                            <textarea
                                rows={5}
                                value={form.message}
                                onChange={(e) => setForm((c) => ({ ...c, message: e.target.value }))}
                            />
                        </div>
                        <div className="contact-form-submit">
                            <button className="contact-submit-btn" type="submit">Submit</button>
                        </div>
                    </form>
                )}
            </div>
        </section>
    );
};

export default Contact;
