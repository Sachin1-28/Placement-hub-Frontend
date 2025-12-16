import React, { useState } from "react";
import { MinusCircle, PlusCircle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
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
 
const SingleAccessFields: React.FC<AccessFieldsProps> = ({
  accessFields,
  setAccessFields,
  handleFieldSelectChange,
  handleCheckboxChange,
  handleAddAccessField,
  handleRemoveAccessField,
  modules,
  additionalSubmoduleFields,
  setAdditionalSubmoduleFields,
}) => {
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
  };
 
  const handleSubFieldSelectChange = (
    fieldName: string,
    value: string[],
    id: string,
    subFieldId?: string
  ) => {
    if (!subFieldId) {
      const updatedFields = accessFields.map((field) =>
        field.id === id ? { ...field, [fieldName]: value } : field
      );
      setAccessFields(updatedFields);
    } else {
      setAdditionalSubmoduleFields((prevFields) => ({
        ...prevFields,
        [id]: prevFields[id]?.map((subField) =>
          subField.id === subFieldId
            ? { ...subField, [fieldName]: value }
            : subField
        ),
      }));
    }
  };
 
  const handleAddAccessSubmoduleField = (moduleId: string) => {
    setAdditionalSubmoduleFields((prevFields) => ({
      ...prevFields,
      [moduleId]: [
        ...(prevFields[moduleId] || []),
        {
          id: `${moduleId}-${(prevFields[moduleId]?.length || 0) + 1}`,
          submodules: [],
          submodules_functionality: [],
        },
      ],
    }));
  };
 
  const handleRemoveAccessSubmoduleField = (
    moduleId: string,
    subFieldId: string
  ) => {
    setAdditionalSubmoduleFields((prevFields) => ({
      ...prevFields,
      [moduleId]: prevFields[moduleId].filter(
        (subField) => subField.id !== subFieldId
      ),
    }));
  };
 
  const isModuleSelected = (moduleName: string) => {
    return accessFields.some((field) => field.module === moduleName);
  };
 
  console.log("accessFields:", accessFields);
  console.log("additionalSubmoduleFields:", additionalSubmoduleFields);
  console.log("modules:", modules);
 
  return (
    <div className="mb-4">
      {accessFields.map((field, index) => (
        <div key={field.id} className="mb-4">
          <div className="flex items-center mb-2">
            <Select
              onValueChange={(value) =>
                handleFieldSelectChange("module", value, field.id)
              }
              value={field.module}
            >
              <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                <SelectValue placeholder="Select Module" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Module</SelectLabel>
                  {modules.map((module) => (
                    <SelectItem
                      key={module._id}
                      value={module.module}
                      disabled={isModuleSelected(module.module)}
                    >
                      {module.module}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
 
            {index === accessFields.length - 1 &&
              accessFields.length < modules.length && (
                <PlusCircle
                  onClick={handleAddAccessField}
                  className={`ml-2 text-green-500 cursor-pointer`}
                />
              )}
            {index !== 0 && (
              <MinusCircle
                onClick={() => handleRemoveAccessField(field.id)}
                className="ml-2 text-red-500 cursor-pointer"
              />
            )}
          </div>
          {field.module && (
            <>
              <div className="mb-2">Submodules:</div>
              <Select
                onValueChange={(value) =>
                  handleFieldSelectChange("submodules", value, field.id)
                }
                value={field.submodules}
                multiple
              >
                <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                  <SelectValue>
                    {field.submodules.join(", ") || "Select Submodules"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Submodules</SelectLabel>
                    {modules
                      .find((mod) => mod.module === field.module)
                      ?.access.map((submodule) => (
                        <SelectItem
                          key={submodule._id}
                          value={submodule.submodule}
                        >
                          {submodule.submodule}
                        </SelectItem>
                      ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {accessFields.map((field) => (
                <div key={field.id}>
                  <div className="mb-2 mt-4">Primary Submodule:</div>
                  <Select
                    onValueChange={(value) =>
                      handleSubFieldSelectChange("submodules", value, field.id)
                    }
                    value={field.submodules}
                    multiple
                  >
                    <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                      <SelectValue>
                        {field.submodules.join(", ") || "Select Submodules"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectLabel>Submodules</SelectLabel>
                        {modules
                          .find((mod) => mod.module === field.module)
                          ?.access.map((submodule) => (
                            <SelectItem
                              key={submodule.submodule}
                              value={submodule.submodule}
                            >
                              {submodule.submodule}
                            </SelectItem>
                          ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <div className="mb-2 mt-4">Submodule Functionalities:</div>
                  <div className="checkbox-list">
                    {field.submodules
                      .flatMap(
                        (submod) =>
                          modules
                            .find((mod) => mod.module === field.module)
                            ?.access.find((sub) => sub.submodule === submod)
                            ?.submodules_functionality || []
                      )
                      .map((func, idx) => (
                        <div key={idx} className="checkbox-item">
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
                  {additionalSubmoduleFields[field.id]?.map(
                    (subField, subIndex) => (
                      <div key={subField.id}>
                        <div className="mb-2 mt-4">Additional Submodule:</div>
                        <Select
                          onValueChange={(value) =>
                            handleFieldSelectChange(
                              "submodules",
                              value,
                              field.id,
                              subField.id
                            )
                          }
                          value={subField.submodules}
                          multiple
                        >
                          <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                            <SelectValue>
                              {subField.submodules.join(", ") ||
                                "Select Submodules"}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Submodules</SelectLabel>
                              {modules
                                .find((mod) => mod.module === field.module)
                                ?.access.map((submodule) => (
                                  <SelectItem
                                    key={submodule.submodule}
                                    value={submodule.submodule}
                                  >
                                    {submodule.submodule}
                                  </SelectItem>
                                ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                        <div className="mb-2 mt-4">
                          Submodule Functionalities:
                        </div>
                        <div className="checkbox-list">
                          {subField.submodules
                            .flatMap(
                              (submod) =>
                                modules
                                  .find((mod) => mod.module === field.module)
                                  ?.access.find(
                                    (sub) => sub.submodule === submod
                                  )?.submodules_functionality || []
                            )
                            .map((func, idx) => (
                              <div key={idx} className="checkbox-item">
                                <label>
                                  <input
                                    type="checkbox"
                                    value={func}
                                    checked={subField.submodules_functionality.includes(
                                      func
                                    )}
                                    onChange={(e) =>
                                      handleCheckboxChange(
                                        func,
                                        e.target.checked,
                                        field.id,
                                        subField.id
                                      )
                                    }
                                  />
                                  {func}
                                </label>
                              </div>
                            ))}
                        </div>
                        <MinusCircle
                          onClick={() =>
                            handleRemoveAccessSubmoduleField(
                              field.id,
                              subField.id
                            )
                          }
                          className="ml-2 text-red-500 cursor-pointer mt-2"
                        />
                      </div>
                    )
                  )}
                  <PlusCircle
                    onClick={() => handleAddAccessSubmoduleField(field.id)}
                    className={`ml-2 text-green-500 cursor-pointer mt-4`}
                  />
                </div>
              ))}
 
              <div className="mb-2 mt-4">Module Functionalities:</div>
              <CustomMultiSelectFunctionality
                options={
                  modules.find((mod) => mod.module === field.module)
                    ?.module_functionality || []
                }
                selectedValues={field.module_functionality}
                onChange={(selectedModules) =>
                  handleModuleSelectChange(field.id, selectedModules)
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
 
export default SingleAccessFields;