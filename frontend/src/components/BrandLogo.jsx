import logo from "../assets/logo1.png";

const BrandLogo = ({ className = "" }) => (
    <span className={`brand-logo-asset ${className}`.trim()} aria-hidden="true">
        <img src={logo} alt="" />
    </span>
);

export default BrandLogo;
