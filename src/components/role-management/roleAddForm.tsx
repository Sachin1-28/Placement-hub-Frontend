"use client";
import {
  AwaitedReactNode,
  JSXElementConstructor,
  Key,
  ReactElement,
  ReactNode,
  useEffect,
  useState,
} from "react";
import { Card, CardContent, CardHeader } from "../ui/card";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectLabel,
  SelectItem,
} from "../ui/select";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { createUserAccess, getAllModules } from "@/redux/slice/addUser/adduser";
import AccessFields from "./access-fields";
import { Loader2 } from "lucide-react";
import { createRole } from "@/redux/slice/role/role";
import { fetchAllInstitutions } from "@/redux/slice/institution/institution";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useCookies } from "react-cookie";
import { useAppSelector } from "@/redux/hooks";
import { toast } from "../ui/use-toast";
import SubmitButton from "../common/submitButton";
import { useTheme } from "next-themes";
import RequiredTooltip from "../common/requiredTooltip";
import HelpTooltip from "../common/helpTooltip";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";
import { RootState } from "@/redux/store";

interface roleData {
  role: string;
  institution: string;
  module_manage: {
    module: string;
    access: {
      submodule: string;
      submodules_functionality: string[];
    }[];
    module_functionality: string[];
  }[];
}

interface AccessField {
  id: string;
  module: string;
  submodules: string[];
  submodules_functionality: string[];
  module_functionality: string[];
}

interface AccessSubmoduleField {
  id: string;
  submodules: string[];
  submodules_functionality: string[];
}

const predefinedRoles = [
  "super_admin",
  "admin",
  "principal",
  "placement_directors",
  "hod",
  "department_placement_coordinator",
  "student",
];

export interface CustomError {
  message?: string | { value: string }[];
}

const RoleAddForm = () => {
  // const dispatch = useDispatch();
  const dispatch = useDispatch<ThunkDispatch<RootState, void, AnyAction>>();
  const [loading, setLoading] = useState(false);
  const { theme } = useTheme();

  const { modules, error } = useSelector((state: any) => state.userAccess);
  const [accessFields, setAccessFields] = useState<AccessField[]>([
    {
      id: "1",
      module: "",
      submodules: [],
      submodules_functionality: [],
      module_functionality: [],
    },
  ]);
  const [additionalSubmoduleFields, setAdditionalSubmoduleFields] = useState<
    Record<string, AccessSubmoduleField[]>
  >({});
  const [formData, setFormData] = useState({
    role: "",
    institution: "",
    moduleFunctionality: [],
    access: [],
  });

  const [roles, setRoles] = useState([]);
  const { institutions } = useAppSelector((state) => state.institutions);

  const [cookies, removeCookie] = useCookies(["token"]);

  const router = useRouter();
  useEffect(() => {
    dispatch(getAllModules());
  }, [dispatch]);

  useEffect(() => {
    // Example usage in useEffect
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
      router.push("/");
    } else {
      dispatch(userVerify({ token: cookies.token }));
      dispatch(fetchAllInstitutions());
    }
  }, [dispatch, cookies.token]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // New state for errors
  const [errors, setErrors] = useState({
    role: "",
    institution: "",
    modules: {},
  });

  // Validation function
  const validateField = (
    type: string,
    value: string | string[],
    id?: string
  ) => {
    let newErrors = { ...errors };

    switch (type) {
      case "role":
        newErrors.role = value ? "" : "Please select a role";
        break;
      case "institution":
        if (!formData.role) {
          newErrors.role = "Please select a role first";
        }
        newErrors.institution = value ? "" : "Please select an institution";
        break;
      case "module":
        if (!formData.institution) {
          newErrors.institution = "Please select an institution first";
        }
        if (id) {
          newErrors.modules = {
            ...newErrors.modules,
            [id]: value ? "" : "Please select a module",
          };
        }
        break;
    }

    setErrors(newErrors);
  };

  const handleSelectChange = (
    type: string,
    value: string | string[],
    id?: string,
    subFieldId?: string
  ) => {
    validateField(type, value, id);
    if (type === "role") {
      setFormData((prevData) => ({
        ...prevData,
        role: value as string,
      }));
    } else if (type === "institution") {
      setFormData((prevData) => ({
        ...prevData,
        institution: value as string,
      }));
    } else if (type === "module" && id !== undefined) {
      const updatedFields = accessFields.map((field) =>
        field.id === id
          ? {
            ...field,
            module: value as string,
            submodules: [],
            submodules_functionality: [],
            module_functionality: [],
          }
          : field
      );
      setAccessFields(updatedFields);
    } else if (type === "submodules" && id !== undefined && !subFieldId) {
      const updatedFields = accessFields.map((field) =>
        field.id === id
          ? { ...field, submodules: Array.isArray(value) ? value : [value] }
          : field
      );
      setAccessFields(updatedFields);
    } else if (type === "submodules" && id !== undefined && subFieldId) {
      setAdditionalSubmoduleFields((prevFields) => ({
        ...prevFields,
        [id]: prevFields[id]?.map((subField) =>
          subField.id === subFieldId
            ? {
              ...subField,
              submodules: Array.isArray(value) ? value : [value],
            }
            : subField
        ),
      }));
    } else if (type === "moduleFunctionality" && id !== undefined) {
      const updatedFields = accessFields.map((field) =>
        field.id === id
          ? {
            ...field,
            module_functionality: Array.isArray(value) ? value : [value],
          }
          : field
      );
      setAccessFields(updatedFields);
    }
  };

  const handleAddAccessField = () => {
    if (accessFields.length < modules.length) {
      setAccessFields([
        ...accessFields,
        {
          id: (accessFields.length + 1).toString(),
          module: "",
          submodules: [],
          submodules_functionality: [],
          module_functionality: [],
        },
      ]);
    }
  };

  const handleRemoveAccessField = (id: string) => {
    const updatedFields = accessFields.filter((field) => field.id !== id);
    setAccessFields(updatedFields);
    if (additionalSubmoduleFields[id]) {
      const { [id]: removedField, ...rest } = additionalSubmoduleFields;
      setAdditionalSubmoduleFields(rest);
    }
  };

  const handleCheckboxChange = (
    func: string,
    checked: boolean,
    id: string,
    subFieldId?: string
  ) => {
    if (!subFieldId) {
      const updatedFields = accessFields.map((field) =>
        field.id === id
          ? {
            ...field,
            submodules_functionality: checked
              ? [...field.submodules_functionality, func]
              : field.submodules_functionality.filter((f) => f !== func),
          }
          : field
      );
      setAccessFields(updatedFields);
    } else {
      setAdditionalSubmoduleFields((prevFields) => ({
        ...prevFields,
        [id]: prevFields[id]?.map((subField) =>
          subField.id === subFieldId
            ? {
              ...subField,
              submodules_functionality: checked
                ? [...subField.submodules_functionality, func]
                : subField.submodules_functionality.filter((f) => f !== func),
            }
            : subField
        ),
      }));
    }
  };

  const handleSubmit = async () => {
    try {
      if (
        !formData.role ||
        !formData.institution ||
        accessFields.length === 0
      ) {
        console.error("Role, institution ID, or access fields are empty.");
        return;
      }

      // Find the selected institution object
      const selectedInstitution = institutions.find(
        (inst: { inst_name: string }) => inst.inst_name === formData.institution
      );

      if (!selectedInstitution) {
        console.error("Selected institution not found.");
        return;
      }
      setLoading(true);

      // Prepare module_manage data
      const moduleManageData = accessFields.map((field) => {
        // Extract submodules data for primary field
        const primarySubmodulesData = field.submodules.map((submodule) => ({
          submodule,
          submodules_functionality: field.submodules_functionality,
        }));

        // Extract submodules data for additional fields, if any
        const additionalSubmoduleData =
          additionalSubmoduleFields[field.id]?.map((subField) => ({
            submodule: subField.submodules[0], // Assuming only one submodule per additional field
            submodules_functionality: subField.submodules_functionality,
          })) || [];

        // Concatenate primary and additional submodule data
        const allSubmodulesData = [
          ...primarySubmodulesData,
          ...additionalSubmoduleData,
        ];

        return {
          module: field.module,
          access: allSubmodulesData,
          module_functionality: field.module_functionality,
        };
      });

      // Example object to be sent to server
      const roleData: roleData = {
        role: formData.role,
        institution: selectedInstitution._id, // Use _id of selected institution
        module_manage: moduleManageData,
      };

      const result = await dispatch(createRole(roleData)).unwrap();

      // Display success message
      toast({
        title: "Success",
        description: result.message[0].value,
        variant: "success",
        style: {
          backgroundColor: "#399918",
          color: "#ffffff",
        },
      } as any);
      router.push("/role-management/role-control");
    } catch (err: unknown) {

      let errorMessage = "An error occurred while creating the role";

      // Type guard to check if err is an object
      if (err && typeof err === 'object') {
        const error = err as CustomError;

        if (Array.isArray(error.message)) {
          const firstError = error.message[0];
          if (typeof firstError === 'object' && 'value' in firstError) {
            errorMessage = firstError.value;
          }
        } else if (typeof error.message === 'string') {
          errorMessage = error.message;
        }
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const isDarkMode = theme === "dark";

  const styles = {
    headerColor: isDarkMode ? "#ffffff" : "#6482AD",
    headerUnderline: isDarkMode ? "#ffffff" : "#405189",
    tableHeaderBg: isDarkMode ? "#1F2937" : "#6482ad",
    cardBg: isDarkMode ? "#374151" : "#ffffff",
    cardShadow: isDarkMode
      ? "0px 4px 8px rgba(255, 255, 255, 0.1)"
      : "0px 4px 8px rgba(0, 0, 0, 0.1)",
    textColor: isDarkMode ? "#E5E7EB" : "#000000",
    inputBorderColor: isDarkMode ? "#6B7280" : "#39aecf",
    inputBg: isDarkMode ? "#1F2937" : "#F3F4F6",
    tableCellBg: isDarkMode ? "#374151" : "#ffffff",
    tableRowHoverBg: isDarkMode ? "#4B5563" : "#F3F4F6",
    buttonBg: isDarkMode ? "#2563EB" : "#ff9c39",
    buttonText: isDarkMode ? "#ffffff" : "#000000",
  };

  return (
    <>
      <div className="flex-grow flex justify-center mb-7">
        <h2
          className="scroll-m-20 text-2xl font-semibold tracking-tight text-center p-4 relative"
          style={{
            color: styles.headerColor,
            borderBottom: `3px solid ${styles.headerUnderline}`,
            letterSpacing: "0.1em", // Increased letter spacing for a modern look
            textTransform: "uppercase", // Make the text uppercase for emphasis
          }}
        >
          Role Add Form
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: "-8px",
              width: "50px",
              height: "3px",
              backgroundColor: styles.headerUnderline,
              transform: "translateX(-50%)",
            }}
          ></div>
        </h2>
      </div>
      <Card
        className="shadow-xl rounded-lg w-full p-6"
        style={{
          width: "100%",
          boxShadow: styles.cardShadow,
          backgroundColor: styles.cardBg,
          color: styles.textColor,
          // boxShadow: "0px 4px 8px grey"
        }}
      >
        <CardHeader>
          <div className="flex-grow flex justify-center"></div>
          <div
            className="p-6 rounded-md shadow-md"
            style={{
              borderColor: styles.inputBorderColor,
              color: styles.textColor,
              backgroundColor: styles.inputBg,
            }}
          >
            <h2 className="text-lg mb-2 font-bold">
              What is Role Add Form ?
            </h2>
            <div className="text-sm text-justify">
              <i>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua.
                <ul className="list-disc ml-4 mt-2">
                  <li>
                    Sed ut perspiciatis unde omnis iste natus error sit
                    voluptatem accusantium doloremque laudantium, totam rem
                    aperiam, eaque ipsa quae ab illo inventore veritatis et
                    quasi architecto beatae vitae dicta sunt explicabo.
                  </li>

                  <li>
                    Ut enim ad minima veniam, quis nostrum exercitationem ullam
                    corporis suscipit laboriosam, nisi ut aliquid ex ea commodi
                    consequatur.
                  </li>
                </ul>
              </i>
            </div>
          </div>
        </CardHeader>

        <div className="mb-4">
          <div className="flex items-center mb-1">
            <div className="flex items-center">
              <label className="block">Select Role:</label>
              <div className="text-red-500 ml-2">
                <RequiredTooltip content="Required" />
              </div>
            </div>
            <div className="ml-2">
              <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
            </div>
          </div>
          <Select onValueChange={(value) => handleSelectChange("role", value)}>
            <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
              <SelectValue placeholder="Select Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Role</SelectLabel>
                {predefinedRoles.map((role, index) => (
                  <SelectItem key={index} value={role}>
                    {role}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {errors.role && (
            <p className="text-red-500 text-sm mt-1">{errors.role}</p>
          )}
        </div>

        <div className="mb-4">
          <div className="flex items-center mb-1">
            <div className="flex items-center">
              <label className="block">Select Institution:</label>
              <div className="text-red-500 ml-2">
                <RequiredTooltip content="Required" />
              </div>
            </div>
            <div className="ml-2">
              <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
            </div>
          </div>

          <Select
            onValueChange={(value) => handleSelectChange("institution", value)}
          >
            <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
              <SelectValue placeholder="Select Institution" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Institution</SelectLabel>
                {institutions.map(
                  (
                    inst: {
                      inst_name:
                      | string
                      | number
                      | bigint
                      | boolean
                      | ReactElement<any, string | JSXElementConstructor<any>>
                      | Iterable<ReactNode>
                      | Promise<AwaitedReactNode>
                      | null
                      | undefined;
                    },
                    index: Key | null | undefined
                  ) => (
                    // <SelectItem key={index} value={inst.inst_name || ''}>
                    <SelectItem key={index} value={String(inst.inst_name) || ''}>
                      {inst.inst_name || 'Unnamed Institution'}
                    </SelectItem>
                  )
                )}
              </SelectGroup>
            </SelectContent>
          </Select>
          {errors.institution && (
            <p className="text-red-500 text-sm mt-1">{errors.institution}</p>
          )}
        </div>

        <AccessFields
          accessFields={accessFields}
          setAccessFields={setAccessFields}
          handleFieldSelectChange={handleSelectChange}
          handleCheckboxChange={handleCheckboxChange}
          handleAddAccessField={handleAddAccessField}
          handleRemoveAccessField={handleRemoveAccessField}
          modules={modules}
          additionalSubmoduleFields={additionalSubmoduleFields}
          setAdditionalSubmoduleFields={setAdditionalSubmoduleFields}
        // errors={errors.modules}
        />
        <div className="flex justify-end mt-2">

          <SubmitButton
            loading={loading}
            handleSubmit={handleSubmit}
          />
        </div>
      </Card>
    </>
  );
};

export default RoleAddForm;