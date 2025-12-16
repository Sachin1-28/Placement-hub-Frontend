import React, { useEffect, useState } from "react";
import { Button } from "../ui/Button";
import { CheckCircle, MinusCircle, PlusCircle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import ModuleFunctionalitySelect from "./ModuleFunctionalitySelect";
import SubmoduleFunctionalitySelect from "./SubmoduleFunctionalitySelect";

interface AccessField {
  id: string;
  module: string;
  submodules: string[];
  submodules_functionality: string[];
  module_functionality: string[];
}

interface AccessConfig {
  submodule: string;
  submodules_functionality: string[];
}

interface Role {
  _id: string;
  role: string;
  module_manage: {
    module: string;
    module_functionality: string[];
    access: AccessConfig[];
  }[];
}

interface AccessManagementProps {
  roles: Role[];
  setAccessFields: React.Dispatch<React.SetStateAction<AccessField[]>>;
  handleSelectChange: (
    type: string,
    value: string | string[],
    id?: string
  ) => void;
  handleAddAccessField: () => void;
  handleRemoveAccessField: (id: string) => void;
  handlePrevious: () => void;
  handleNext: () => void;

  accessFields: {
    id: string;
    submodules_functionality: string[];
  }[];
  handleSubmoduleFunctionalityChange: (
    selectedValues: string[],
    id: string
  ) => void;
}

const AccessManagement: React.FC<AccessManagementProps> = ({
  roles,
  accessFields,
  setAccessFields,
  handleSelectChange,
  handleAddAccessField,
  handleRemoveAccessField,
  handlePrevious,
  handleNext,
}) => {
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  useEffect(() => {
    setSelectedRole(null); // Reset selectedRole when roles change
  }, [roles]);

  const isModuleSelected = (moduleName: string) => {
    return accessFields.some((field) => field.module === moduleName);
  };

  const handleRoleSelectChange = (value: string) => {
    const role = roles.find((role) => role._id === value);
    setSelectedRole(role || null);
    handleSelectChange("role", value);
  };

  const handleModuleSelectChange = (value: string, id: string) => {
    const updatedAccessFields = accessFields.map((field) =>
      field.id === id
        ? {
            ...field,
            module: value,
            submodules: [],
            submodules_functionality: [],
            module_functionality: [],
          }
        : field
    );
    setAccessFields(updatedAccessFields);
    handleSelectChange("module", value, id);
  };

  const handleSubmodulesChange = (selectedValues: string[], id: string) => {
    const updatedAccessFields = accessFields.map((field) =>
      field.id === id ? { ...field, submodules: selectedValues } : field
    );
    setAccessFields(updatedAccessFields);
  };

  const handleSubmoduleChange = (value: string, id: string) => {
    const updatedAccessFields = accessFields.map((field) =>
      field.id === id
        ? { ...field, submodules: [value], submodules_functionality: [] }
        : field
    );
    setAccessFields(updatedAccessFields);
    handleSelectChange("submodule", value, id);
  };

  const handlemoduleFunctionalityChange = (
    selectedValues: string[],
    id: string
  ) => {
    const updatedAccessFields = accessFields.map((field) =>
      field.id === id
        ? { ...field, module_functionality: selectedValues }
        : field
    );
    setAccessFields(updatedAccessFields);
    handleSelectChange("module_functionality", selectedValues, id);
  };

  const handleSubmoduleFunctionalityChange = (
    selectedValues: string[],
    id: string
  ) => {
    const updatedAccessFields = accessFields.map((field) =>
      field.id === id
        ? { ...field, submodules_functionality: selectedValues }
        : field
    );
    setAccessFields(updatedAccessFields);
    handleSelectChange("submodules_functionality", selectedValues, id);
  };

  return (
    <>
      <h2 className="text-2xl mb-4">Add User Form - Step 3</h2>
      <div className="mb-4">
        <label className="block mb-1">Select Role</label>
        <Select onValueChange={handleRoleSelectChange}>
          <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
            <SelectValue placeholder="Select Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Role</SelectLabel>
              {roles.map((role) => (
                <SelectItem key={role._id} value={role._id}>
                  {role.role}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {selectedRole && (
        <>
          {accessFields.map((field, index) => (
            <div key={field.id} className="mb-4">
              <div className="flex items-center mb-2">
                <Select
                  onValueChange={(value) =>
                    handleModuleSelectChange(value, field.id)
                  }
                  value={field.module}
                >
                  <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                    <SelectValue placeholder="Select Module" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectLabel>Module</SelectLabel>
                      {selectedRole.module_manage.map(({ module }) => (
                        <SelectItem
                          key={module}
                          value={module}
                          disabled={isModuleSelected(module)}
                        >
                          <div className="flex justify-between items-center">
                            <span>{module}</span>
                            {isModuleSelected(module) && (
                              <CheckCircle className="ml-2 text-green-500 w-4 h-4" />
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {index === accessFields.length - 1 && (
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

              <div>
                <h3>{field.module} Functionality</h3>
                <ModuleFunctionalitySelect
                  options={
                    selectedRole.module_manage.find(
                      (m) => m.module === field.module
                    )?.module_functionality || []
                  }
                  selectedValues={field.module_functionality || []}
                  onChange={(selectedValues) =>
                    handlemoduleFunctionalityChange(selectedValues, field.id)
                  }
                />
              </div>

              {field.module && (
                <div key={`${field.id}-submodules`} className="mb-4">
                  <div className="flex items-center mb-2">
                    <Select
                      onValueChange={(value) =>
                        handleSubmoduleChange(value, field.id)
                      }
                      value={
                        field.submodules.length > 0 ? field.submodules[0] : ""
                      }
                    >
                      <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                        <SelectValue placeholder="Select Submodule" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Submodule</SelectLabel>
                          {selectedRole.module_manage
                            .find((m) => m.module === field.module)
                            ?.access.map((access) => (
                              <SelectItem
                                key={access.submodule}
                                value={access.submodule}
                              >
                                {access.submodule}
                              </SelectItem>
                            ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    {index === accessFields.length - 1 && (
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
                  {accessFields.map((field) => (
                    <div key={field.id}>
                      <h3>Submodule Functionality</h3>
                      <SubmoduleFunctionalitySelect
                        options={field.submodules_functionality}
                        selectedValues={field.submodules_functionality}
                        onChange={(selectedValues) =>
                          handleSubmoduleFunctionalityChange(
                            selectedValues,
                            field.id
                          )
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </>
      )}

      <div className="flex justify-between">
        <Button onClick={handlePrevious} className="px-4 py-2 rounded">
          Previous
        </Button>
        <Button className="px-4 py-2 rounded" onClick={handleNext}>
          Proceed
        </Button>
      </div>
    </>
  );
};

export default AccessManagement;
