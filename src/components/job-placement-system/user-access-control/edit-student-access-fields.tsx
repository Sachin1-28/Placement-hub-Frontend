import React from "react";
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

const StyledSwitch: React.FC<{
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}> = ({ checked, onCheckedChange }) => (
  <div
    className={`relative inline-flex items-center h-6 rounded-full w-11 
      ${checked ? "bg-blue-600" : "bg-gray-300"}`}
    onClick={() => onCheckedChange(!checked)}
  >
    <span
      className={`inline-block w-4 h-4 transform bg-white rounded-full shadow transition-transform 
        ${checked ? "translate-x-6" : "translate-x-1"}`}
    />
  </div>
);

const AccessFields: React.FC<AccessFieldsProps> = ({
  accessFields,
  setAccessFields,
  modules = [],

}) => {
  const handleEnableDisableChange = (
    fieldId: string,
    functionality: string,
    isEnabled: boolean
  ) => {
    setAccessFields((prevFields) =>
      prevFields.map((field) =>
        field.id === fieldId
          ? {
            ...field,
            submodules_functionality: isEnabled
              ? [...field.submodules_functionality, functionality]
              : field.submodules_functionality.filter((f) => f !== functionality),
          }
          : field
      )
    );
  };
  // return (
  //   <div className="mb-4">
  //     {accessFields?.map((field, index) => (
  //       <div key={field.id} className="mb-4">
  //         {field.module && (
  //           <>
  //             {field.submodules.map((submodule, submoduleIndex) => (
  //               <div key={`${field.id}-${submoduleIndex}`} className="mb-4">
  //                 <div className="switch-list">
  //                   {modules
  //                     .find((mod) => mod.module === field.module)
  //                     ?.access.find((sub) => sub.submodule === submodule)
  //                     ?.submodules_functionality.map((func) => (
  //                       <div key={func} className="switch-item flex items-center mb-2">
  //                         <span className="mr-2">{func}</span>
  //                         <StyledSwitch
  //                           checked={field.submodules_functionality.includes(func)}
  //                           onCheckedChange={(checked) =>
  //                             handleEnableDisableChange(field.id, func, checked)
  //                           }
  //                         />
  //                       </div>
  //                     ))}
  //                 </div>
  //               </div>
  //             ))}
  //           </>
  //         )}
  //       </div>
  //     ))}
  //   </div>
  // );

  return (
    <div className="mb-4">
      {accessFields?.map((field) => (
        <div key={field.id} className="mb-4">
          {field.module && (
            <>
              {field.submodules.map((submodule, submoduleIndex) => (
                <div key={`${field.id}-${submoduleIndex}`} className="mb-4">
                  <div className="switch-list flex gap-7">
                    {modules
                      .find((mod) => mod.module === field.module)
                      ?.access.find((sub) => sub.submodule === submodule)
                      ?.submodules_functionality
                      .filter((func) => func === "placement-enrollment-add" || func === "placement-enrollment-edit") // Filter to only "add" and "edit"
                      .map((func) => (
                        <div key={func} className="switch-item flex items-center mb-2">
                          <span className="mr-2">{func}</span>
                          <StyledSwitch
                            checked={field.submodules_functionality.includes(func)}
                            onCheckedChange={(checked) =>
                              handleEnableDisableChange(field.id, func, checked)
                            }
                          />
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </>
          )}
        </div>
      ))}
    </div>
  );
};

export default AccessFields;
