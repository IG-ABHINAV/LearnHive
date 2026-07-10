import React from "react";

const HighlightText = ({ text }) => {
  return (
    <span className="bg-gradient-to-r from-brand-500 via-brand-400 to-grape-500 bg-clip-text text-transparent">
      {text}
    </span>
  );
};

export default HighlightText;
