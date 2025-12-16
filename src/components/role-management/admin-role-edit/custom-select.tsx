import React, { useState, useEffect } from "react";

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
  const [localSelectedValues, setLocalSelectedValues] =
    useState<string[]>(selectedValues);

  useEffect(() => {
    console.log("Updated selectedValues:", selectedValues);
    setLocalSelectedValues(selectedValues);
  }, [selectedValues]);

  const handleCheckboxChange = (option: string) => {
    const newSelectedValues = localSelectedValues.includes(option)
      ? localSelectedValues.filter((value) => value !== option)
      : [...localSelectedValues, option];

    setLocalSelectedValues(newSelectedValues);
    onChange(newSelectedValues);
  };

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
    console.log("Dropdown toggled. Is open:", !isOpen);
  };
  const dropdownContentClass = options.length > 3 
    ? "max-h-32 overflow-y-auto" 
    : "";

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggleDropdown}
        className={`w-full border px-2 py-1 rounded bg-gray-50 ${
          darkMode ? "dark:bg-[#020817] dark:text-white" : ""
        }`}
      >
        {localSelectedValues.length > 0
          ? localSelectedValues.join(", ")
          : "Select Module Functionalities"}
      </button>
      {isOpen && (
        <div
        className={`mt-1 w-full bg-white border rounded shadow-lg ${
          darkMode ? "dark:bg-[#020817] dark:text-white border-gray-600" : ""
        } ${dropdownContentClass}`}
      >
          {options.map((option) => (
            <label key={option} className="block px-4 py-2">
              <input
                type="checkbox"
                value={option}
                checked={localSelectedValues.includes(option)}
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
