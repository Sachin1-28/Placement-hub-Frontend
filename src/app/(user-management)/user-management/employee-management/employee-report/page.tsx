import EmployeeReport from "@/components/user-management/employee-management/employee-report";
import React from "react";

export default function EmployeeReportManagement() {
  return (
    <div>
      <div className="flex-grow flex justify-center mb-8">
        <h2
          className="scroll-m-20 text-2xl font-semibold tracking-tight text-center p-4 relative"
          style={{
            color: "#6482AD",
            borderBottom: "3px solid #405189", // Underline with a bold border
            letterSpacing: "0.1em", // Increased letter spacing for a modern look
            textTransform: "uppercase", // Make the text uppercase for emphasis
          }}
        >
          Employee Insights Report
          <div
            style={{
              position: "absolute",
              left: "50%",
              bottom: "-8px",
              width: "50px",
              height: "3px",
              backgroundColor: "#405189",
              transform: "translateX(-50%)",
            }}
          ></div>
        </h2>
      </div>
      <EmployeeReport />
    </div>
  );
}
