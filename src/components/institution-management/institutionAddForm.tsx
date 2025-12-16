"use client";

import React, { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Card, CardContent, CardHeader } from "../ui/card";
import { Input } from "../ui/input";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { createInstitution } from "@/redux/slice/institution/institution";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useCookies } from "react-cookie";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useToast } from "../ui/use-toast";
import SubmitButton from "../common/submitButton";
import { Label } from "../ui/label";
import { useTheme } from "next-themes";
import RequiredTooltip from "../common/requiredTooltip";
import HelpTooltip from "../common/helpTooltip";

const InstitutionAddForm = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { toast } = useToast();
  const { theme } = useTheme();

  const [instName, setInstName] = useState("");
  const [instOwner, setInstOwner] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [cookies, removeCookie] = useCookies(["token"]);

  // Fetching error from Redux store
  const error = useAppSelector((state) => state.institutions.error);

  /// phone
  const handlePhoneKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const charCode = e.which ? e.which : e.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      e.preventDefault();
    }
  };
  const validatePhone = (phoneNumber: string): string => {
    if (phoneNumber.length > 10) {
      return "Phone number cannot be more than 10 digits.";
    }
    if (!/^[6-9]\d{9}$/.test(phoneNumber)) {
      return "Invalid Number";
    }
    return "";
  }; ////
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    // Only allow digits
    if (/^\d*$/.test(value)) {
      setPhone(value);

      // Validate phone number
      if (value.length > 0) {
        const phoneError = validatePhone(value);
        setPhoneError(phoneError);
      } else {
        setPhoneError("");
      }
    }
  }; ////
  const [phoneError, setPhoneError] = useState<string>(""); ///

  ///insname
  const validateInstName = (name: string): string => {
    if (!/^[A-Za-z\s]+$/.test(name)) {
      // Allow only alphabetic characters
      return "Institution name can only contain alphabetic characters.";
    }
    return "";
  };
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInstName(value);

    // Validate institution name
    if (value.length > 0) {
      const instNameError = validateInstName(value);
      setInstNameError(instNameError);
    } else {
      setInstNameError("");
    }
  };
  const [instNameError, setInstNameError] = useState<string>(""); /////

  ///insownername
  const validateInstOwnerName = (name: string): string => {
    if (!/^[A-Za-z\s.]+$/.test(name)) {
      // Allow only alphabetic characters
      return "Institution Owner name can only contain alphabetic characters.";
    }
    // if (name.length < 5) {
    //   return "Institution name must be at least 5 characters long.";
    // }
    return "";
  };
  const handleOwnerNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInstOwner(value);

    // Validate institution name
    if (value.length > 0) {
      const instOwnerNameError = validateInstOwnerName(value);
      setInstOwnerNameError(instOwnerNameError);
    } else {
      setInstOwnerNameError("");
    }
  };
  const [instOwnerNameError, setInstOwnerNameError] = useState<string>(""); /////

  ///insaddress valii
  const validateInstAddress = (address: string): string => {
    // Define the regex pattern for address validation (format check)
    const addressPattern = /^[\dA-Za-z\s.,()-/]+$/;

    // Define the regex pattern for detecting special characters
    const specialCharacterPattern = /[~`!@#$%^&*_+={}[\]|\\;:'"<>?]/;
    // Check if the address contains any special characters
    if (specialCharacterPattern.test(address)) {
      return "Address contains invalid special characters. Allowed characters are: . , ( ) - /";
    }

    // Return an empty string if the address is valid
    return "";
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAddress(value);

    // Validate institution name
    if (value.length > 0) {
      const instAddressError = validateInstAddress(value);
      setInstAddressError(instAddressError);
    } else {
      setInstAddressError("");
    }
  };
  const [instAddressError, setInstAddressError] = useState<string>(""); /////

  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
      router.push("/signin");
    } else {
      dispatch(userVerify({ token: cookies.token }));
    }
  }, [cookies]);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await dispatch(
        createInstitution({
          token: cookies.token,
          institutionData: {
            inst_name: instName,
            inst_owner: instOwner,
            phone,
            address,
          },
        })
      ).unwrap();
      // The result now contains the message array from the backend
      const successMessage =
        result[0]?.value || "Institution created successfully";

      toast({
        title: "Success",
        description: successMessage || "Institution created successfully",
        // variant: "success",
        style: {
          backgroundColor: "#399918", // Royal green color
          color: "#ffffff", // Text color
        },
      });

      router.push("/institution-management/institution-control");
    } catch (error) {
      console.error("Error creating institution:", error);
      toast({
        title: "Error",
        description: "Internal server error. Please try again later.",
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
    inputBg: isDarkMode ? "#1F2937" : "#ffffff",
    inputBgx: isDarkMode ? "#1F2937" : "#F3F4F6",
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
            letterSpacing: "0.1em", // Increased letter spacing for a modern look
            textTransform: "uppercase", // Make the text uppercase for emphasis
          }}
        >
          Institution Add Form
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
        className="shadow-xl mx-auto rounded-lg w-full p-6"
        style={{
          boxShadow: styles.cardShadow,
          backgroundColor: styles.cardBg,
          color: styles.textColor,
        }}
      >
        <CardHeader>
          <div
            className="p-6 rounded-md shadow-md"
            style={{
              borderColor: styles.inputBorderColor,
              color: styles.textColor,
              backgroundColor: styles.inputBgx,
            }}
          >
            <h2 className="text-lg mb-2 font-bold">
              What is Institution Add Form ?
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
        </CardHeader>{" "}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6"> */}

          <div className="">
            <div className="flex items-center mb-1">
              <div className="flex items-center">
                <label className="block">Institution Name:</label>
                <div className="text-red-500 ml-2">
                  <RequiredTooltip content="Required" />
                </div>
              </div>
              <div className="ml-2">
                <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
              </div>
            </div>
            <Input
              placeholder="Institution Name"
              value={instName}
              onChange={handleNameChange}
              required
            />
            {instNameError && (
              <div className="text-red-500 mt-2 mb-2">{instNameError}</div>
            )}
          </div>
          <div className="">
            <div className="flex items-center mb-1">
              <div className="flex items-center">
                <label className="block">Institution Owner:</label>
                <div className="text-red-500 ml-2">
                  <RequiredTooltip content="Required" />
                </div>
              </div>
              <div className="ml-2">
                <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
              </div>
            </div>
            <Input
              placeholder="Institution Owner"
              value={instOwner}
              onChange={handleOwnerNameChange}
              required
            />

            {instOwnerNameError && (
              <div className="text-red-500 mt-2 mb-2">{instOwnerNameError}</div>
            )}
          </div>
          <div className="">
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
              placeholder="Phone"
              value={phone}
              onChange={handlePhoneChange}
              onKeyPress={handlePhoneKeyPress}
              required
            />

            {phoneError && (
              <div className="text-red-500 mt-2 mb-2">{phoneError}</div>
            )}
          </div>
          <div className="">
            <div className="flex items-center mb-1">
              <div className="flex items-center">
                <label className="block">Institution Address:</label>
                <div className="text-red-500 ml-2">
                  <RequiredTooltip content="Required" />
                </div>
              </div>
              <div className="ml-2">
                <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
              </div>
            </div>
            <Input
              placeholder="Institution Address"
              value={address}
              onChange={handleAddressChange}
              required
            />
            {instAddressError && (
              <div className="text-red-500 mt-2 mb-2">{instAddressError}</div>
            )}
          </div>
          {/* </div> */}

          {/* {error && <div className="text-red-500 mb-4">{error}</div>} */}
          {/* {(phoneError) && <div className="text-red-500 mb-4">{phoneError}</div>} */}
          <div className="flex justify-end mt-8">
           
            <SubmitButton loading={loading} handleSubmit={handleSubmit} />
          </div>
        </form>
      </Card>
    </>
  );
};

export default InstitutionAddForm;
