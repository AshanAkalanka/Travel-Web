import useCurrency from "../context/useCurrency";

const Price = ({ amount }) => {
    const { formatPrice } = useCurrency();
    return formatPrice(amount);
};

export default Price;
