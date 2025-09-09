"use client";

import React from "react";
import { Field } from "formik";
import { BiChevronDown } from "react-icons/bi";

interface SelectInputProps {
    name: string; // Name for Formik field
    label: string;
    labelExtra?: string;
    placeholder?: string;
    options: { value: any; label: string }[];
}

const FormikAppSelectInput: React.FC<SelectInputProps> = ({
    name,
    label,
    labelExtra,
    placeholder,
    options,
}) => {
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
                {({ field, meta }: any) => (
                    <>
                        <div className="relative cursor-pointer">
                            <select
                                {...field}
                                className={`w-full text-sm border rounded py-2 px-3 appearance-none bg-inputbg focus:outline-none ${meta.touched && meta.error
                                    ? "border-red-500"
                                    : "border-outline"
                                    }`}
                            >
                                <option value="" disabled>
                                    {placeholder || "Select an option"}
                                </option>
                                {options.map((option, index) => (
                                    <option key={index} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-placeholder pointer-events-none">
                                <BiChevronDown
                                   size={"1.3rem"}
                                />
                            </div>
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

export default FormikAppSelectInput;
