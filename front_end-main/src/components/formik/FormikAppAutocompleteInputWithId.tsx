"use client";

import React, { useState } from "react";
import { Field, ErrorMessage } from "formik";

interface OptionType {
  id: string;
  label: string;
}

interface InputFieldProps {
  name: string;
  label: string;
  labelExtra?: string;
  placeholder?: string;
  options: OptionType[];
  onSelect?: (item: OptionType) => void; // callback to set the ID in Formik
}

const FormikAppAutocompleteInputWithId: React.FC<InputFieldProps> = ({
  name,
  label,
  labelExtra,
  placeholder = "",
  options = [],
  onSelect,
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFieldValue: any
  ) => {
    const value = e.target.value;
    setInputValue(value);
    setShowDropdown(true);
  };

  const handleOptionClick = (option: OptionType, setFieldValue: any) => {
    setInputValue(option.label);
    setShowDropdown(false);

    // Pass the id to Formik (or custom callback)
    if (onSelect) {
      onSelect(option);
    } else {
      setFieldValue(name, option.id);
    }
  };

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(inputValue.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-[0.5rem] justify-between relative">
      {label && (
        <label className="font-medium text-xs text-headertext">
          {label}{" "}
          <span className="text-placeholder">
            {labelExtra && `(${labelExtra})`}
          </span>
        </label>
      )}
      <Field name={name}>
        {({ field, meta, form: { setFieldValue } }: any) => (
          <>
            <div className="relative">
              <input
                value={inputValue}
                placeholder={placeholder}
                type="text"
                onChange={(e) => handleInputChange(e, setFieldValue)}
                onFocus={() => setShowDropdown(true)}
                className={`w-full text-sm border rounded py-2 px-3 
                  focus:outline-none ${
                    meta.touched && meta.error
                      ? "border-red-500"
                      : "border-outline"
                  }`}
              />
              {showDropdown && filteredOptions.length > 0 && (
                <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 rounded shadow-sm max-h-40 overflow-y-auto">
                  {filteredOptions.map((option, index) => (
                    <div
                      key={index}
                      onClick={() => handleOptionClick(option, setFieldValue)}
                      className="px-3 py-2 text-[0.83rem] text-gray-500 cursor-pointer hover:bg-gray-100"
                    >
                      {option.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
            {meta.touched && meta.error && (
              <div className="text-red-500 text-xs">{meta.error}</div>
            )}
          </>
        )}
      </Field>
    </div>
  );
};

export default FormikAppAutocompleteInputWithId;
