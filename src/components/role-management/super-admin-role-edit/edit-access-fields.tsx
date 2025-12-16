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
} from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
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

  const handleSubFieldSelectChange = (
    fieldName: string,
    value: string | string[],
    id: string,
    subFieldId?: string
  ) => {
    const stringValue = Array.isArray(value) ? value.join(",") : value;  // Ensure it's a string
  
    if (!subFieldId) {
      const updatedFields = accessFields.map((field) =>
        field.id === id ? { ...field, [fieldName]: [stringValue] } : field  // Convert to string[]
      );
      setAccessFields(updatedFields);
    } else {
      setAccessFields((prevFields) =>
        prevFields.map((field) =>
          field.id === id
            ? {
                ...field,
                submodules: field.submodules.map((sub, idx) =>
                  `${field.id}-${idx}` === subFieldId ? stringValue : sub
                ),
              }
            : field
        )
      );
    }
  };
  

  const handleRemoveAccessSubmoduleField = (
    moduleId: string,
    subFieldId: string
  ) => {
    setSubmoduleToRemove({ moduleId, subFieldId });
  };

  const confirmRemoveAccessSubmoduleField = () => {
    if (submoduleToRemove) {
      const { moduleId, subFieldId } = submoduleToRemove;
      setAccessFields((prevFields) =>
        prevFields.map((field) =>
          field.id === moduleId
            ? {
              ...field,
              submodules: field.submodules.filter(
                (_, index) => `${field.id}-${index}` !== subFieldId
              ),
              submodules_functionality: field.submodules_functionality.filter(
                (func) => !field.submodules.includes(subFieldId)
              ),
            }
            : field
        )
      );
      setSubmoduleToRemove(null);
    }
  };

  const isModuleSelected = (moduleName: string) => {
    return accessFields.some((field) => field.module === moduleName);
  };

  const isSubmoduleSelected = (submoduleName: string, fieldId: string) => {
    return accessFields.some(
      (field) =>
        field.id === fieldId && field.submodules.includes(submoduleName)
    );
  };

  const handleAddAccessSubmoduleField = (moduleId: string) => {
    setAccessFields((prevFields) =>
      prevFields.map((field) =>
        field.id === moduleId
          ? { ...field, submodules: [...field.submodules, ""] }
          : field
      )
    );
  };

  const dropdownContentClass =
    modules.length > 3 ? "max-h-32 overflow-y-auto" : "";

  return (
    <div className="mb-4">
      {accessFields?.map((field, index) => (
        <div
          key={field.id}
          className="mb-4 border rounded-lg p-4 dark:bg-[#1a2234] bg-gray-200"
        >
          <div className="mb-2 font-bold">Module :</div>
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
                  <div
                    className={`mt-1 w-full bg-white border rounded shadow-lg ${dropdownContentClass}`}
                  >
                    {modules.map((module) => (
                      <SelectItem
                        key={module._id}
                        value={module.module}
                        disabled={isModuleSelected(module.module)}
                      >
                        {module.module}
                      </SelectItem>
                    ))}
                  </div>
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
            {index !== -1 && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <MinusCircle
                    onClick={() => setSelectedToRemove(field.id)}
                    className="ml-2 text-red-500 cursor-pointer"
                  />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      Are you sure to remove the module?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                      Once when you remove this module you won't be able to add
                      this module again. If you want to retrive the module then
                      you need to contact the super admin
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel
                      onClick={() => setSelectedToRemove(null)}
                    >
                      Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleRemoveAccessField(field.id)}
                    >
                      Remove
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </div>
          {field.module && (
            <>
              {/* <div className="mb-2">Submodules:</div> */}
              {field.submodules.map((submodule, submoduleIndex) => (
                <div key={`${field.id}-${submoduleIndex}`} className="mb-4">
                  <div className="mb-2 font-bold">Submodules :</div>
                  <div className="flex items-center mb-2">
                    <Select
                      onValueChange={(value) =>
                        handleSubFieldSelectChange(
                          "submodules",
                          value,
                          field.id,
                          `${field.id}-${submoduleIndex}`
                        )
                      }
                      value={submodule}
                    >
                      <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                        <SelectValue>
                          {submodule || "Select Submodule"}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Submodule</SelectLabel>
                          {modules
                            .find((mod) => mod.module === field.module)
                            ?.access.map((submod) => (
                              <SelectItem
                                key={submod._id}
                                value={submod.submodule}
                                disabled={isSubmoduleSelected(
                                  submod.submodule,
                                  field.id
                                )}
                              >
                                {submod.submodule}
                              </SelectItem>
                            ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>

                    {field.submodules.length > 1 && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <MinusCircle
                            onClick={() =>
                              handleRemoveAccessSubmoduleField(
                                field.id,
                                `${field.id}-${submoduleIndex}`
                              )
                            }
                            className="ml-2 text-red-500 cursor-pointer"
                          />
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Are you sure to remove the Submodule?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Once when you remove this Submodule you won't be
                              able to add this submodule again. If you want to
                              retrive the Submodule then you need to contact the
                              super admin
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel
                              onClick={() => setSubmoduleToRemove(null)}
                            >
                              Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={confirmRemoveAccessSubmoduleField}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </div>

                  <div className="mb-2 mt-2 font-bold">
                    Submodule Functionalities:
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
              {(field.submodules.length === 0 ||
                field.submodules.length === 1) && (
                  <PlusCircle
                    onClick={() => handleAddAccessSubmoduleField(field.id)}
                    className={`ml-2 text-green-500 cursor-pointer mt-2`}
                  />
                )}
              <div className="mb-2 mt-4 font-bold">Module Functionalities:</div>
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
