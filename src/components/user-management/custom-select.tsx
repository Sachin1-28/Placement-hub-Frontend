import React, { useState } from "react";
 
interface CustomMultiSelectFunctionalityProps {
  options?: string[]; // Optional, with a default value
  selectedValues?: string[]; // Optional, with a default value
  onChange: (selectedValues: string[]) => void;
  darkMode?: boolean;
}
 
const CustomMultiSelectFunctionality: React.FC<
  CustomMultiSelectFunctionalityProps
> = ({
  options = [], // Default to an empty array if not provided
  selectedValues = [], // Default to an empty array if not provided
  onChange,
  darkMode = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
 
  const handleCheckboxChange = (option: string) => {
    const newSelectedValues = selectedValues.includes(option)
      ? selectedValues.filter((value) => value !== option)
      : [...selectedValues, option];
 
    onChange(newSelectedValues);
  };
 
  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };
 
  const handleCheckboxClick = (option: string) => {
    handleCheckboxChange(option);
    setIsOpen(false);
  };
 
  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleDropdown}
        className={`w-full border px-2 py-1 rounded ${
          darkMode ? "dark:bg-[#020817] dark:text-white" : ""
        }`}
      >
        {selectedValues.length > 0
          ? selectedValues.join(", ")
          : "Select Module Functionalities"}
      </button>
      {isOpen && (
        <div
          className={`absolute z-10 mt-1 w-full bg-white border rounded shadow-lg ${
            darkMode ? "dark:bg-[#020817] dark:text-white border-gray-600" : ""
          }`}
        >
          {options.map((option) => (
            <label
              key={option}
              className="block px-4 py-2"
              onClick={() => handleCheckboxClick(option)}
            >
              <input
                type="checkbox"
                value={option}
                checked={selectedValues.includes(option)}
                onChange={() => handleCheckboxChange(option)}
                className="mr-2"
              />
              {option}
            </label>
          ))}
        </div>
      )}
    </div>
  );
};
 
export default CustomMultiSelectFunctionality;