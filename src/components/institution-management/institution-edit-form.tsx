"use client";

import * as React from "react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useParams, useRouter } from "next/navigation";
import {
  fetchInstitutionById,
  updateInstitution,
} from "@/redux/slice/institution/institution";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { Loader2 } from "lucide-react";
import { useCookies } from "react-cookie";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { toast } from "../ui/use-toast";
import SubmitButton from "../common/submitButton";
import { useTheme } from "next-themes";

export function InstitutionEditForm() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { institutionById, error } = useAppSelector(
    (state) => state.institutions
  );
  const { theme } = useTheme();
  const [cookies, removeCookie] = useCookies(["token"]);

  const [inst_name, setInst_name] = useState("");
  const [inst_owner, setInst_owner] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  const [instNameError, setInstNameError] = useState("");
  const [instOwnerNameError, setInstOwnerNameError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [instAddressError, setInstAddressError] = useState("");

  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token: cookies.token }));
    }
  }, [cookies]);

  useEffect(() => {
    if (id) {
      dispatch(fetchInstitutionById({ id, token: cookies.token }));
    }
  }, [dispatch, id, cookies.token]);

  useEffect(() => {
    if (institutionById) {
      setInst_name(institutionById.inst_name || "");
      setInst_owner(institutionById.inst_owner || "");
      setPhone(institutionById.phone || "");
      setAddress(institutionById.address || "");
    }
  }, [institutionById]);

  // Validation functions
  const validateInstName = (name: string): string => {
    if (!/^[A-Za-z\s]+$/.test(name)) {
      return "Institution name can only contain alphabetic characters.";
    }
    return "";
  };

  const validateInstOwnerName = (name: string): string => {
    if (!/^[A-Za-z\s]+$/.test(name)) {
      return "Institution owner name can only contain alphabetic characters.";
    }
    if (name.length < 5) {
      return "Institution owner name must be at least 5 characters long.";
    }
    return "";
  };

  const validatePhone = (phoneNumber: string): string => {
    if (phoneNumber.length > 10) {
      return "Phone number cannot be more than 10 digits.";
    }
    if (!/^[6-9]\d{9}$/.test(phoneNumber)) {
      return "Phone number must start with 6, 7, 8, 9 and be 10 digits long.";
    }
    return "";
  };

  const validateInstAddress = (address: string): string => {
    const specialCharacterPattern = /[~`!@#$%^&*_+={}[\]|\\;:'"<>?]/;
    if (specialCharacterPattern.test(address)) {
      return "Address contains invalid special characters. Allowed characters are: . , ( ) - /";
    }
    return "";
  };

  // Handle change functions
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInst_name(value);
    setInstNameError(validateInstName(value));
  };

  const handleOwnerNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInst_owner(value);
    setInstOwnerNameError(validateInstOwnerName(value));
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (/^\d*$/.test(value)) {
      setPhone(value);
      setPhoneError(validatePhone(value));
    }
  };

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setAddress(value);
    setInstAddressError(validateInstAddress(value));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);

    const missingFields = [];
    if (!inst_name.trim()) missingFields.push("Institution Name");
    if (!inst_owner.trim()) missingFields.push("Institution Owner");
    if (!phone.trim()) missingFields.push("Phone Number");
    if (!address.trim()) missingFields.push("Address");

    if (missingFields.length > 0) {
      setLoading(false);
      toast({
        title: "Error",
        description: `Missing required fields: ${missingFields.join(", ")}`,
        variant: "destructive",
      });
      return;
    }

    // Perform all validations
    const nameError = validateInstName(inst_name);
    const ownerError = validateInstOwnerName(inst_owner);
    const phoneError = validatePhone(phone);
    const addressError = validateInstAddress(address);

    if (nameError || ownerError || phoneError || addressError) {
      setInstNameError(nameError);
      setInstOwnerNameError(ownerError);
      setPhoneError(phoneError);
      setInstAddressError(addressError);
      setLoading(false);
      return;
    }

    try {
      const result = await dispatch(
        updateInstitution({
          id,
          institutionData: {
            inst_name,
            inst_owner,
            phone,
            address,
          },
          token: cookies.token,
        })
      ).unwrap();

      router.push("/institution-management/institution-control");

      // Extract the value from the result message
      const successMessage =
        typeof result.message === "object"
          ? Object.values(result.message)[0]
          : result.message;

      toast({
        title: "Success",
        description: successMessage || "Institution Info Updated Successfully",
        // variant: "success",
        style: {
          backgroundColor: "#399918",
          color: "#ffffff",
        },
      });
    } catch (error) {
      console.error("Error updating institution info:", error);
      let errorMessage: string = "Failed to update institution info";

      // if (typeof error === "object" && error !== null && "message" in error) { ....................................//doubt
      //   // Extract the value from the error message if it's an object
      //   errorMessage =
      //     typeof error.message === "object"
      //       ? Object.values(error.message)[0]
      //       : error.message;
      // } else if (typeof error === "string") {
      //   errorMessage = error;
      // }

      if (typeof error === "object" && error !== null) {
        if ("message" in error) {
          const message = (error as { message: unknown }).message;

          if (typeof message === "object" && message !== null) {
            const messageValues = Object.values(message);
            errorMessage =
              messageValues.length > 0 ? String(messageValues[0]) : "";
          } else if (typeof message === "string") {
            errorMessage = message;
          }
        }
      } else if (typeof error === "string") {
        errorMessage = error;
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

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!institutionById) return <div>No institution found</div>;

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
          Institution Edit Form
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
        className=" shadow-xl w-full"
        style={{ boxShadow: "0px 4px 8px grey" }}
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
              What is Institution Edit Form ?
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
        <CardContent>
          <form onSubmit={handleSubmit}>
            <div className="grid w-full items-center gap-4">
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="inst_name">Institution Name</Label>
                <Input
                  id="inst_name"
                  placeholder="Institution Name"
                  value={inst_name}
                  onChange={handleNameChange}
                // required
                />
                {instNameError && (
                  <div className="text-red-500">{instNameError}</div>
                )}
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="inst_owner">Institution Owner</Label>
                <Input
                  id="inst_owner"
                  placeholder="Institution Owner"
                  value={inst_owner}
                  onChange={handleOwnerNameChange}
                // required
                />
                {instOwnerNameError && (
                  <div className="text-red-500">{instOwnerNameError}</div>
                )}
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  placeholder="Phone Number"
                  value={phone}
                  onChange={handlePhoneChange}
                // required
                />
                {phoneError && <div className="text-red-500">{phoneError}</div>}
              </div>
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  placeholder="Institution Address"
                  value={address}
                  onChange={handleAddressChange}
                // required
                />
                {instAddressError && (
                  <div className="text-red-500">{instAddressError}</div>
                )}
              </div>
            </div>
            <br />
            <div className="flex justify-end mt-4">

              <SubmitButton loading={loading} handleSubmit={handleSubmit} />
            </div>
          </form>
        </CardContent>
      </Card>
    </>
  );
}
