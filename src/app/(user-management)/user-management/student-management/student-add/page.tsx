"use client";
import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Download } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import BulkUploadsUser from "@/components/user-management/bulkUploaduser";
import IndividualAddForm from "@/components/user-management/individualAddForm";
import EmployeeAdd from "@/components/user-management/employee-management/employee-add/employee-add";
import StudentAdd from "@/components/user-management/student-management/student-add/student-add";
import { useTheme } from "next-themes";

export default function StudentManagement() {
  const { theme } = useTheme();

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
    inputBg: isDarkMode ? "#1F2937" : "#6482AD",
    tableCellBg: isDarkMode ? "#374151" : "#ffffff",
    tableRowHoverBg: isDarkMode ? "#4B5563" : "#F3F4F6",
    buttonBg: isDarkMode ? "#2563EB" : "#ff9c39",
    buttonText: isDarkMode ? "#ffffff" : "#000000",
  };

  return (
    <div
      className="relative flex flex-col overflow-y-auto"
      style={{ minHeight: "86vh", overflow: "hidden" }}
    >
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{
          // backgroundImage: "url('/control-background-1.jpeg')",
          // filter: "blur(8px)", // Apply blur here
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      ></div>
      <div className="flex-1 flex flex-col justify-center w-full p-6 z-10">
        <Tabs
          defaultValue="individual"
          className="shadow-xl mx-auto rounded-lg w-full md:w-5/5 p-6"
          style={{ boxShadow: "0px 4px 8px grey" }}
        >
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
              Student Add Form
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
          <TabsList
            className="grid grid-cols-2 w-full mb-4 max-[400px]:grid-cols-1"
            style={{ background: styles.inputBg }}
          >
            <TabsTrigger value="individual">Add Individual</TabsTrigger>
            <TabsTrigger value="password">Bulk Upload</TabsTrigger>
          </TabsList>
          <TabsContent value="individual">
            <Card>
              {/* <CardHeader>
                <CardTitle>Add Individual</CardTitle>
                <CardDescription>
                  Make changes to your individual here. Click save when you're
                  done.
                </CardDescription>
              </CardHeader> */}

              <div className="justify-center flex">
                <StudentAdd />
              </div>
            </Card>
          </TabsContent>
          <TabsContent value="password">
            <Card>
              <CardHeader className="grid grid-cols-2 items-center">
                <CardTitle>Bulk Upload</CardTitle>
                <div className="flex justify-end items-center">
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <a
                          href="/sample.csv"
                          download="sample.csv"
                          className="flex items-center space-x-2"
                        >
                          <Download />
                          <span>Download sample csv</span>
                        </a>
                      </TooltipTrigger>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </CardHeader>
              <CardDescription className="px-5 mb-4">
                Upload your Bulk CVV format file here. Click the button to
                download the sample CSV file.
              </CardDescription>
              <CardContent>
                <div className="justify-center flex">
                  <BulkUploadsUser />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
