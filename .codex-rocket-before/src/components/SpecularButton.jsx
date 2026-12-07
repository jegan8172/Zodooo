import { useState } from "react";
import "./SpecularButton.css";

function SpecularButton({ children, className = "", tint = "#FF7A1A", textColor = "#FFFFFF", radius = 14, size = "default", onClick, ...props }) {
  const [pointer, setPointer] = useState({ x: 50, y: 50 });

  const handlePointerMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setPointer({ x: ((event.clientX - rect.left) / rect.width) * 100, y: ((event.clientY - rect.top) / rect.height) * 100 });
  };

  return (
    <button
      type="button"
      className={`specular-button${size === "compact" ? " specular-button--compact" : ""}${className ? ` ${className}` : ""}`}
      style={{ "--sb-tint": tint, "--sb-text": textColor, "--sb-radius": `${radius}px`, "--sb-x": `${pointer.x}%`, "--sb-y": `${pointer.y}%` }}
      onPointerMove={handlePointerMove}
      onClick={onClick}
      {...props}
    >
      <span className="specular-button__label">{children}</span>
    </button>
  );
}

export default SpecularButton;
