import React, { useState } from "react";

import CustomMultiSelectFunctionality from "./custom-select";

interface AccessField {
  id: string;
  module: string;
  submodules: string[];
  submodules_functionality: string[];
  module_functionality: string[];
}

interface Module {
  _id: string;
  module: string;
  module_functionality: string[];
  access: {
    submodule: string;
    submodules_functionality: string[];
    _id: string;
  }[];
}

interface AccessSubmoduleField {
  id: string;
  submodules: string[];
  submodules_functionality: string[];
}

interface AccessFieldsProps {
  accessFields: AccessField[];
  setAccessFields: React.Dispatch<React.SetStateAction<AccessField[]>>;
  handleFieldSelectChange: (
    type: string,
    value: string | string[],
    id?: string,
    subFieldId?: string
  ) => void;
  handleCheckboxChange: (
    func: string,
    checked: boolean,
    id: string,
    subFieldId?: string
  ) => void;
  handleAddAccessField: () => void;
  handleRemoveAccessField: (id: string) => void;
  modules: Module[];
  additionalSubmoduleFields: Record<string, AccessSubmoduleField[]>;
  setAdditionalSubmoduleFields: React.Dispatch<
    React.SetStateAction<Record<string, AccessSubmoduleField[]>>
  >;
}

const AccessFields: React.FC<AccessFieldsProps> = ({
  accessFields,
  setAccessFields,
  handleFieldSelectChange,
  handleCheckboxChange,
  handleAddAccessField,
  handleRemoveAccessField,
  modules = [],
  additionalSubmoduleFields,
  setAdditionalSubmoduleFields,
}) => {
  const [selectedToRemove, setSelectedToRemove] = useState<string | null>(null);
  const [submoduleToRemove, setSubmoduleToRemove] = useState<{
    moduleId: string;
    subFieldId: string;
  } | null>(null);
  const handleModuleSelectChange = (
    fieldId: string,
    selectedModules: string[]
  ) => {
    const updatedFields = accessFields.map((field) =>
      field.id === fieldId
        ? { ...field, module_functionality: selectedModules }
        : field
    );
    setAccessFields(updatedFields);
    console.log(
      `Updated module_functionality for field ${fieldId}:`,
      selectedModules
    );
  };

  return (
    <div className="mb-4">
      {/* <label className="block mb-1 font-bold">Select Module :</label> */}
      {accessFields?.map((field, index) => (

        <div
          key={field.id}
          className="mb-4 border rounded-lg p-4 dark:bg-[#1a2234] bg-gray-200"
        >
          <div className="mb-2 font-bold">Module :</div>
          <div className="flex items-center mb-2">
            <input
              type="text"
              value={field.module}
              readOnly
              className="w-full border px-2 py-2 rounded dark:bg-[#020817] dark:text-white"
            />
          </div>
          {field.module && (
            <>
              {field.submodules.length > 0 && (
                <div>
                  
                  {field.submodules.map((submodule, submoduleIndex) => (

                    
                    <div
                      key={`${field.id}-${submoduleIndex}`}
                      className="mb-4"
                    >
                       <div className="mb-2 font-bold">Submodules :</div>
                      <div className="flex items-center mb-2">
                      <input
                          type="text"
                          value={submodule}
                          readOnly
                          className="w-full border px-2 py-2 rounded dark:bg-[#020817] dark:text-white"
                        />
                      </div>

                      <div className="mb-2 mt-2 font-bold">
                        Submodule Functionalities :
                      </div>
                      <div className="checkbox-list">
                        {modules
                          .find((mod) => mod.module === field.module)
                          ?.access.find((sub) => sub.submodule === submodule)
                          ?.submodules_functionality.map((func) => (
                            <div key={func} className="checkbox-item">
                              <label>
                                <input
                                  type="checkbox"
                                  value={func}
                                  checked={field.submodules_functionality.includes(
                                    func
                                  )}
                                  onChange={(e) =>
                                    handleCheckboxChange(
                                      func,
                                      e.target.checked,
                                      field.id
                                    )
                                  }
                                />
                                {func}
                              </label>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="mb-2 mt-4 font-bold">Module Functionalities :</div>
              <CustomMultiSelectFunctionality
                options={
                  modules.find((mod) => mod.module === field.module)
                    ?.module_functionality || []
                }
                selectedValues={field.module_functionality}
                onChange={(selectedValues) =>
                  handleModuleSelectChange(field.id, selectedValues)
                }
                darkMode={true} // Adjust as per your requirement
              />
            </>
          )}
        </div>
      ))}
    </div>
  );
};

export default AccessFields;
