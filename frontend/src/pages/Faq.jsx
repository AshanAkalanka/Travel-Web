import { useState } from "react";

const faqs = [
    {
        question: "How do I make a booking?",
        answer: "Browse our tours or locations, select the one you like, and click 'Book Now'. You'll be guided through the checkout process where you can choose dates, number of travelers, and payment method."
    },
    {
        question: "How do payments work?",
        answer: "You can complete bookings with card, PayPal, or bank transfer options through the built-in secure checkout flow. All transactions are encrypted and protected."
    },
    {
        question: "Where can I find my booking details?",
        answer: "Navigate to 'My Bookings' from the navigation bar. All your confirmed, pending, and past bookings are listed there with full details."
    },
    {
        question: "How can I verify the status of my booking?",
        answer: "Log in to your account and go to 'My Bookings'. Each booking shows its current status — Confirmed, Pending, or Cancelled — along with the booking reference number."
    },
    {
        question: "Can I cancel or modify my booking?",
        answer: "Yes. Travelers can cancel from the My Bookings page. Modifications can be requested by contacting our support team at hello@travelgo.com with your booking reference."
    },
    {
        question: "When will I receive my refund after cancellation?",
        answer: "Refunds are typically processed within 5–10 business days depending on your bank or payment provider. You'll receive a confirmation email once the refund has been initiated."
    },
    {
        question: "Can I save tours for later?",
        answer: "Yes. Use the heart icon on any location or tour card to add it to your Wishlist. You can view and manage all saved items from the Wishlist page."
    },
    {
        question: "Do tours show traveler reviews?",
        answer: "Each tour includes a rating summary and review section so you can compare real traveler feedback before making a decision."
    },
    {
        question: "How do I contact TravelGo support?",
        answer: "You can reach us via the Contact page, or email us directly at hello@travelgo.com. Our support team is available daily from 8:00 AM to 8:00 PM."
    }
];

const Faq = () => {
    const [openIndex, setOpenIndex] = useState(null);

    const toggle = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section className="faq-page">
            <div className="container faq-container">
                <div className="faq-header">
                    <h1 className="faq-title">Frequently Asked Questions</h1>
                    <p className="faq-subtitle">Quick answers for payments, bookings, and planning your next trip.</p>
                </div>

                <div className="faq-accordion">
                    {faqs.map((item, index) => (
                        <div
                            key={index}
                            className={`faq-item ${openIndex === index ? "faq-item-open" : ""}`}
                        >
                            <button
                                className="faq-question"
                                onClick={() => toggle(index)}
                                aria-expanded={openIndex === index}
                            >
                                <span>{item.question}</span>
                                <span className="faq-chevron">
                                    {openIndex === index ? "∧" : "∨"}
                                </span>
                            </button>
                            {openIndex === index && (
                                <div className="faq-answer">
                                    <p>{item.answer}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Faq;
