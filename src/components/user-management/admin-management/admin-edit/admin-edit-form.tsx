"use client";

import {
  AwaitedReactNode,
  JSXElementConstructor,
  Key,
  ReactElement,
  ReactNode,
  ReactPortal,
  useEffect,
  useState,
} from "react";
import { useRouter, useParams } from "next/navigation";
import FormData from "form-data";
import { useDispatch, useSelector } from "react-redux";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useAppSelector } from "@/redux/hooks";
import { useCookies } from "react-cookie";
import { fetchAllRoles, selectRoles } from "@/redux/slice/role/role";
import { fetchEducationInfo } from "@/redux/slice/educationInfo/educationInfo";
import { fetchUserById, updateUser } from "@/redux/slice/addUser/adduser";
import { Eye, Trash2 } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import RequiredTooltip from "@/components/common/requiredTooltip";
import HelpTooltip from "@/components/common/helpTooltip";
import MailButton from "@/components/common/mailButton";
import { useTheme } from "next-themes";
import { AppDispatch, RootState } from "@/redux/store";
import { fetchAllInstitutions } from "@/redux/slice/institution/institution";

type ValidationFields =
  | "empid"
  | "email"
  | "firstName"
  | "lastName"
  | "phone"
  | "gender"
  | "degree"
  | "department"
  | "designation";

interface FormErrors {
  institution: string | null; // Make sure to match the type
  empid?: string | null;
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  gender?: string | null;
  designation?: string | null;
  profile?: string | null;
  role?: string | null;
  degree?: string | null;
  department?: string | null;
}

interface User {
  _id: string;
  email: string;
  empid: string;
  firstName: string;
  lastName: string;
  phone?: string;
  gender?: string;
  profile?: string | null;
  degree?: string;
  department?: string;
  designation?: string;
  role?: {
    _id: string;
  };
  institution: {
    _id: string;
  };
}
interface FormDataState {
  empid: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  gender: string;
  profile: File | null;
  degree: string;
  department: string;
  designation: string;
  role: string;
  institution: string;
  section?: string | null; // Add section errors
}

interface EducationInfo {
  _id: string;
  degree: string;
  department: string | null;
}

const AdminEditForm = () => {
  const dispatch: AppDispatch = useDispatch();
  const { institutions } = useAppSelector((state) => state.institutions);
  const [cookies, removeCookie] = useCookies(["token"]);
  const { theme } = useTheme();
  const { id } = useParams();
  const roles = useAppSelector(selectRoles);
  const userState = useSelector((state: RootState) => state.userAccess);
  const { educationInfo } = useSelector(
    (state: RootState) => state.educationInfo
  );
  const [isInstituteDropdownOpen, setIsInstituteDropdownOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({
    institution: null, // Provide a default value for the required property
    empid: null,
    email: null,
    firstName: null,
    lastName: null,
    phone: null,
    gender: null,
    designation: null,
    profile: null,
    role: null,
    degree: null,
    department: null,
  });
  const [loading, setLoading] = useState(false);
  const [existingProfilePic, setExistingProfilePic] = useState<
    File | string | null
  >(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [formData, setFormData] = useState<FormDataState>({
    empid: "",
    email: "",
    firstName: "",
    lastName: "",
    phone: "",
    gender: "",
    profile: null, // Ensure this is File | null
    degree: "",
    department: "",
    designation: "",
    role: "",
    institution: "",
    section: null,
  });
  const router = useRouter();
  const user = useAppSelector((state) => state.userSignIn.user);

  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token: cookies.token })).then((action) => {
        if (action.payload && "user" in action.payload && action.payload.user) {
          const userData: Partial<User> = action.payload.user;
          setFormData((prevData) => ({
            ...prevData,
            // role: userData.role._id,
          }));
        } else {
          // Handle error case
          console.error("User verification failed:", action.payload);
        }
      });
      console.log("user verify called");
    }
  }, [cookies.token, dispatch]);
  useEffect(() => {
    if (userState.user && userState.user.profile) {
      setExistingProfilePic(userState.user.profile);
    }
  }, [userState.user]);

  const filteredRoles = formData.institution
    ? roles.filter(
        (role) =>
          role.institution && role.institution._id === formData.institution
      )
    : [];

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    validateField(name as ValidationFields, value);
  };

  const validateField = (name: ValidationFields, value: string) => {
    if (validations[name]) {
      const error = validations[name](value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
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

  useEffect(() => {
    dispatch(fetchAllRoles());
    dispatch(fetchEducationInfo());
    dispatch(fetchAllInstitutions());
  }, [dispatch]);

  useEffect(() => {
    if (id && typeof id === "string") {
      dispatch(fetchUserById(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (userState.user) {
      setFormData({
        empid: userState.user.empid,
        email: userState.user.email,
        firstName: userState.user.firstName,
        lastName: userState.user.lastName,
        phone: userState.user.phone || "", // Ensure phone is a string
        gender: userState.user.gender || "", // Ensure gender is a string
        degree: userState.user.degree || "", // Ensure degree is a string
        department: userState.user.department || "", // Ensure department is a string
        section: userState.user.section || null,
        designation: userState.user.designation || "", // Ensure designation is a string
        profile:
          userState.user.profile &&
          typeof userState.user.profile === "object" &&
          "size" in userState.user.profile
            ? userState.user.profile
            : null,
        role: userState.user.role ? userState.user.role._id : "", // Proper check for role
        institution: userState.user.institution
          ? userState.user.institution._id
          : "", // Proper check for institution
      });
    }
  }, [userState.user]);

  const handleSelectChange = (
    type: ValidationFields | "institution" | "role",
    value: string
  ) => {
    if (type === "institution") {
      const selectedInstitution = institutions.find(
        (inst: { _id: string }) => inst._id === value
      );
      console.log("Selected Institution ID:", value);
      console.log("Selected Institution Name:", selectedInstitution?.inst_name);
      console.log("Selected Role ID:", value);
      setFormData((prevData) => ({
        ...prevData,
        institution: value,
        role: "", // Reset role when institution changes
      }));
    } else if (type === "role") {
      setFormData((prevData) => ({
        ...prevData,
        role: value,
      }));
    } else if (type === "degree" || type === "department") {
      setFormData((prevData) => ({
        ...prevData,
        [type]: value,
      }));
    }

    validateField(type as ValidationFields, value); // Safe cast since we've checked the type
  };

  const handleSubmited = async () => {
    try {
      const missingFields = checkRequiredFields();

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

      const hasErrors = Object.values(errors).some(
        (error) => error !== null && error !== ""
      );
      if (hasErrors) {
        toast({
          title: "Error",
          description: "Please correct the errors before submitting.",
          variant: "destructive",
        });
        return;
      }

      setLoading(true);
      const idToUse = Array.isArray(id) ? id[0] : id;

      // Explicitly create FormData
      const formDataToSend = new FormData();
      formDataToSend.append("email", formData.email);
      formDataToSend.append("empid", formData.empid);
      formDataToSend.append("firstName", formData.firstName);
      formDataToSend.append("lastName", formData.lastName);
      formDataToSend.append("phone", formData.phone);
      formDataToSend.append("degree", formData.degree);
      formDataToSend.append("department", formData.department);
      formDataToSend.append("designation", formData.designation);
      formDataToSend.append("gender", formData.gender);
      formDataToSend.append("role", formData.role);
      formDataToSend.append("institution", formData.institution);
      if (formData.section) {
        formDataToSend.append("section", formData.section); // Add section if it exists
      }
      if (formData.profile) {
        formDataToSend.append("profile", formData.profile);
      }

      console.log("formDataToSend", formDataToSend);

      // Ensure formDataToSend is the native FormData object when dispatching
      const result = await dispatch(
        updateUser({
          id: idToUse,
          formData: formDataToSend as any,
          token: cookies.token,
        })
      ).unwrap();
      const successMessage =
        typeof result === "string" ? result : "User updated successfully";

      toast({
        title: "Success",
        description: successMessage,
        variant: "default",
        style: {
          backgroundColor: "#399918",
          color: "#ffffff",
        },
      });

      // router.push("/"); // or wherever you want to redirect after successful update
    } catch (error) {
      console.error("Error creating user:", error);

      let errorMessage = "An unexpected error occurred. Please try again.";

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

  const getUniqueDegrees = (educationInfo: EducationInfo[]) => {
    const degreeSet = new Set<string>();
    educationInfo.forEach((info) => degreeSet.add(info.degree));
    return Array.from(degreeSet);
  };

  const validations: Record<
    ValidationFields,
    (value: string) => string | null
  > = {
    empid: (value) => {
      return /^[a-zA-Z0-9]+$/.test(value)
        ? null
        : "Employee ID containing only letters and numbers.";
    },
    email: (value) => {
      return /\S+@\S+\.\S+/.test(value)
        ? null
        : "Please enter a valid email address.";
    },
    firstName: (value) => {
      return /^[a-zA-Z]+$/.test(value)
        ? null
        : "No special characters allowed.";
    },
    lastName: (value) => {
      return /^[a-zA-Z]+$/.test(value)
        ? null
        : "No special characters allowed.";
    },
    phone: (value) => {
      return /^\d{10}$/.test(value)
        ? null
        : "Please enter a valid phone number.";
    },
    gender: (value) => {
      return value === "male" || value === "female"
        ? null
        : "Please select a valid gender (male, female).";
    },
    degree: (value) => {
      return value ? null : "Please select a degree.";
    },
    department: (value) => {
      return value ? null : "Please select a department.";
    },
    designation: (value) => {
      return value ? null : "Please enter a designation.";
    },
  };

  const checkRequiredFields = () => {
    const requiredFields = [
      "empid",
      "email",
      "firstName",
      "lastName",
      "phone",
      "gender",
      "designation",
      "degree",
      "department",
      "role",
    ] as (keyof FormDataState)[]; // Explicitly assert the type of the keys

    const missingFields = requiredFields.filter(
      (field) => !formData[field as keyof FormDataState]
    );

    return missingFields;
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
        e.target.value = ""; // Clear the input
        setFormData((prev) => ({ ...prev, profile: null }));
      } else {
        setErrors((prev) => ({ ...prev, profile: null }));
        setFormData((prev) => ({ ...prev, profile: file }));
        setExistingProfilePic(null);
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
    // Reset the file input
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
      <div className="flex-grow flex justify-center mb-9">
        <h2
          className="scroll-m-20 text-2xl font-semibold tracking-tight text-center p-4 relative"
          style={{
            color: styles.headerColor,
            borderBottom: `3px solid ${styles.headerUnderline}`,
            letterSpacing: "0.1em", // Increased letter spacing for a modern look
            textTransform: "uppercase", // Make the text uppercase for emphasis
          }}
        >
          Admin Edit Form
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
        className={"shadow-xl mx-auto bg-white rounded-lg w-full "}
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
            <h2 className="text-lg mb-2 font-bold">
              What is Admin Edit Form ?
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
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-1">
            <div className="mb-4">
              <div className="flex items-center mb-1">
                <div className="flex items-center">
                  <label className="block">Employee Id:</label>
                  <div className="text-red-500 ml-2">
                    <RequiredTooltip content="Required" />
                  </div>
                </div>
                <div className="ml-2">
                  <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                </div>
              </div>
              <Input
                name="empid"
                value={formData.empid}
                onChange={handleChange}
                type="text"
                placeholder="Emp Id"
                className="w-full border px-2 py-1 rounded"
              />
              {errors.empid && <p className="text-red-500">{errors.empid}</p>}
            </div>

            <div className="mb-4">
              <div className="flex items-center mb-1">
                <div className="flex items-center">
                  <label className="block">Email:</label>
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
                className="w-full border px-2 py-1 rounded"
              />
              {errors.email && <p className="text-red-500">{errors.email}</p>}
            </div>

            <div className="mb-4">
              <div className="flex items-center mb-1">
                <div className="flex items-center">
                  <label className="block">First Name:</label>
                  <div className="text-red-500 ml-2">
                    <RequiredTooltip content="Required" />
                  </div>
                </div>
                <div className="ml-2">
                  <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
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
                <div className="flex items-center">
                  <label className="block">Last Name:</label>
                  <div className="text-red-500 ml-2">
                    <RequiredTooltip content="Required" />
                  </div>
                </div>
                <div className="ml-2">
                  <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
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
              {errors.lastName && (
                <p className="text-red-500">{errors.lastName}</p>
              )}
            </div>

            <div className="mb-4">
              <div className="flex items-center mb-1">
                <div className="flex items-center">
                  <label className="block">Gender:</label>
                  <div className="text-red-500 ml-2">
                    <RequiredTooltip content="Required" />
                  </div>
                </div>
                <div className="ml-2">
                  <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                </div>
              </div>

              <RadioGroup
                value={formData.gender}
                onValueChange={(value) => handleSelectChange("gender", value)}
                className="flex flex-col md:flex-row md:space-x-4 space-y-2 md:space-y-0" // This makes the radio buttons display in a row with spacing between them
              >
                <div className="flex items-center">
                  <RadioGroupItem value="male" id="gender-male" />
                  <label htmlFor="gender-male" className="ml-2">
                    Male
                  </label>
                </div>

                <div className="flex items-center">
                  <RadioGroupItem value="female" id="gender-female" />
                  <label htmlFor="gender-female" className="ml-2">
                    Female
                  </label>
                </div>

                <div className="flex items-center">
                  <RadioGroupItem value="other" id="gender-other" />
                  <label htmlFor="gender-other" className="ml-2">
                    Other
                  </label>
                </div>
              </RadioGroup>

              {errors.gender && <p className="text-red-500">{errors.gender}</p>}
            </div>

            <div className="mb-4">
              <div className="flex items-center mb-1">
                <div className="flex items-center">
                  <label className="block">Phone Number:</label>
                  <div className="text-red-500 ml-2">
                    <RequiredTooltip content="Required" />
                  </div>
                </div>
                <div className="ml-2">
                  <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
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

          <div className="mb-8">
            <div className="flex items-center mb-1">
              <div className="flex items-center">
                <label className="block">Profile Pic: (optional)</label>
                <div className="text-red-500 ml-2">
                  <RequiredTooltip content="Required" />
                </div>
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
            {errors.profile && (
              <p className="mt-2 text-sm text-red-500">{errors.profile}</p>
            )}
            {/* {formData.profile && (
          <p className="mt-2 text-sm text-green-500">
            File selected: {formData.profile.name}
          </p>
        )} */}
            {existingProfilePic && typeof existingProfilePic === "string" && (
              <p className="mt-2 flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
                Existing file:{" "}
                <span className="ml-2 text-gray-700">
                  {/* Display the file name extracted from the URL */}(
                  {existingProfilePic.split("/").pop()?.split("_").pop()})
                </span>{" "}
                <a
                  href={existingProfilePic}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 underline mb-2 sm:mb-0 sm:mr-2"
                >
                  <div className="flex items-center space-x-1 ml-2">
                    <Eye style={{ width: "20px", height: "20px" }} />
                    <span>View Image</span>
                  </div>
                </a>
              </p>
            )}

            {/* {formData.profile && formData.profile instanceof File && (
            <p className="mt-2 text-sm text-green-500">
              New file selected: {formData.profile.name}
            </p>
          )} */}
            {selectedFile && (
              <div className="mt-2 flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-2">
                <p className="text-sm  mr-2">
                  New file selected:{" "}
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-2">
            <div className="mb-4">
              <div className="flex items-center mb-1">
                <div className="flex items-center">
                  <label className="block">Degree:</label>
                  <div className="text-red-500 ml-2">
                    <RequiredTooltip content="Required" />
                  </div>
                </div>
                <div className="ml-2">
                  <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                </div>
              </div>{" "}
              <Select
                onValueChange={(value) => handleSelectChange("degree", value)}
                value={formData.degree}
              >
                <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                  <SelectValue placeholder="Select Degree" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Degree</SelectLabel>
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
                <div className="flex items-center">
                  <label className="block">Department:</label>
                  <div className="text-red-500 ml-2">
                    <RequiredTooltip content="Required" />
                  </div>
                </div>
                <div className="ml-2">
                  <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                </div>
              </div>{" "}
              <Select
                onValueChange={(value) =>
                  handleSelectChange("department", value)
                }
                disabled={!formData.degree} // Disable if degree is not selected
                value={formData.department}
              >
                <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                  <SelectValue placeholder="Select Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Department</SelectLabel>
                    {educationInfo
                      .filter(
                        (info) =>
                          info.degree === formData.degree &&
                          info.department !== null
                      ) // Filter out null values
                      .map((info) => (
                        <SelectItem
                          key={info._id}
                          value={info.department as string}
                        >
                          {" "}
                          {/* Type assertion */}
                          {info.department}
                        </SelectItem>
                      ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
              {errors.department && (
                <p className="text-red-500">{errors.department}</p>
              )}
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
            <div className="mb-4">
              <div className="flex items-center mb-1">
                <div className="flex items-center">
                  <label className="block">Designation:</label>
                  <div className="text-red-500 ml-2">
                    <RequiredTooltip content="Required" />
                  </div>
                </div>
                <div className="ml-2">
                  <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                </div>
              </div>
              <Input
                type="text"
                name="designation"
                placeholder="Designation"
                value={formData.designation}
                onChange={handleChange}
                className="w-full border px-2 py-1 rounded"
              />
              {errors.designation && (
                <p className="text-red-500">{errors.designation}</p>
              )}
            </div>

            <div className="mb-4">
              <div className="flex items-center mb-1">
                <label className="block"> Select Institution: </label>
                <div className="ml-2">
                  <RequiredTooltip content="Required" />
                </div>
              </div>
              <Select
                value={formData.institution || ""} // Provide a default empty string if institution is null or undefined
                onValueChange={(value) => {
                  handleSelectChange("institution", value);
                  setIsInstituteDropdownOpen(false);
                }}
                onOpenChange={(open) => setIsInstituteDropdownOpen(open)}
              >
                <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                  <SelectValue placeholder="Select Institution">
                    {institutions.find(
                      (inst: { _id: string }) =>
                        inst._id === formData.institution
                    )?.inst_name || "Select Institution"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-[200px] overflow-y-auto">
                  <SelectGroup>
                    <SelectLabel>Institution</SelectLabel>
                    {institutions.map(
                      (institution: {
                        _id: string;
                        inst_name:
                          | string
                          | number
                          | bigint
                          | boolean
                          | ReactElement<
                              any,
                              string | JSXElementConstructor<any>
                            >
                          | Iterable<ReactNode>
                          | ReactPortal
                          | Promise<AwaitedReactNode>
                          | null
                          | undefined;
                      }) => {
                        // Ensure institution._id is treated as a string
                        const institutionId = institution._id || ""; // Fallback to empty string
                        return (
                          <SelectItem key={institutionId} value={institutionId}>
                            {institution.inst_name}
                          </SelectItem>
                        );
                      }
                    )}
                  </SelectGroup>
                </SelectContent>
              </Select>

              {errors.institution && (
                <p className="text-red-500">{errors.institution}</p>
              )}
            </div>

            <div className="mb-4">
              <div className="flex items-center mb-1">
                <label className="block"> Select Role: </label>
                <div className="ml-2">
                  <RequiredTooltip content="Required" />
                </div>
              </div>
              <Select
                value={formData.role} // Ensure that the role _id is set in formData.role
                onValueChange={(value) => {
                  handleSelectChange("role", value);
                  setIsRoleDropdownOpen(false);
                }}
                onOpenChange={(open) => setIsRoleDropdownOpen(open)}
                disabled={!formData.institution} // Only enable role selection if institution is selected
              >
                <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                  <SelectValue placeholder="Select Role">
                    {/* Only display "admin" as the role */}
                    {filteredRoles.find((role) => role._id === formData.role)
                      ?.role || "Select Role"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-[200px] overflow-y-auto">
                  <SelectGroup>
                    <SelectLabel>Role</SelectLabel>
                    {/* Filter and display only the "admin" role */}
                    {filteredRoles
                      .filter((role) => role.role === "admin")
                      .map((role) => (
                        <SelectItem key={role._id} value={role._id}>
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
        </CardContent>
      </Card>
    </>
  );
};

export default AdminEditForm;
