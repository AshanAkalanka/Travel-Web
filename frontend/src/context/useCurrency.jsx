import { useContext } from "react";
import CurrencyContext from "./CurrencyContext";

const useCurrency = () => useContext(CurrencyContext);

export default useCurrency;
