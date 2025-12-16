"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "../ui/card";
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
import { CheckCircle, MinusCircle, PlusCircle } from "lucide-react";
import { Input } from "../ui/input";
import CustomMultiSelect from "../common/customMultiSelect";
import axios from "axios";
import FormData from "form-data";
import { useDispatch, useSelector } from "react-redux";
import { createUserAccess, getAllModules } from "@/redux/slice/addUser/adduser";
import AccessFields from "./access-field";
import SingleAccessFields from "./single-access-filed";

// interface AccessField {
//   id: string;
//   module: string;
//   submodules: string[];
//   submodules_functionality: string[];
//   module_functionality: string[];
// }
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
const IndividualAddForm = () => {
  const dispatch = useDispatch();
  const { modules, loading, error } = useSelector(
    (state: any) => state.userAccess
  ); // Replace 'any' with actual state type
  const [phase, setPhase] = useState(1);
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
    empid:"",
    email: "",
    name: "",
    phone: "",
    gender: "",
    dob: "",
    image: null,
    role: "",
   });
  const router = useRouter();
  const [roles, setRoles] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleImageChange = (e) => {
    setFormData({
      ...formData,
      image: e.target.files[0],
    });
  };

  useEffect(() => {
    dispatch(getAllModules());
  }, [dispatch]);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const response = await axios.get("http://localhost:5335/getAll/role"); // Adjust URL as needed
        setRoles(response.data.getAllRoles);
        console.log("Roles retrieved:", response.data.getAllRoles);
      } catch (error) {
        console.error("Error fetching roles:", error);
      }
    };

    fetchRoles();
  }, []);

  const handleSelectChange = (
    type: string,
    value: string | string[],
    id?: string,
    subFieldId?: string
  ) => {
    if (type === "role") {
      setFormData((prevData) => ({
        ...prevData,
        role: value as string,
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

  const handleNext = () => setPhase(phase + 1);
  const handlePrevious = () => setPhase(phase - 1);

  const isModuleSelected = (moduleName: string) => {
    return accessFields.some((field) => field.module === moduleName);
  };

  const handleSubmited = async () => {
    try {
      if (!formData.role || !formData.name || accessFields.length === 0) {
        console.error("Role, file, or access fields are empty.");
        return;
      }
  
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
      const formDataToSend = new FormData();
      formDataToSend.append("email", formData.email);
      formDataToSend.append("rollno", formData.empid);
      formDataToSend.append("name", formData.name);
      formDataToSend.append("phone", formData.phone);
      formDataToSend.append("gender", formData.gender);
      formDataToSend.append("dob", formData.dob);
      formDataToSend.append("role", formData.role);
      formDataToSend.append("module_manage", JSON.stringify(moduleManageData));

      formDataToSend.append("image", formData.image);
console.log("formDataToSend",formDataToSend);

const response = await axios.post(
  "http://localhost:5335/create/userAccess",
  formDataToSend,
);

console.log(" successfully:", response.data);

// Handle success or navigate to another page
} catch (error) {
console.error("Error creating role, file, or module manage data:", error);
// Handle error
}
};  

  return (
    <Card className="p-6 rounded-lg shadow-lg w-full max-w-md ">
      <CardContent>
        {phase === 1 && (
          <>
            <h2 className="text-2xl mb-4">Add User Form - Step 1</h2>
            <div className="mb-4">
              <Input
                name="empid"
                value={formData.empid}
                onChange={handleChange}
                type="empid"
                placeholder="Emp Id"
              />
            </div>
            <div className="mb-4">
              <Input
                name="email"
                value={formData.email}
                onChange={handleChange}
                type="email"
                placeholder="Email"
              />
            </div>
                       <div className="mb-4">
              <Input
                type="text"
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                className="w-full border px-2 py-1 rounded"
              />
            </div>
            <div className="mb-4">
              <Input
                type="text"
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                className="w-full border px-2 py-1 rounded"
              />
            </div>
            <Button onClick={handleNext}>Proceed</Button>
          </>
        )}

        {phase === 2 && (
          <>
            <h2 className="text-2xl mb-4">Add User Form - Step 2</h2>
            <div className="mb-4">
              <label className="block mb-1">Gender</label>
              <div className="flex space-x-4">
                <label>
                  <input
                    type="radio"
                    name="gender"
                    value="male"
                    onChange={handleChange}
                    className="mr-2"
                  />
                  Male
                </label>
                <label>
                  <input
                    type="radio"
                    name="gender"
                    value="female"
                    onChange={handleChange}
                    className="mr-2"
                  />
                  Female
                </label>
              </div>
            </div>
            <div className="mb-4">
              <input
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white"
              />
            </div>
            <div className="mb-4">
              <label className="block mb-1">Image</label>
              <Input
                type="file"
                name="image"
                onChange={handleImageChange}
                className="w-full border px-2 py-1 rounded"
              />
            </div>
            <div className="flex justify-between">
              <Button onClick={handlePrevious} className="">
                Previous
              </Button>
              <Button onClick={handleNext} className="">
                Proceed
              </Button>
            </div>
          </>
        )}
        {phase === 3 && (
          <>
            <h2 className="text-2xl mb-4">Add User Form - Step 3</h2>

            <div className="mb-4">
              <label className="block mb-1">Select Role</label>
              <Select
                onValueChange={(value) => handleSelectChange("role", value)}
              >
                <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Role</SelectLabel>
                    {roles.map((role) => (
                      <SelectItem key={role._id} value={role.role}>
                        {role.role}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="mb-4">
            <SingleAccessFields
                accessFields={accessFields}
                setAccessFields={setAccessFields}
                handleFieldSelectChange={handleSelectChange}
                handleCheckboxChange={handleCheckboxChange}
                handleAddAccessField={handleAddAccessField}
                handleRemoveAccessField={handleRemoveAccessField}
                modules={modules}
                additionalSubmoduleFields={additionalSubmoduleFields}
                setAdditionalSubmoduleFields={setAdditionalSubmoduleFields}
              />
            </div>

            <div className="flex justify-between">
              <button
                onClick={handlePrevious}
                className="px-4 py-2 rounded bg-blue-500 text-white"
              >
                Previous
              </button>
              <button
                className="px-4 py-2 rounded bg-blue-500 text-white"
                onClick={handleNext}
              >
                Proceed
              </button>
            </div>
          </>
        )}
        {phase === 4 && (
          <>
            <h2 className="text-2xl mb-4">Add User Form - Step 5</h2>

            <p className="mb-4">
              Click on the button send Email to send the password and username
              to the user
            </p>
            <div className="flex justify-between">
              <Button onClick={handlePrevious} className="">
                Previous
              </Button>
              <Button onClick={handleSubmited}>Send Emails</Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default IndividualAddForm;
