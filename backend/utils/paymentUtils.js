const normalizeCardNumber = (value = "") => value.replace(/\D/g, "");

const detectCardBrand = (cardNumber) => {
    if (/^4\d{12}(\d{3}){0,2}$/.test(cardNumber)) return "Visa";
    if (/^5[1-5]\d{14}$/.test(cardNumber)) return "Mastercard";
    if (/^3[47]\d{13}$/.test(cardNumber)) return "American Express";
    if (/^6(?:011|5\d{2})\d{12}$/.test(cardNumber)) return "Discover";
    return "Card";
};

const isValidCardNumber = (cardNumber) => {
    if (!/^\d{13,19}$/.test(cardNumber)) return false;

    let sum = 0;
    let shouldDouble = false;
    for (let index = cardNumber.length - 1; index >= 0; index -= 1) {
        let digit = Number(cardNumber[index]);
        if (shouldDouble) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
        shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
};

const validateFakeCardPayment = (paymentDetails = {}) => {
    const holderName = paymentDetails.holderName?.trim() || "";
    const cardNumber = normalizeCardNumber(paymentDetails.cardNumber);
    const cvv = `${paymentDetails.cvv || ""}`.replace(/\D/g, "");
    const [month = "", year = ""] = `${paymentDetails.expiry || ""}`.replace(/\s/g, "").split("/");

    if (holderName.length < 3) return { error: "Cardholder name is required" };
    if (!isValidCardNumber(cardNumber)) return { error: "Enter a valid card number" };
    if (!/^\d{2}$/.test(month) || Number(month) < 1 || Number(month) > 12) return { error: "Enter a valid expiry month" };
    if (!/^\d{2}$/.test(year)) return { error: "Enter a valid expiry year" };

    const now = new Date();
    const expiryYear = Number(year);
    const expiryMonth = Number(month);
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;
    if (expiryYear < currentYear || (expiryYear === currentYear && expiryMonth < currentMonth)) {
        return { error: "Card has expired" };
    }
    if (!/^\d{3,4}$/.test(cvv)) return { error: "Enter a valid CVV" };

    return {
        holderName,
        brand: detectCardBrand(cardNumber),
        last4: cardNumber.slice(-4),
        expiryMonth: month,
        expiryYear: year
    };
};

module.exports = { validateFakeCardPayment };
