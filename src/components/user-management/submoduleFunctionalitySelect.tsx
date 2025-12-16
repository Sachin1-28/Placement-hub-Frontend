import React, { useState, useEffect } from "react";
import { Select, SelectContent, SelectGroup, SelectItem } from "../ui/select";

interface AccessConfig {
  submodule: string;
  submodules_functionality: string[];
}

interface SubmoduleFunctionalitySelectProps {
  options: string[];
  selectedValues: string[];
  onChange: (selectedValues: string[]) => void;
  darkMode?: boolean;
}

const SubmoduleFunctionalitySelect: React.FC<
  SubmoduleFunctionalitySelectProps
> = ({ options, selectedValues, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [functionalityOptions, setFunctionalityOptions] = useState<string[]>(
    []
  );
  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedOptions = Array.from(
      e.target.selectedOptions,
      (option) => option.value
    );
    onChange(selectedOptions);
  };

  useEffect(() => {
    // Reset functionality options when options change
    setFunctionalityOptions([]);
  }, [options]);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const handleCheckboxChange = (option: string) => {
    const newSelectedValues = selectedValues.includes(option)
      ? selectedValues.filter((value) => value !== option)
      : [...selectedValues, option];
    onChange(newSelectedValues);
  };

  const handleSubmoduleSelect = (submodule: string) => {
    const selectedSubmodule = options.find(
      (opt) => opt.submodule === submodule
    );
    if (selectedSubmodule) {
      setFunctionalityOptions(selectedSubmodule.submodules_functionality || []); // Access submodules_functionality safely
    } else {
      setFunctionalityOptions([]);
    }
    setIsOpen(false); // Close dropdown after selecting a submodule
  };

  return (
    <div className="mb-4">
      <Select
        multiple
        value={selectedValues}
        onChange={handleSelectChange}
        className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white"
      >
        <SelectContent>
          <SelectGroup>
            {options.map((option) => (
              <SelectItem key={option} value={option}>
                {option}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
};

export default SubmoduleFunctionalitySelect;
