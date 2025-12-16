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
import { Input } from "../ui/input";
import { useDispatch, useSelector } from "react-redux";
import { bulkUploadUsers, getAllModules } from "@/redux/slice/addUser/adduser";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useAppSelector } from "@/redux/hooks";
import { useCookies } from "react-cookie";
import { AppDispatch } from "@/redux/store";
import { fetchAllRoles, selectRoles } from "@/redux/slice/role/role";
import { toast } from "@/components/ui/use-toast";
import MailButton from "../common/mailButton";
import SubmitButton from "../common/submitButton";
import PreviousButton from "../common/previousButton";
import NextButton from "../common/nextButton";



interface User {
  _id: string;
  email: string;
  empid: string;
  firstName: string;
  lastName: string;
  phone: string;
  gender: string;
  designation: string;
  profile: string | null;
  role: {
    _id: string;
  };
  institution: {
    _id: string;
  };
}


const BulkUploadsUser = () => {
  const dispatch: AppDispatch = useDispatch();
  const [formData, setFormData] = useState<{
    file: File | null;
    role: string;
    institution: string;
  }>({
    file: null,
    role: "",
    institution: "",
  });
  const router = useRouter();
  const roles = useAppSelector(selectRoles);
  const [cookies, removeCookie] = useCookies(["token"]);
  const [phase, setPhase] = useState(1);
  const [loading, setLoading] = useState(false);

  const user = useAppSelector((state) => state.userSignIn.user);
  

  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token: cookies.token })).then((action) => {
        if (action.payload && 'user' in action.payload && action.payload.user) {
          const userData: Partial<User> = action.payload.user;
          setFormData((prevData) => ({
            ...prevData,
            institution: userData.institution?._id || '',
            // role: userData.role._id,
          }));
        } else {
          console.error('User verification failed:', action.payload);
        }
      });
      console.log("user verify called");
    }
  }, [cookies.token, dispatch]);




  useEffect(() => {
    dispatch(fetchAllRoles());
  }, [dispatch]);
  const filteredRoles =
  user?.user?.role === "super admin"
    ? roles
    : roles.filter(
        (role) =>
          role.institution && role.institution._id === user?.user?.institution?._id
      );

const currentRoles = filteredRoles

  const handleChange = (e: { target: { name: any; value: any; }; }) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      setFormData({
        ...formData,
        file: files[0], // Take the first file
      });
    } else {
      console.error("No file selected");
      setFormData({
        ...formData,
        file: null, // Reset file to null if no file selected
      });
    }
  };
  
  

  const handleSelectChange = (type: string, value: string) => {
    if (type === "role") {
      const selectedRole = roles.find((role) => role.role === value);
      setFormData((prevData) => ({
        ...prevData,
        role: selectedRole ? selectedRole._id : "",
      }));
    }
  };




  const handleNext = () => setPhase(phase + 1);
  const handlePrevious = () => setPhase(phase - 1);

  const handleSubmit = async () => {
    setLoading(true);

    try {
      // Create a new FormData object to send as form data
      const formDataToSend = new FormData();
      
      // Append the role, institution, and file to the form data
      if (formData.role) {
        formDataToSend.append("role", formData.role);
      } else {
        throw new Error("Role is missing");
      }
  
      if (formData.institution) {
        formDataToSend.append("institution", formData.institution);
      } else {
        throw new Error("Institution is missing");
      }
  
      if (formData.file) {
        formDataToSend.append("file", formData.file);
      } else {
        throw new Error("No file selected");
      }
  
      // Dispatch the action to upload the users, ensuring that the formDataToSend is used
     const result = await dispatch(bulkUploadUsers({ formData: formDataToSend as any, token: cookies.token }));
      const successMessage = typeof result === "string" ? result : "User created successfully";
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




  return (
    <Card className="p-6 rounded-lg shadow-lg w-full">
      <CardContent>
        {phase === 1 && (
          <>
            <h2 className="text-2xl mb-4">Add CSV file in Bulk Upload user - Step 1</h2>
            <div className="mb-4">
              <label className="block mb-1">CSV File</label>
              <Input
                type="file"
                name="file"
                onChange={handleImageChange}
                className="w-full border px-2 py-1 rounded"
              />
            </div>
            <div className="justify-between">
            <NextButton  onClick={handleNext} />
            </div>
            {/* <Button onClick={handleNext}>Proceed</Button> */}
          </>
        )}

        {phase === 2 && (
          <>
            <h2 className="text-2xl mb-4">Add User in role and module - Step 3</h2>

            <div className="mb-4">
              <label className="block mb-1">Select Role</label>
              <Select onValueChange={(value) => handleSelectChange("role", value)}>
                <SelectTrigger className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white">
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Role</SelectLabel>
                    {currentRoles.map((role) => (
                      <SelectItem key={role._id} value={role.role}>
                        {role.role}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>


            <div className="flex justify-between">
            <PreviousButton  onClick={handlePrevious} loading={undefined} />

              <NextButton  onClick={handleNext} />

            </div>
          </>
        )}

        {phase === 3 && (
          <>
            <h2 className="text-2xl mb-4">Add User Form - Step 4</h2>

            <p className="mb-4">
              Click on the button send Email to send the password and username to the user
            </p>
            <div className="flex justify-between">
            <PreviousButton  onClick={handlePrevious} loading={undefined} />
              <SubmitButton loading={loading} handleSubmit={handleSubmit} />
              </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default BulkUploadsUser;
