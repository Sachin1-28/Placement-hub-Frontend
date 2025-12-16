import UserTable from "@/components/user-management/user-table";
import React from "react";

export default function UserManagement() {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="overflow-hidden max-w-[320px] max-h-[505px] sm:max-w-full sm:max-h-full">
        <div className="overflow-auto max-w-[320px] max-h-[505px] sm:max-w-full sm:max-h-full">
          <UserTable />
        </div>
      </div>
    </div>
  );
}
