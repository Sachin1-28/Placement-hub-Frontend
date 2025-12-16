"use client";
import { ReactNode, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import { getAllModules } from "@/redux/slice/addUser/adduser";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
 
import { useCookies } from "react-cookie";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { Input } from "@/components/ui/input";
import AccessFields from "./edit-access-fields";
import { toast } from "@/components/ui/use-toast";
 
import {
  fetchAllRoles,
  getRoleById,
  selectRoles,
  updateRole,
} from "@/redux/slice/role/role";
import SubmitButton from "@/components/common/submitButton";
import { useTheme } from "next-themes";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";
import { RootState } from "@/redux/store";
import { useAppSelector } from "@/redux/hooks";
import { fetchAllInstitutions } from "@/redux/slice/institution/institution";
 
interface AccessFieldsProps {
  accessFields: any[];
  setAccessFields: (fields: any[]) => void;
  handleFieldSelectChange: (fieldId: string, selectedModules: string[]) => void;
  handleCheckboxChange: (fieldId: string, isChecked: boolean) => void;
  handleAddAccessField: () => void;
  handleRemoveAccessField: (fieldId: string) => void;
  additionalSubmoduleFields: any;
  setAdditionalSubmoduleFields: (fields: any) => void;
}
 
const RoleEditForm = () => {
  const { id } = useParams<{ id: string }>();
  const { theme } = useTheme();
  const dispatch = useDispatch<ThunkDispatch<RootState, void, AnyAction>>();
  const [cookies, removeCookie] = useCookies(["token"]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const useTypedSelector: TypedUseSelectorHook<RootState> = useSelector;
  const { modules, loading, error } = useTypedSelector(
    (state) => state.userAccess
  );
 
  interface ModuleAccess {
    _id: string;
    module: string;
    access: {
      submodule: string;
      submodules_functionality: string[];
    }[];
    module_functionality: string[];
  }
 
  interface RoleById {
    role: string;
    institution: {
      inst_name: string;
      _id: string;
    };
    module_manage: ModuleAccess[];
  }
 
  interface Role {
    _id: string;
    role: string;
    institution: string | null;
    module_manage: {
      module: string;
      access: Array<{
        submodule: string;
        submodules_functionality: string[];
      }>;
      module_functionality: string[];
    }[];
    endRemovalTime?: string;
    startRemovalTime?: string;
    message?: string;
  }
 
  interface FormRole {
    _id: string;
    role: string;
    institution: {
      inst_name: ReactNode;
      _id: string;
    };
    module_manage: string[];
    message: string;
  }
 
  interface TimeBasedRole extends FormRole {
    startRemovalTime?: string;
    endRemovalTime?: string;
  }
 
  interface AccessField {
    id: string;
    module: string;
    submodules: string[];
    submodules_functionality: string[];
    module_functionality: string[];
  }
 
  interface Institution {
    _id: string;
    inst_name: string;
  }
 
  interface FormData {
    role: string;
    institution: Institution | null;
    moduleFunctionality: string[];
    access: any[];
  }
 
  interface SubField {
    id: string;
    submodules: string[];
    submodules_functionality: string[];
  }
 
  interface AdditionalSubmoduleFields {
    [key: string]: SubField[];
  }
  interface ModuleData {
    module: string;
    access: Array<{
      submodule: string;
      submodules_functionality: string[];
    }>;
    module_functionality: string[];
  }
 
  let uniqueModules: ModuleData[] = [];
 
  const prepareRoleData = (): Role => {
    return {
      _id: id,
      role: formData.role,
      institution: formData.institution?._id ?? null,
      module_manage: uniqueModules,
      endRemovalTime: undefined,
      startRemovalTime: undefined,
      message: undefined,
    };
  };
 
  const [accessFields, setAccessFields] = useState<AccessField[]>([]);
 
  const [additionalSubmoduleFields, setAdditionalSubmoduleFields] =
    useState<AdditionalSubmoduleFields>({});
  const [formData, setFormData] = useState<FormData>({
    role: "",
    institution: null,
    moduleFunctionality: [],
    access: [],
  });
  const roles = useTypedSelector(
    (state) => state.roles.roles as unknown as Role[]
  );
  const { institutions } = useAppSelector((state) => state.institutions);
  const user = useTypedSelector((state) => state.userSignIn.user);
  const { roleById } = useTypedSelector((state: RootState) => state.roles);
 
  const router = useRouter();
  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token: cookies.token })).then((action) => {
        if (action.payload && "user" in action.payload) {
          const userData = action.payload.user;
          setFormData((prevData) => ({
            ...prevData,
          }));
        }
      });
    }
  }, [cookies.token, dispatch]);
  useEffect(() => {
    if (id) {
      dispatch(getRoleById(id));
    }
  }, [dispatch, id]);
 
  useEffect(() => {
    if (roleById && Array.isArray(roleById.module_manage)) {
      const initialAccessFields = (
        roleById.module_manage as unknown as ModuleAccess[]
      )
        .map((module: ModuleAccess) => {
          if (
            typeof module !== "object" ||
            !module.access ||
            !module.module_functionality
          ) {
            console.error("Invalid module structure", module);
            return null;
          }
 
          return {
            id: module._id,
            module: module.module,
            submodules: module.access.map((access) => access.submodule),
            submodules_functionality: module.access.flatMap(
              (access) => access.submodules_functionality
            ),
            module_functionality: module.module_functionality,
          };
        })
        .filter(Boolean);
 
      setAccessFields(initialAccessFields as AccessField[]);
 
      setFormData((prevData) => ({
        ...prevData,
        role: roleById.role,
        institution: {
          inst_name: String(roleById.institution.inst_name),
          _id: roleById.institution._id,
        },
        moduleFunctionality: prevData.moduleFunctionality,
        access: prevData.access,
      }));
    } else {
      console.error("module_manage is not an array or is undefined");
    }
  }, [roleById]);
 
  useEffect(() => {
    dispatch(getAllModules());
  }, [dispatch]);
  useEffect(() => {
    dispatch(fetchAllInstitutions());
  }, [dispatch]);
  useEffect(() => {
    dispatch(fetchAllRoles());
  }, [dispatch]);
 
  const handleSelectChange = (
    type: string,
    value: any,
    id?: string,
    subFieldId?: string
  ) => {
    if (type === "role") {
      const selectedRole = roles.find((role) => role._id === value);
      if (selectedRole) {
        setFormData((prevData) => ({
          ...prevData,
          role: value,
        }));
 
        const newAccessFields: AccessField[] = selectedRole.module_manage.map(
          (module, index) => ({
            id: (index + 1).toString(),
            module: module.module,
            submodules: module.access.map((sub) => sub.submodule),
            submodules_functionality: module.access.flatMap(
              (sub: { submodules_functionality: any }) =>
                sub.submodules_functionality
            ),
            module_functionality: module.module_functionality,
          })
        );
        setAccessFields(newAccessFields);
      }
    } else if (type === "institution") {
      const selectedInstitution = institutions.find(
        (inst: { inst_name: any }) => inst.inst_name === value
      );
      if (selectedInstitution) {
        setFormData((prevData) => ({
          ...prevData,
          institution: selectedInstitution,
        }));
      }
    } else if (type === "module" && id !== undefined) {
      const updatedFields = accessFields.map((field) =>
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
      setAccessFields(updatedFields);
    } else if (
      type === "submodules" &&
      id !== undefined &&
      subFieldId === undefined
    ) {
      const updatedFields = accessFields.map((field) =>
        field.id === id
          ? { ...field, submodules: Array.isArray(value) ? value : [value] }
          : field
      );
      setAccessFields(updatedFields);
    } else if (
      type === "submodules" &&
      id !== undefined &&
      subFieldId !== undefined
    ) {
      setAdditionalSubmoduleFields((prevFields: AdditionalSubmoduleFields) => {
        const updatedFields = { ...prevFields };
        if (updatedFields[id]) {
          updatedFields[id] = updatedFields[id].map((subField) =>
            subField.id === subFieldId
              ? {
                  ...subField,
                  submodules: Array.isArray(value) ? value : [value],
                }
              : subField
          );
        }
        return updatedFields;
      });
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
    func: any,
    checked: any,
    id: string,
    subFieldId: any
  ) => {
    if (!subFieldId) {
      const updatedFields = accessFields.map((field) =>
        field.id === id
          ? {
              ...field,
              submodules_functionality: checked
                ? Array.from(new Set([...field.submodules_functionality, func]))
                : field.submodules_functionality.filter((f) => f !== func),
            }
          : field
      );
      setAccessFields(updatedFields);
    } else {
      setAdditionalSubmoduleFields((prevFields: AdditionalSubmoduleFields) => {
        const updatedFields = { ...prevFields };
        if (updatedFields[id]) {
          updatedFields[id] = updatedFields[id].map((subField: SubField) =>
            subField.id === subFieldId
              ? {
                  ...subField,
                  submodules_functionality: checked
                    ? Array.from(
                        new Set([...subField.submodules_functionality, func])
                      )
                    : subField.submodules_functionality.filter(
                        (f) => f !== func
                      ),
                }
              : subField
          );
        }
        return updatedFields;
      });
    }
  };
 
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
 
    try {
      let missingFields = [];
      if (!formData.role) missingFields.push("Role");
      if (!formData.institution) missingFields.push("Institution");
      if (accessFields.length === 0) missingFields.push("Access Fields");
 
      if (missingFields.length > 0) {
        toast({
          title: "Error",
          description: `Please fill in the following required fields: ${missingFields.join(
            ", "
          )}`,
          variant: "destructive",
        });
        return;
      }
 
      const moduleManageData = accessFields.map((field) => {
        const primarySubmodulesData = field.submodules.map((submodule) => ({
          submodule: submodule,
          submodules_functionality: field.submodules_functionality.filter(
            (func) => func.includes(submodule.split(" ")[0].toLowerCase())
          ),
        }));
 
        const additionalSubmoduleData =
          additionalSubmoduleFields[field.id]?.flatMap((subField: SubField) =>
            subField.submodules.map((submodule) => ({
              submodule,
              submodules_functionality:
                subField.submodules_functionality.filter((func) =>
                  func.includes(submodule.split(" ")[0].toLowerCase())
                ),
            }))
          ) || [];
 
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
 
      let uniqueModules: {
        access: any[];
        module: string;
        module_functionality: any;
      }[] = [];
      moduleManageData.forEach((data) => {
        const existingModuleIndex = uniqueModules.findIndex(
          (module) => module.module === data.module
        );
 
        if (existingModuleIndex !== -1) {
          uniqueModules[existingModuleIndex] = {
            ...uniqueModules[existingModuleIndex],
            access: [
              ...uniqueModules[existingModuleIndex].access,
              ...data.access,
            ],
            module_functionality: Array.from(
              new Set([
                ...uniqueModules[existingModuleIndex].module_functionality,
                ...data.module_functionality,
              ])
            ),
          };
        } else {
          uniqueModules.push({
            module: data.module,
            access: data.access,
            module_functionality: data.module_functionality,
          });
        }
      });
 
      const roleData: Role = {
        _id: id,
        role: formData.role,
        institution: formData.institution?._id ?? null,
        module_manage: uniqueModules,
        message: "",
      };
 
      const resultAction = await dispatch(
        updateRole({ id, role: roleData as any })
      );
 
      if (updateRole.fulfilled.match(resultAction)) {
        toast({
          title: "Success",
          description: "Role updated successfully",
          variant: "success",
          style: {
            backgroundColor: "#399918",
            color: "#ffffff",
          },
        } as any);
      } else if (updateRole.rejected.match(resultAction)) {
        const error = resultAction.payload || resultAction.error;
        toast({
          title: "Error",
          description: error || "An error occurred while updating the role",
          variant: "destructive",
        } as any);
      }
    } catch (error) {
      console.error("Error updating role:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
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
      <div className="flex-grow flex justify-center mb-8">
        <h2
          className="scroll-m-20 text-2xl font-semibold tracking-tight text-center p-4 relative"
          style={{
            color: styles.headerColor,
            borderBottom: `3px solid ${styles.headerUnderline}`,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          Admin Edit Role Form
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
        className="shadow-xl mx-auto bg-white rounded-lg w-full md:w-5/5 p-6"
        style={{
          boxShadow: styles.cardShadow,
          backgroundColor: styles.cardBg,
          color: styles.textColor,
        }}
      >
        <CardHeader>
          <div className="flex-grow flex justify-center mb-4"></div>
          <div
            className="p-6 rounded-md shadow-md"
            style={{
              borderColor: styles.inputBorderColor,
              color: styles.textColor,
              backgroundColor: styles.inputBg,
            }}
          >
            <h2 className="text-lg mb-2 font-bold">What is Role Edit Form ?</h2>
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
        <form onSubmit={handleSubmit} className="p-5 rounded-lg ">
          <div className="mb-4">
            <label className="block mb-1 font-bold">Select Role :</label>
            <Input
              type="text"
              value={formData.role}
              readOnly
              disabled
              className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white"
            />
          </div>
          <div className="mb-4">
            <label className="block mb-1 font-bold">Institution Name :</label>
            <Input
              type="text"
              placeholder="Institution Name"
              name="institutionName"
              value={formData.institution?.inst_name || ""}
              readOnly
              disabled
              className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white"
            />
          </div>
          <AccessFields
            accessFields={accessFields}
            setAccessFields={setAccessFields}
            handleFieldSelectChange={handleSelectChange}
            handleCheckboxChange={handleCheckboxChange}
            handleAddAccessField={handleAddAccessField}
            handleRemoveAccessField={handleRemoveAccessField}
            modules={modules as any}
            additionalSubmoduleFields={additionalSubmoduleFields}
            setAdditionalSubmoduleFields={setAdditionalSubmoduleFields}
          />
          <div className="flex justify-end mt-4">
            <SubmitButton loading={loading} handleSubmit={handleSubmit} />
          </div>
        </form>
      </Card>
    </>
  );
};
 
export default RoleEditForm;
 
 