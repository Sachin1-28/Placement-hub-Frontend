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
import { useParams, useRouter } from "next/navigation";
import { MinusCircle, PlusCircle } from "lucide-react";
import { Input } from "../ui/input";
import CustomMultiSelect from "../common/customMultiSelect";
import axios from "axios";
import FormData from "form-data";
import { useDispatch, useSelector } from "react-redux";
import { createUserAccess, getAllModules } from "@/redux/slice/addUser/adduser";

interface AccessField {
  id: string; // Changed to string
  module: string;
  submodules: string[];
}

interface Module {
  _id: string;
  module: string;
  submodules: string[];
}

const EditSignupForm = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { id } = useParams; // Extract user ID from the URL
  const { modules, userAccess, loading, error } = useSelector(
    (state: RootState) => state.userAccess
  );
  const [phase, setPhase] = useState(1);
  const [accessFields, setAccessFields] = useState<AccessField[]>([
    { id: "1", module: "", submodules: [] },
  ]);
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    phoneNumber: "",
    gender: "",
    dob: "",
    image: null,
    role: "",
    access: [],
  });

  useEffect(() => {
    dispatch(getAllModules());
    if (id) {
      dispatch(getUserAccessById(id as string));
    }
  }, [dispatch, id]);

  useEffect(() => {
    if (userAccess) {
      setFormData({
        email: userAccess.email,
        firstName: userAccess.firstName,
        lastName: userAccess.lastName,
        phoneNumber: userAccess.phone,
        gender: userAccess.gender,
        dob: userAccess.dob,
        image: null,
        role: userAccess.role,
        access: userAccess.access,
      });
      setAccessFields(
        userAccess.access.map((module, index) => ({
          id: (index + 1).toString(),
          module: module.module,
          submodules: module.submodules,
        }))
      );
    }
  }, [userAccess]);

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

  const handleSelectChange = (
    type: string,
    value: string | string[],
    id?: string
  ) => {
    if (type === "module" && id !== undefined) {
      const updatedFields = accessFields.map((field) =>
        field.id === id
          ? { ...field, module: value as string, submodules: [] }
          : field
      );
      setAccessFields(updatedFields);
    } else if (type === "submodules" && id !== undefined) {
      const updatedFields = accessFields.map((field) =>
        field.id === id ? { ...field, submodules: value as string[] } : field
      );
      setAccessFields(updatedFields);
    } else if (type === "role") {
      setFormData({
        ...formData,
        role: value as string,
      });
    }
  };

  const handleAddAccessField = () => {
    setAccessFields([
      ...accessFields,
      { id: (accessFields.length + 1).toString(), module: "", submodules: [] },
    ]);
  };

  const handleRemoveAccessField = (id: string) => {
    const updatedFields = accessFields.filter((field) => field.id !== id);
    setAccessFields(updatedFields);
  };

  const handleNext = () => setPhase(phase + 1);
  const handlePrevious = () => setPhase(phase - 1);

  const handleSubmit = async () => {
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("email", formData.email);
      formDataToSend.append("firstName", formData.firstName);
      formDataToSend.append("lastName", formData.lastName);
      formDataToSend.append("phone", formData.phoneNumber);
      formDataToSend.append("gender", formData.gender);
      formDataToSend.append("dob", formData.dob);
      formDataToSend.append("role", formData.role);
      formDataToSend.append(
        "access",
        JSON.stringify(
          accessFields.map((field) => ({
            module: field.module,
            submodules: field.submodules,
          }))
        )
      );
      if (formData.image) {
        formDataToSend.append("image", formData.image);
      }

      await dispatch(createUserAccess(formDataToSend)).unwrap();
      console.log("User edited successfully");
      // router.push('/success-page'); // Redirect to success page or show success message
    } catch (error) {
      console.error("Error submitting form", error);
    }
  };

  return (
    <Card className="p-6 rounded-lg shadow-lg w-full max-w-md ">
      <CardContent>
        {phase === 1 && (
          <>
            <h2 className="text-2xl mb-4">Edit User Form - Step 1</h2>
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
                name="firstName"
                placeholder="First Name"
                value={formData.firstName}
                onChange={handleChange}
                className="w-full border px-2 py-1 rounded"
              />
            </div>
            <div className="mb-4">
              <Input
                type="text"
                name="lastName"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={handleChange}
                className="w-full border px-2 py-1 rounded"
              />
            </div>
            <div className="mb-4">
              <Input
                type="text"
                name="phoneNumber"
                placeholder="Phone Number"
                value={formData.phoneNumber}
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
                    <SelectItem value="super admin">Super Admin</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="principal">Principal</SelectItem>
                    <SelectItem value="placement director">
                      Placement director
                    </SelectItem>
                    <SelectItem value="company">Company</SelectItem>
                    <SelectItem value="hod">HOD</SelectItem>
                    <SelectItem value="department placement coordinator">
                      Department Placement Coordinator{" "}
                    </SelectItem>
                    <SelectItem value="student">Student</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="mb-4">
              {accessFields.map((field, index) => (
                <div key={field.id} className="mb-4">
                  <div className="flex items-center mb-2">
                    <Select
                      onValueChange={(value) =>
                        handleSelectChange("module", value, field.id)
                      }
                    >
                      <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                        <SelectValue placeholder="Select Module" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectLabel>Module</SelectLabel>
                          {modules.map((module) => (
                            <SelectItem key={module._id} value={module.module}>
                              {module.module}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                    {index === accessFields.length - 1 && (
                      <PlusCircle
                        onClick={handleAddAccessField}
                        className="ml-2 text-green-500 cursor-pointer"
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
                    <CustomMultiSelect
                      options={
                        modules.find((mod) => mod.module === field.module)
                          ?.submodules || []
                      }
                      selectedValues={field.submodules}
                      onChange={(selectedValues) =>
                        handleSelectChange(
                          "submodules",
                          selectedValues,
                          field.id
                        )
                      }
                      darkMode={true} // Apply dark mode
                    />
                  )}
                </div>
              ))}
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
            <h2 className="text-2xl mb-4">Add User Form - Step 4</h2>

            <p className="mb-4">
              Click on the button send Email to send the password and username
              to the user
            </p>
            <div className="flex justify-between">
              <Button onClick={handlePrevious} className="">
                Previous
              </Button>
              <Button onClick={handleSubmit}>Send Email</Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default EditSignupForm;
