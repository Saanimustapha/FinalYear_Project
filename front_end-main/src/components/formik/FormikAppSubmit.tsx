"use client";

import React from "react";
import { useFormikContext } from "formik";

type AppButtonProps = {
  widthClass: string;
  heightClass?: string;
  fontSizeClass?: string;
  text: string;
  alt?: boolean;
  disabled?: boolean;
};

const FormikAppSubmit: React.FC<AppButtonProps> = ({
  widthClass,
  fontSizeClass,
  text,
  alt,
  disabled,
}) => {
  const { handleSubmit, isSubmitting } = useFormikContext();

  return (
    <button
      type="submit"
      onClick={() => handleSubmit()}
      disabled={disabled || isSubmitting}
      className={`w-full border py-2 px-4 rounded transition-colors ${widthClass} ${fontSizeClass} ${(disabled || isSubmitting)
        ? "bg-outline border-outline text-white cursor-not-allowed"
        : alt
          ? "bg-white text-primary border-primary cursor-pointer"
          : "bg-primary-dark hover:bg-primary cursor-pointer text-white "
        }`}
    >
      {isSubmitting ?
        <div className="mx-auto w-6 h-6  border-3 border-gray-300 border-t-primary rounded-full animate-spin" />
        : text}
    </button>
  );
};

export default FormikAppSubmit;
