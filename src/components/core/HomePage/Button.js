import React from "react";
import { Link } from "react-router-dom";

const Button = ({ children, active, linkto, variant }) => {
  const base = active || variant === "primary" ? "btn-primary" : variant === "grape" ? "btn-grape" : variant === "dark" ? "btn-dark" : "btn-ghost";
  return (
    <Link to={linkto} className={base}>
      {children}
    </Link>
  );
};

export default Button;
