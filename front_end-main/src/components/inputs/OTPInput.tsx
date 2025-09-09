"use client";

import React, { useState, useEffect } from "react";

interface OTPInputProps {
  numInputs: number;
  value?: string;
  onChange?: (value: string) => void;
}

const OTPInput: React.FC<OTPInputProps> = ({
  numInputs,
  value,
  onChange,
}) => {
  const [otp, setOtp] = useState<string[]>(Array(numInputs).fill(""));

  useEffect(() => {
    if (value?.length === numInputs) {
      setOtp(value.split(""));
    }
  }, [value, numInputs]);

  const handleChange = (val: string, index: number, target: HTMLInputElement) => {
    if (!/^\d*$/.test(val)) return;

    const updatedOtp = [...otp];
    updatedOtp[index] = val;
    setOtp(updatedOtp);

    if (onChange) {
      onChange(updatedOtp.join(""));
    }

    if (val && index < numInputs - 1) {
      const nextInput = target.nextElementSibling as HTMLInputElement;
      nextInput?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    const target = e.target as HTMLInputElement;
    if (e.key === "Backspace") {
      if (!target.value && index > 0) {
        const prevInput = target.previousElementSibling as HTMLInputElement;
        prevInput?.focus();
      }
    }
  };

  return (
    <div className="flex gap-[0.5rem] sm:gap-[0.75rem]">
      {otp.map((digit, index) => (
        <input
          key={index}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digit}
          onChange={(e) => handleChange(e.target.value, index, e.target)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          className="text-2xl text-center w-full max-w-[3.13rem] h-[2.5rem] rounded border py-2 px-3 border-outline focus:outline-none"
        />
      ))}
    </div>
  );
};

export default OTPInput;
