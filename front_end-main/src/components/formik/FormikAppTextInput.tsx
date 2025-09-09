"use client";

import React, { useState } from "react";
import { Field, ErrorMessage } from "formik";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";

interface InputFieldProps {
    name: string; // Name for Formik field
    label: string;
    labelExtra?: string;
    placeholder?: string;
    type?: string;
}

const FormikAppTextInput: React.FC<InputFieldProps> = ({
    name,
    label,
    labelExtra,
    placeholder = "",
    type = "text",
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPasswordType = type === "password";

    return (
        <div className="flex flex-col gap-[0.5rem] justify-between relative">
            {
                label &&
                <label className="font-medium text-xs text-headertext">
                    {label}{" "}
                    <span className="text-placeholder">{labelExtra && `(${labelExtra})`}</span>
                </label>
            }
            <Field name={name}>
                {({ field, meta }: any) => (
                    <>
                        <div className="relative">
                            <input
                                {...field}
                                type={isPasswordType && showPassword ? "text" : type}
                                placeholder={placeholder}
                                className={`w-full text-sm border rounded py-2 px-3 
                               focus:outline-none ${meta.touched && meta.error ? "border-red-500" : "border-outline"
                                    }`}
                            />
                            {isPasswordType && (
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-placeholder focus:outline-none"
                                >
                                    {showPassword ? <AiOutlineEye className="w-5 h-5" /> : <AiOutlineEyeInvisible className="w-5 h-5" />}
                                </button>
                            )}
                        </div>
                        {meta.touched && meta.error && <div className="text-red-500 text-xs">{meta.error}</div>}
                    </>
                )}
            </Field>
        </div>
    );
};

export default FormikAppTextInput;
