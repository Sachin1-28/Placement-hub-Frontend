"use client";
import * as React from "react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchEducationInfoById,
  updateEducationInfo,
} from "@/redux/slice/educationInfo/educationInfo";
import { useParams, useRouter } from "next/navigation";
import { useCookies } from "react-cookie";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { toast } from "../ui/use-toast";
import SubmitButton from "../common/submitButton";
import RequiredTooltip from "../common/requiredTooltip";
import HelpTooltip from "../common/helpTooltip";
import { useTheme } from "next-themes";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";
import { RootState } from "@/redux/store";

export function DegreeEditForm() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<ThunkDispatch<RootState, void, AnyAction>>();
  const router = useRouter();
  const { theme } = useTheme();
  const [degree, setDegree] = useState("");
  const [department, setDepartment] = useState("");
  const [semester, setSemester] = useState("");
  const [graduate, setGraduate] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({
    degree: "",
    department: "",
    semester: "",
    graduate: "",
  });

  const { educationInfoById } = useSelector((state: any) => ({
    educationInfoById: state.educationInfo.educationInfoById,
    loading: state.educationInfo.loading,
  }));
  const [cookies, removeCookie] = useCookies(["token"]);

  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
      router.push("/signin");
    } else {
      dispatch(userVerify({ token: cookies.token }));
    }
  }, [cookies]);

  useEffect(() => {
    if (id) {
      dispatch(fetchEducationInfoById({ id, token: cookies.token }));
    }
  }, [dispatch, id, cookies.token]);

  useEffect(() => {
    if (educationInfoById) {
      setDegree(educationInfoById.degree);
      setDepartment(educationInfoById.department || "");
      setSemester(educationInfoById.semester);
      setGraduate(educationInfoById.graduate || "");
    }
  }, [educationInfoById]);

  const validateDegree = (value: string) => {
    const regex = /^[A-Za-z]+(?: [A-Za-z]+)*(\.[A-Za-z]+)*$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        degree:
          'Invalid degree name. Only alphabets, ".", and single spaces allowed.',
      }));
    } else {
      setErrors((prev) => ({ ...prev, degree: "" }));
    }
  };

  const validateDepartment = (value: string) => {
    const regex = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        department:
          "Invalid department name. Only alphabets and single spaces allowed.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, department: "" }));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);

    // Validate required fields
    const requiredFields = { degree, department, semester, graduate };
    const newErrors = Object.entries(requiredFields).reduce(
      (acc: { [key: string]: string }, [key, value]) => {
        if (!value) {
          acc[key] = `${key.charAt(0).toUpperCase() + key.slice(1)
            } is required.`;
        }
        return acc;
      },
      {}
    );

    if (Object.keys(newErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...newErrors }));
      setLoading(false);
      return;
    }

    // Check for existing errors
    if (errors.degree || errors.department) {
      toast({
        title: "Error",
        description: "Please fix the errors before submitting.",
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    try {
      const resultAction = await dispatch(
        updateEducationInfo({
          id,
          degreeUpdate: { degree, department, semester, graduate },
          token: cookies.token,
        })
      );

      if (updateEducationInfo.fulfilled.match(resultAction)) {
        toast({
          title: "Success",
          description: "Education Info Updated Successfully",
          // variant: "success",
          style: {
            backgroundColor: "#399918",
            color: "#ffffff",
          },
        });
        router.push("/degree-management/degree-control");
      } else if (updateEducationInfo.rejected.match(resultAction)) {
        throw new Error(resultAction.error.message);
      }
    } catch (error) {
      console.error("Error updating education info:", error);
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
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          Degree Edit Form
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
        className=" shadow-xl w-full w-full"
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
              What is Degree Edit Form ?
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
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col space-y-1.5">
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
                </div>
                <Input
                  id="degree"
                  placeholder="Degree Name"
                  value={degree}
                  onChange={(e) => {
                    setDegree(e.target.value);
                    validateDegree(e.target.value);
                  }}
                  required
                />
                {errors.degree && (
                  <span className="text-red-500">{errors.degree}</span>
                )}
              </div>
              <div className="flex flex-col space-y-1.5">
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
                <Input
                  id="department"
                  placeholder="Department Name"
                  value={department}
                  onChange={(e) => {
                    setDepartment(e.target.value);
                    validateDepartment(e.target.value);
                  }}
                  required
                />
                {errors.department && (
                  <span className="text-red-500">{errors.department}</span>
                )}
              </div>
              <div className="flex flex-col space-y-1.5">
                <div className="flex items-center mb-1">
                  <div className="flex items-center">
                    <label className="block">No. of Semester:</label>
                    <div className="text-red-500 ml-2">
                      <RequiredTooltip content="Required" />
                    </div>
                  </div>
                  <div className="ml-2">
                    <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                  </div>
                </div>{" "}
                <Select
                  value={semester}
                  onValueChange={(value) => {
                    setSemester(value);
                    setErrors((prev) => ({ ...prev, semester: "" }));
                  }}
                  required
                >
                  <SelectTrigger id="semester">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value="4">4 semesters</SelectItem>
                    <SelectItem value="6">6 semesters</SelectItem>
                    <SelectItem value="8">8 semesters</SelectItem>
                  </SelectContent>
                </Select>
                {errors.semester && (
                  <span className="text-red-500">{errors.semester}</span>
                )}
              </div>
              <div className="flex flex-col space-y-1.5">
                <div className="flex items-center mb-1">
                  <div className="flex items-center">
                    <label className="block">Graduate:</label>
                    <div className="text-red-500 ml-2">
                      <RequiredTooltip content="Required" />
                    </div>
                  </div>
                  <div className="ml-2">
                    <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                  </div>
                </div>{" "}
                <Select
                  value={graduate}
                  onValueChange={(value) => {
                    setGraduate(value);
                    setErrors((prev) => ({ ...prev, graduate: "" }));
                  }}
                  required
                >
                  <SelectTrigger id="graduate">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent position="popper">
                    <SelectItem value="ug">UG</SelectItem>
                    <SelectItem value="pg">PG</SelectItem>
                    <SelectItem value="diploma">Diploma</SelectItem>
                  </SelectContent>
                </Select>
                {errors.graduate && (
                  <span className="text-red-500">{errors.graduate}</span>
                )}
              </div>
            </div>
            <br />
            <div className="flex justify-end mt-4">
              <SubmitButton loading={loading} handleSubmit={handleSubmit} />
            </div>
            {message && <div className="mt-4 text-center">{message}</div>}
          </form>
        </CardContent>
      </Card>
    </>
  );
}
