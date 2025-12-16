"use client";

import { Key, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import FormData from "form-data";
import { useDispatch } from "react-redux";
import { Card } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useAppSelector } from "@/redux/hooks";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useCookies } from "react-cookie";
import { fetchAllRoles, selectRoles } from "@/redux/slice/role/role";
import { createStudent } from "@/redux/slice/addUser/adduser";
import { fetchEducationInfo } from "@/redux/slice/educationInfo/educationInfo";
import { Eye, Trash2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import MailButton from "@/components/common/mailButton";
import RequiredTooltip from "@/components/common/requiredTooltip";
import HelpTooltip from "@/components/common/helpTooltip";
import { useTheme } from "next-themes";
import { AppDispatch } from "@/redux/store";

type ValidationFields =
  | "rollno"
  | "email"
  | "firstName"
  | "lastName"
  | "phone"
  | "gender"
  | "degree"
  | "department"
  | "year"
  | "startYear";

interface FormErrors {
  rollno: any;
  year: number | null;
  startYear: number | null;

  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  gender?: string | null;
  profile?: string | null;
  role?: string | null;
  degree?: string | null;
  department?: string | null;
}

interface EducationInfo {
  _id: string;
  degree: string;
  department: string;
}

interface User {
  _id: string;
  email: string;
  rollno: string;
  firstName: string;
  lastName: string;
  phone: string;
  gender: string;
  degree: string;
  departMent: string;
  year: number;
  startYear: number;
  profile: string | null;
  section?: string; // Add section as optional
  role: {
    _id: string;
  };
  institution: {
    _id: string;
  };
}

interface FormDataState {
  rollno: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  gender: string;
  degree: string;
  department: string;
  year: number;
  startYear: number;
  profile: File | null;
  role: string;
  institution: string;
  section?: string; // Add section as optional
}
const StudentAdd = () => {
  const dispatch: AppDispatch = useDispatch();
  const [cookies, removeCookie] = useCookies(["token"]);
  const { theme } = useTheme();

  const user = useAppSelector((state) => state.userSignIn.user);
  const router = useRouter();
  const roles = useAppSelector(selectRoles);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { educationInfo } = useAppSelector((state) => state.educationInfo);
  const [errors, setErrors] = useState<FormErrors>({} as FormErrors);

  const [formData, setFormData] = useState<FormDataState>({
    rollno: "",
    email: "",
    firstName: "",
    lastName: "",
    phone: "",
    gender: "",
    profile: null,
    role: "",
    degree: "",
    department: "",
    year: 0,
    startYear: 0,
    institution: "",
    section: "",
  });
  useEffect(() => {
    dispatch(fetchEducationInfo());
  }, [dispatch]);

  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token: cookies.token })).then((action) => {
        if (action.payload && "user" in action.payload && action.payload.user) {
          const userData: Partial<User> = action.payload.user;
          setFormData((prevData) => ({
            ...prevData,
            institution: userData.institution?._id || "",
            // role: userData.role._id,
          }));
        } else {
          console.error("User verification failed:", action.payload);
        }
      });
      console.log("user verify called");
    }
  }, [cookies.token, dispatch]);

  useEffect(() => {
    dispatch(fetchAllRoles());
  }, [dispatch]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    validateField(name as ValidationFields, value);
  };

  const handleSelectChange = (type: string, value: string) => {
    if (type === "role") {
      const selectedRole = roles.find((role) => role.role === value);
      setFormData((prevData) => ({
        ...prevData,
        role: selectedRole ? selectedRole._id : "",
      }));
    } else if (type === "degree") {
      setFormData((prevData) => ({
        ...prevData,
        degree: value,
        department: "",
      }));
    } else if (type === "department") {
      setFormData((prevData) => ({
        ...prevData,
        department: value,
      }));
      validateField(type, value);
    }
  };
  const filteredRoles =
    user?.user?.role === "super admin"
      ? roles
      : roles.filter(
          (role) =>
            role.institution &&
            role.institution._id === user?.user?.institution?._id &&
            role.role === "student"
        );

  const handleSubmited = async () => {
    setLoading(true);
    try {
      const missingFields = checkRequiredFields();

      if (missingFields.length > 0) {
        throw new Error(
          `Please fill in the following required fields: ${missingFields.join(
            ", "
          )}`
        );
      }

      // Create FormData instance
      const formDataToSend = new FormData();
      formDataToSend.append("email", formData.email);
      formDataToSend.append("rollno", formData.rollno);
      formDataToSend.append("firstName", formData.firstName);
      formDataToSend.append("lastName", formData.lastName);
      formDataToSend.append("phone", formData.phone);
      formDataToSend.append("gender", formData.gender);
      formDataToSend.append("degree", formData.degree);
      formDataToSend.append("department", formData.department);
      formDataToSend.append("year", formData.year.toString());
      formDataToSend.append("startYear", formData.startYear.toString());

      formDataToSend.append("institution", formData.institution);

      formDataToSend.append("role", formData.role);
      if (formData.profile) {
        formDataToSend.append("profile", formData.profile);
      }
      if (formData.section) {
        formDataToSend.append("section", formData.section); // Add section if it exists
      }

      // Dispatch the thunk
      const result = await dispatch(
        createStudent({ formData, token: cookies.token })
      ).unwrap();

      // Handle success
      const successMessage =
        typeof result === "string" ? result : "User created successfully";
      toast({
        title: "Success",
        description: successMessage,
        variant: "default",
        style: {
          backgroundColor: "#399918",
          color: "#ffffff",
        },
      });
      // router.push("/");
    } catch (error) {
      console.error("Error creating user:", error);

      let errorMessage = "An unexpected error occurred. Please try again.";

      // Handle error
      if (error && typeof error === "object" && "message" in error) {
        const errorObj = error as { message: string };

        try {
          const parsedError = JSON.parse(errorObj.message);
          errorMessage =
            typeof parsedError === "string"
              ? parsedError
              : parsedError[0]?.value || errorMessage;
        } catch {
          errorMessage = errorObj.message;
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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = ["image/jpeg", "image/png"];
      const maxSize = 5 * 1024 * 1024; // 5MB in bytes

      if (!allowedTypes.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          profile: "Only JPG and PNG images are allowed.",
        }));
        e.target.value = ""; // Clear the input
        setFormData((prev) => ({ ...prev, profile: null }));
      } else if (file.size > maxSize) {
        setErrors((prev) => ({
          ...prev,
          profile: "Image size should not exceed 5MB.",
        }));
        e.target.value = "";
        setFormData((prev) => ({ ...prev, profile: null }));
      } else {
        setErrors((prev) => ({ ...prev, profile: null }));
        setFormData((prev) => ({ ...prev, profile: file }));
        setSelectedFile(file);
      }
    } else {
      setErrors((prev) => ({ ...prev, profile: null }));
      setFormData((prev) => ({ ...prev, profile: null }));
      setSelectedFile(null);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    const fileInput = document.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const handleViewFile = () => {
    if (selectedFile) {
      const fileURL = URL.createObjectURL(selectedFile);
      window.open(fileURL, "_blank");
    }
  };

  const checkRequiredFields = () => {
    const requiredFields = [
      "rollno",
      "email",
      "firstName",
      "lastName",
      "phone",
      "gender",
      "year",
      "degree",
      "department",
      "role",
      "startYear",
    ] as (keyof FormDataState)[];

    const missingFields = requiredFields.filter(
      (field) => !formData[field as keyof FormDataState]
    );

    return missingFields;
  };
  const getUniqueDegrees = (educationInfo: EducationInfo[]) => {
    const degreeSet = new Set<string>();
    educationInfo.forEach((info) => degreeSet.add(info.degree));
    return Array.from(degreeSet);
  };

  const validations = {
    rollno: (value: string) => {
      const regex = /^[A-Za-z0-9]+$/;
      return regex.test(value) ? null : "Enter only letters, numbers";
    },
    email: (value: string) => {
      const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      return regex.test(value) ? null : "Please enter a valid email address";
    },
    firstName: (value: string) => {
      const lettersNumbersOnlyRegex = /^[A-Za-z0-9]+$/;
      const capitalizedRegex = /^[A-Z][a-zA-Z0-9]{0,49}$/;

      if (!lettersNumbersOnlyRegex.test(value)) {
        return "No special characters";
      } else if (!capitalizedRegex.test(value)) {
        return "First letter must start with a capital letter";
      }
      return null;
    },
    lastName: (value: string) => {
      const regex = /^[A-Za-z]+$/;
      return regex.test(value) ? null : "No special characters";
    },
    phone: (value: string) => {
      if (value.length > 10) {
        return "Phone number cannot be more than 10 digits.";
      }
      if (!/^[6-9]\d{9}$/.test(value)) {
        return "Phone number must start with 6, 7, 8, 9 and contains exactly 10 digits";
      }
      return null;
    },
    year: (value: string) => {
      const yearNum = parseInt(value);
      return yearNum >= 2020 && yearNum <= 2050
        ? null
        : "Year should be between 2020 and 2050";
    },
    startYear: (value: string) => {
      const yearNum = parseInt(value);
      return yearNum >= 2015 && yearNum <= 2050
        ? null
        : "Year should be between 2020 and 2050";
    },
    gender: (value: string) => {
      const regex = /^(male|female|other)$/i;
      return regex.test(value)
        ? null
        : "Please select a valid gender (male, female, or other).";
    },
    degree: (value: any) => (value ? null : "Please select a degree"),
    department: (value: any) => (value ? null : "Please select a department"),
    role: (value: any) => (value ? null : "Please select a role"),
  };

  const handlePhoneChange = (e: { target: { value: any } }) => {
    const value = e.target.value;

    if (/^\d*$/.test(value)) {
      setFormData((prevData) => ({
        ...prevData,
        phone: value,
      }));

      if (value.length > 0) {
        const phoneError = validations.phone(value);
        setErrors((prev) => ({ ...prev, phone: phoneError }));
      } else {
        setErrors((prev) => ({ ...prev, phone: "" }));
      }
    }
  };

  const validateField = (name: keyof typeof validations, value: string) => {
    if (validations[name]) {
      const error = validations[name](value);
      setErrors((prev) => ({ ...prev, [name]: error }));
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
    inputBg: isDarkMode ? "#1F2937" : "#ffffff",
    tableCellBg: isDarkMode ? "#374151" : "#ffffff",
    tableRowHoverBg: isDarkMode ? "#4B5563" : "#F3F4F6",
    buttonBg: isDarkMode ? "#2563EB" : "#ff9c39",
    buttonText: isDarkMode ? "#ffffff" : "#000000",
  };

  return (
    <Card className={`shadow-xl mx-auto rounded-lg w-full p-6`}>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="mb-4">
          <div className="flex items-center mb-1">
            <div className="flex items-center">
              <label className="block">Roll No:</label>
              <div className="text-red-500 ml-2">
                <RequiredTooltip content="Required" />
              </div>
            </div>
            <div className="ml-2">
              <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
            </div>
          </div>
          <Input
            name="rollno"
            value={formData.rollno}
            onChange={handleChange}
            type="text"
            placeholder="Roll No"
          />
          {errors.rollno && <p className="text-red-500">{errors.rollno}</p>}
        </div>
        <div className="mb-4">
          <div className="flex items-center mb-1">
            <div className="flex items-center">
              <label className="block">Email Id:</label>
              <div className="text-red-500 ml-2">
                <RequiredTooltip content="Required" />
              </div>
            </div>
            <div className="ml-2">
              <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
            </div>
          </div>
          <Input
            name="email"
            value={formData.email}
            onChange={handleChange}
            type="email"
            placeholder="Email"
          />
          {errors.email && <p className="text-red-500">{errors.email}</p>}
        </div>
        <div className="mb-4">
          <div className="flex items-center mb-1">
            <label className="block"> First Name: </label>
            <div className="ml-2">
              <RequiredTooltip content="Required" />
            </div>
          </div>
          <Input
            type="text"
            name="firstName"
            placeholder="First Name"
            value={formData.firstName}
            onChange={handleChange}
            className="w-full border px-2 py-1 rounded"
          />
          {errors.firstName && (
            <p className="text-red-500">{errors.firstName}</p>
          )}
        </div>
        <div className="mb-4">
          <div className="flex items-center mb-1">
            <label className="block"> Last Name: </label>
            <div className="ml-2">
              <RequiredTooltip content="Required" />
            </div>
          </div>
          <Input
            type="text"
            name="lastName"
            placeholder="Last Name"
            value={formData.lastName}
            onChange={handleChange}
            className="w-full border px-2 py-1 rounded"
          />
          {errors.lastName && <p className="text-red-500">{errors.lastName}</p>}
        </div>

        <div className="mb-4">
          <div className="flex items-center mb-1">
            <label className="block"> Gender: </label>
            <div className="ml-2">
              <RequiredTooltip content="Required" />
            </div>
          </div>
          <div className="flex flex-col md:flex-row md:space-x-4 space-y-2 md:space-y-0">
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
            <label>
              <input
                type="radio"
                name="gender"
                value="other"
                onChange={handleChange}
                className="mr-2"
              />
              Others
            </label>
          </div>
          {errors.gender && <p className="text-red-500">{errors.gender}</p>}
        </div>

        <div className="mb-4">
          <div className="flex items-center mb-1">
            <label className="block"> Phone Number: </label>
            <div className="ml-2">
              <RequiredTooltip content="Required" />
            </div>
          </div>
          <Input
            type="text"
            name="phone"
            placeholder="Phone Number"
            value={formData.phone}
            onChange={handlePhoneChange}
            className="w-full border px-2 py-1 rounded"
          />
          {errors.phone && <p className="text-red-500">{errors.phone}</p>}
        </div>
      </div>
      <div className="mb-4">
        <div className="flex items-center mb-1">
          <div className="flex items-center">
            <label className="block">Section (Optional)</label>
          </div>
          <div className="ml-2">
            <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
          </div>
        </div>
        <Input
          name="section"
          value={formData.section || ""}
          onChange={handleChange}
          type="text"
          placeholder="Section"
        />
      </div>
      <div className="mb-8">
        <div className="flex items-center mb-1">
          <div className="flex items-center">
            <label className="block">Profile Pic: (optional)</label>
          </div>
          <div className="ml-2">
            <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
          </div>
        </div>
        <div className="relative flex items-center">
          <input
            type="file"
            name="image"
            onChange={handleImageChange}
            className="block w-full px-3 py-2 text-gray-900 placeholder-gray-400 border border-gray-300 rounded-md shadow-sm cursor-pointer focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
            accept="image/jpeg,image/png"
          />
        </div>
        {errors.profile && <p className="text-red-500">{errors.profile}</p>}
        {/* {formData.profile && <p className="text-green-500">File selected: {formData.profile.name}</p>} */}
        {selectedFile && (
          <div className="mt-2 flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
            <p className="text-sm  mr-2">
              Selected File:{" "}
              <span className="text-green-500">{selectedFile.name}</span>
            </p>
            <button
              onClick={handleViewFile}
              className="text-blue-500 underline flex items-center space-x-1 mr-2"
              title="View File"
            >
              <Eye size={16} /> view
            </button>
            <button
              onClick={handleRemoveFile}
              className="text-red-500 underline flex items-center space-x-1"
              title="Remove File"
            >
              <Trash2 size={16} /> remove
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="mb-4">
          <div className="flex items-center mb-1">
            <label className="block"> Degree: </label>
            <div className="ml-2">
              <RequiredTooltip content="Required" />
            </div>
          </div>
          <Select
            onValueChange={(value) => handleSelectChange("degree", value)}
            value={formData.degree}
          >
            <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
              <SelectValue placeholder="Select Degree" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Degree </SelectLabel>
                {getUniqueDegrees(educationInfo).map((degree) => (
                  <SelectItem key={degree} value={degree}>
                    {degree}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {errors.degree && <p className="text-red-500">{errors.degree}</p>}
        </div>
        <div className="mb-4">
          <div className="flex items-center mb-1">
            <label className="block"> Department: </label>
            <div className="ml-2">
              <RequiredTooltip content="Required" />
            </div>
          </div>
          <Select
            onValueChange={(value) => handleSelectChange("department", value)}
            disabled={!formData.degree} // Disable if degree is not selected
          >
            <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
              <SelectValue placeholder="Select Department" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Department</SelectLabel>
                {educationInfo
                  .filter(
                    (info: { degree: string }) =>
                      info.degree === formData.degree
                  )
                  .map(
                    (info: {
                      _id: Key | null | undefined;
                      department: any;
                    }) => (
                      <SelectItem
                        key={info._id}
                        value={String(info.department)}
                      >
                        {info.department}
                      </SelectItem>
                    )
                  )}
              </SelectGroup>
            </SelectContent>
          </Select>
          {errors.department && (
            <p className="text-red-500">{errors.department}</p>
          )}
        </div>
        <div className="mb-4">
          <div className="flex items-center mb-1">
            <label className="block">Joinning Year: </label>
            <div className="ml-2">
              <RequiredTooltip content="Required" />
            </div>
          </div>
          <Input
            type="number"
            name="startYear"
            placeholder="join Year"
            value={formData.startYear}
            onChange={handleChange}
            className="w-full border px-2 py-1 rounded"
          />
          {errors.startYear && (
            <p className="text-red-500">{errors.startYear}</p>
          )}
        </div>
        <div className="mb-4">
          <div className="flex items-center mb-1">
            <label className="block"> Year: </label>
            <div className="ml-2">
              <RequiredTooltip content="Required" />
            </div>
          </div>
          <Input
            type="number"
            name="year"
            placeholder="Year"
            value={formData.year}
            onChange={handleChange}
            className="w-full border px-2 py-1 rounded"
          />
          {errors.year && <p className="text-red-500">{errors.year}</p>}
        </div>

        <div className="mb-4">
          <div className="flex items-center mb-1">
            <label className="block"> Select Role: </label>
            <div className="ml-2">
              <RequiredTooltip content="Required" />
            </div>
          </div>
          <Select onValueChange={(value) => handleSelectChange("role", value)}>
            <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
              <SelectValue placeholder="Select Role" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Role</SelectLabel>
                {filteredRoles?.map((role) => (
                  <SelectItem key={role._id} value={role.role}>
                    {role.role}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {errors.role && <p className="text-red-500">{errors.role}</p>}
        </div>
      </div>

      <div className="flex flex-col items-center space-y-4 sm:flex-row sm:justify-end sm:space-y-0">
        <MailButton onClick={handleSubmited} />
      </div>
    </Card>
  );
};

export default StudentAdd;
