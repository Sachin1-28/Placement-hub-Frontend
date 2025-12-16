"use client";
import React, { useEffect, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import RoleStudentEditForm from "@/components/job-placement-system/user-access-control/roleStudentEditForm";
import RoleCoordinatorEditForm from "@/components/job-placement-system/user-access-control/roleDepartmentPlacementCoordinatorEditForm";
import { UserRound, UserRoundSearch, UsersRound } from "lucide-react";
import RolePlacementCoordinatorEditForm from "@/components/job-placement-system/user-access-control/rolePlacementCoordinatorEditForm";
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
    inputBg: isDarkMode ? "#1F2937" : "#6482ad",
    tableCellBg: isDarkMode ? "#374151" : "#ffffff",
    tableRowHoverBg: isDarkMode ? "#4B5563" : "#F3F4F6",
    buttonBg: isDarkMode ? "#2563EB" : "#ff9c39",
    buttonText: isDarkMode ? "#ffffff" : "#000000",
  };

  const truncateStyle = {
    display: "inline-block",
    maxWidth: "10ch",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  };

  const [isTabletSize, setIsTabletSize] = useState(false);

  // Effect to detect window resize and set state for screen width
  useEffect(() => {
    const handleResize = () => {
      const screenWidth = window.innerWidth;
      // Set isTabletSize to true if screen width is between 768 and 1024px
      if (screenWidth >= 426 && screenWidth <= 1024) {
        setIsTabletSize(true);
      } else {
        setIsTabletSize(false);
      }
    };

    // Add resize event listener
    window.addEventListener("resize", handleResize);
    // Run on initial load
    handleResize();

    // Clean up the event listener
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="relative flex flex-col overflow-y-auto p-4">
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{
          // backgroundImage: "url('/control-background-1.jpeg')",
          // filter: "blur(8px)", // Apply blur here
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      ></div>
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
          User Access Form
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
      {/* <div className="flex-1 flex flex-col justify-center p-6 z-10"> */}
      <div className="flex-1 flex flex-col p-6 justify-center p-6 z-10">
        <Tabs
          defaultValue="individual"
          className="shadow-xl mx-auto rounded-lg w-full p-6"
          style={{ boxShadow: "0px 4px 8px grey" }}
        >
          <TabsList
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
            style={{ background: styles.inputBg }}
          >
            <TabsTrigger value="individual">
              <UserRound size={18} /> &nbsp; Student
            </TabsTrigger>
            <TabsTrigger
              value="Department Placement Coordinator"
              className="w-full md:w-auto text-center flex items-center"
              style={{
                whiteSpace: "nowrap", // Prevent line breaks
                overflow: "hidden",
                textOverflow: "ellipsis",
                maxWidth: "100%", // Ensure it takes full width available
              }}
            >
              {/* Icon: Ensure consistent size across different screen sizes */}
              <UserRoundSearch
                size={20} // Adjust size as needed
                style={{
                  width: "24px", // Set explicit width
                  height: "18px", // Set explicit height
                  flexShrink: 0, // Prevent shrinking
                }}
              />
              <span
                style={{
                  display: "inline-block",
                  verticalAlign: "middle",
                  whiteSpace: isTabletSize ? "nowrap" : "normal", // Truncate text on tablet/desktop, wrap text on mobile
                  overflow: "hidden", // Ensure text is hidden when truncated
                  textOverflow: isTabletSize ? "ellipsis" : "clip", // Add ellipsis for truncated text on tablet/desktop
                  maxWidth: isTabletSize ? "calc(100% - 36px)" : "none", // Adjust width considering icon size and gap
                  wordBreak: isTabletSize ? "normal" : "break-word", // Prevent word breaks on larger screens
                }}
              >
                Department Placement Coordinator
              </span>
            </TabsTrigger>

            <TabsTrigger value="HOD">
              <UsersRound size={18} />
              &nbsp; HOD
            </TabsTrigger>
          </TabsList>
          <TabsContent value="individual">
            {/* <Card className="border-0">

                            <CardContent> */}
            <div className="justify-center flex">
              <RoleStudentEditForm />
            </div>
            {/* </CardContent>
                        </Card> */}
          </TabsContent>
          <TabsContent value="Department Placement Coordinator">
            {/* <Card>

                            <CardContent> */}
            <div className="justify-center flex">
              <RoleCoordinatorEditForm />
            </div>
            {/* </CardContent>
                        </Card> */}
          </TabsContent>
          <TabsContent value="HOD">
            {/* <Card>

                            <CardContent> */}
            <div className="justify-center flex">
              <RolePlacementCoordinatorEditForm />
            </div>
            {/* </CardContent>
                        </Card> */}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
