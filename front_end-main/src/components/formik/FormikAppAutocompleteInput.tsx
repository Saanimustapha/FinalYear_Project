"use client";

import React, { useState } from "react";
import { Field, ErrorMessage } from "formik";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

interface InputFieldProps {
  name: string;
  label: string;
  labelExtra?: string;
  placeholder?: string;
  options: string[];
}

const FormikAppAutocompleteInput: React.FC<InputFieldProps> = ({
  name,
  label,
  labelExtra,
  placeholder = "",
  options = [],
}) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [filteredOptions, setFilteredOptions] = useState<string[]>(options);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, setFieldValue: any) => {
    const value = e.target.value;
    setFieldValue(name, value);

    const filtered = options.filter((option) =>
      option.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredOptions(filtered);
    setShowDropdown(true);
  };

  const handleOptionClick = (option: string, setFieldValue: any) => {
    setFieldValue(name, option);
    setShowDropdown(false);
  };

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
                {...field}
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
                      {option}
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

export default FormikAppAutocompleteInput;
