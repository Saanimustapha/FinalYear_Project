import React from "react";

type AppButtonProps = {
  widthClass?: string;
  heightClass?: string;
  fontSizeClass?: string;
  text: string;
  alt?: boolean;
  disabled?: boolean;
  onClick?: () => void; // Optional onClick handler for flexibility
};

const AppButton: React.FC<AppButtonProps> = ({
  widthClass,
  fontSizeClass,
  text,
  alt,
  disabled,
  onClick,
}) => {
  return (
    <button
      type="button" // Changed from submit to button for general use
      onClick={onClick}
      disabled={disabled}
      className={`border py-2 px-4 rounded transition-colors duration-300 ${widthClass} ${fontSizeClass} ${(disabled)
        ? "bg-outline border-outline text-white cursor-not-allowed"
        : alt
          ? "bg-white text-primary border-primary hover:bg-primary hover:text-white cursor-pointer"
          : "bg-primary hover:bg-primary-dark cursor-pointer text-white "
        }`}
    >
      {disabled ? 
        <div className="mx-auto w-6 h-6  border-3 border-gray-300 border-t-primary rounded-full animate-spin" />
        : text}
    </button>
  );
};

export default AppButton;
