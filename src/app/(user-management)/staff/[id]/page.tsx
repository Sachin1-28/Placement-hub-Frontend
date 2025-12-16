"use client";
import StaffPage from "@/components/user-management/staff/staff-page";
import React from "react";

export default function StaffManagement() {
  return (
    <div className="flex justify-center items-center min-h-screen pt-5 pb-5">
      <div className="overflow-hidden max-w-[320px] max-h-[505px] sm:max-w-full sm:max-h-full">
        <div className="overflow-auto max-w-[320px] max-h-[505px] sm:max-w-full sm:max-h-full">
          <StaffPage />
        </div>
      </div>
    </div>
  );
}
