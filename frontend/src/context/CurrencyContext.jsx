import { createContext, useCallback, useEffect, useMemo, useState } from "react";

const CurrencyContext = createContext(null);

const currencies = {
    USD: { label: "USD", rate: 1, locale: "en-US" },
    LKR: { label: "LKR", rate: 300, locale: "en-LK" },
    EUR: { label: "EUR", rate: 0.92, locale: "en-IE" },
    GBP: { label: "GBP", rate: 0.78, locale: "en-GB" },
    AUD: { label: "AUD", rate: 1.52, locale: "en-AU" },
    JPY: { label: "JPY", rate: 157, locale: "ja-JP" }
};

export const CurrencyProvider = ({ children }) => {
    const [currency, setCurrency] = useState(() => {
        const savedCurrency = localStorage.getItem("travelgoCurrency");
        return currencies[savedCurrency] ? savedCurrency : "USD";
    });

    useEffect(() => {
        localStorage.setItem("travelgoCurrency", currency);
    }, [currency]);

    const formatPrice = useCallback((baseAmount) => {
        const amount = Number(baseAmount || 0) * currencies[currency].rate;
        return new Intl.NumberFormat(currencies[currency].locale, {
            style: "currency",
            currency,
            maximumFractionDigits: 0
        }).format(amount);
    }, [currency]);

    const value = useMemo(() => ({
        currency,
        setCurrency,
        formatPrice,
        currencies
    }), [currency, formatPrice]);

    return <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>;
};

export default CurrencyContext;
