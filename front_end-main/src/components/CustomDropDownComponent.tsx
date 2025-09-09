import React, { useState } from "react";
import { BiChevronDown } from "react-icons/bi";

interface DropdownOption {
  label: string;
  value: string;
}

interface CustomDropdownProps {
  options: DropdownOption[];
  selected: string;
  onSelect: (value: string) => void;
}

const CustomDropdown: React.FC<CustomDropdownProps> = ({
  options,
  selected,
  onSelect,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const selectedLabel =
    options.find((option) => option.value === selected)?.label || "Select";

  return (
    <div className="relative text-sm">
      <div
        className="bg-white border border-gray-300 px-[1rem] py-[0.4rem] flex gap-[0.5rem] items-center cursor-pointer"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div>{selectedLabel}</div>
        <BiChevronDown size={"1.125rem"} />
      </div>

      {isOpen && (
        <div className="absolute z-[2] bg-white mt-1 shadow-md rounded-md w-full">
          {options.map((option) => (
            <div
              key={option.value}
              className="bg-white py-[0.4rem] px-[1rem] flex justify-start w-full cursor-pointer hover:bg-gray-100"
              onClick={() => {
                onSelect(option.value);
                setIsOpen(false);
              }}
            >
              <div className="truncate">{option.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CustomDropdown;
