import React, { useState } from "react";

interface CustomMultiSelectProps {
  options: string[];
  selectedValues: string[];
  onChange: (selectedValues: string[]) => void;
  darkMode?: boolean;
}

const ModuleFunctionalitySelect: React.FC<CustomMultiSelectProps> = ({
  options,
  selectedValues = [],
  onChange,
  darkMode = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleCheckboxChange = (option: string) => {
    const newSelectedValues = selectedValues.includes(option)
      ? selectedValues.filter((value) => value !== option)
      : [...selectedValues, option];

    onChange(newSelectedValues);
    setIsOpen(false); // Close dropdown after selection
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full border px-2 py-1 rounded ${
          darkMode ? "dark:bg-[#020817] dark:text-white" : ""
        } ${isOpen ? "border-blue-500" : "border-gray-300"}`}
      >
        {selectedValues.length > 0
          ? selectedValues.join(", ")
          : "Select Options"}
      </button>
      {isOpen && (
        <div
          className={`absolute z-10 mt-1 w-full bg-white border rounded shadow-lg ${
            darkMode ? "dark:bg-[#020817] dark:text-white border-gray-600" : ""
          }`}
        >
          {options.map((option) => (
            <label key={option} className="block px-4 py-2">
              <input
                type="checkbox"
                value={option}
                checked={selectedValues.includes(option)}
                onChange={() => handleCheckboxChange(option)}
              />
              {option}
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

export default ModuleFunctionalitySelect;
