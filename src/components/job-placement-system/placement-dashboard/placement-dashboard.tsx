"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { toast } from "@/components/ui/use-toast";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetClose,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PaginationWithEllipsis } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchUsers } from "@/redux/slice/addUser/adduser";
import {
  fetchPlacementData,
  setPlacementData,
} from "@/redux/slice/placementRegistration/placementRegistration";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import {
  CheckCircle,
  CircleX,
  FileUp,
  Mails,
  Pen,
  SendHorizontal,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCookies } from "react-cookie";
import { useDispatch, useSelector } from "react-redux";

import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { useTheme } from "next-themes";
import { Badge } from "@/components/ui/badge";

const exportFilteredDetails = async (
  students: any[],
  batch: string,
  status: string,
  institutionName: string
) => {
  const currentDate = new Date().toISOString().split("T")[0].replace(/-/g, "");
  const sanitizedInstitutionName = institutionName.replace(/\s+/g, "_");
  await exportToExcel(
    students,
    batch,
    `${sanitizedInstitutionName}_${status}_Student_Details_${batch}_${currentDate}.xlsx`,
    institutionName
  );
};

const exportToExcel = async (
  students: any[],
  batch: string,
  fileName: string,
  institutionName: string
) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet("Student Details");

  // Add institution name and heading
  worksheet.mergeCells("A1:G1");
  worksheet.getCell("A1").value = `${institutionName}`;
  worksheet.getCell("A1").font = { bold: true, size: 14 };
  worksheet.getCell("A1").alignment = {
    horizontal: "center",
    vertical: "middle",
  };

  worksheet.mergeCells("A2:G2");
  worksheet.getCell("A2").value = `Student Report for Batch ${batch}`;
  worksheet.getCell("A2").font = {
    bold: true,
    size: 16,
    color: { argb: "FF000000" },
  };
  worksheet.getCell("A2").alignment = {
    horizontal: "center",
    vertical: "middle",
  };
  worksheet.getCell("A2").fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFF5DD7B" },
  };

  // Add table header with filters and correct column order
  const headerRow = worksheet.addRow([
    "S.No",
    "Roll No",
    "Name",
    "Email",
    "Degree",
    "Department",
    "Year",
  ]);

  headerRow.eachCell((cell, colNumber) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.alignment = { horizontal: "center", vertical: "middle" };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF99B27F" },
    };
    cell.border = {
      top: { style: "thin", color: { argb: "FF000000" } },
      left: { style: "thin", color: { argb: "FF000000" } },
      bottom: { style: "thin", color: { argb: "FF000000" } },
      right: { style: "thin", color: { argb: "FF000000" } },
    };
  });

  // Add auto-filter directly on the header row
  worksheet.autoFilter = {
    from: "A3",
    to: "G3",
  };

  // Add data rows with spacing for Degree and Department
  students.forEach((student, index) => {
    const row = worksheet.addRow([
      index + 1,
      student.rollno,
      student.firstName,
      student.email,
      ` ${student.degree} `, // Adding spaces around Degree
      ` ${student.department} `, // Adding spaces around Department
      student.year,
    ]);

    row.eachCell((cell, colNumber) => {
      cell.alignment = { horizontal: "center", vertical: "middle" };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FFEEEDBE" },
      };
      cell.border = {
        top: { style: "thin", color: { argb: "FF000000" } },
        left: { style: "thin", color: { argb: "FF000000" } },
        bottom: { style: "thin", color: { argb: "FF000000" } },
        right: { style: "thin", color: { argb: "FF000000" } },
      };
    });
  });

  // Set a fixed width for each column, with extra width for Degree and Department
  worksheet.columns = [
    { key: "sno", width: 10 },
    { key: "rollNo", width: 15 },
    { key: "firstName", width: 20 },
    { key: "email", width: 30 },
    { key: "degree", width: 38 },
    { key: "department", width: 33 },
    { key: "batch", width: 10 },
  ];

  // Export the Excel file
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  saveAs(blob, fileName);
};

// Function to export all students for the same year, degree, department
const exportAllStudents = (
  allStudents: any[],
  batch: string,
  status: string
) => {
  const currentDate = new Date().toISOString().split("T")[0].replace(/-/g, "");
  exportToExcel(
    allStudents,
    batch,
    `All_Student_Details_${status}_${batch}_${currentDate}.xlsx`
  );
};

export function PlacementDetailsBatch() {
  const router = useRouter();
  const { theme } = useTheme();
  const dispatch = useDispatch();
  const [cookies] = useCookies(["token"]);
  const user = useSelector((state) => state.userSignIn.user);
  const users = useSelector((state) => state.userAccess.users);
  const placementData = useSelector((state) => state.placement.data);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogData, setDialogData] = useState(null);

  const [viewDetails, setViewDetails] = useState<{
    type:
      | "registered"
      | "notRegistered"
      | "verified"
      | "notverified"
      | "confirm"
      | "notconfirm"
      | null;
    batch: string;
  } | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<{
    year: number;
    degree: string;
    department: string;
    section: string;
  } | null>(null);

  const loggedInUser = useSelector((state) => state.userSignIn.user);
  console.log("users");

  useEffect(() => {
    if (user) {
      dispatch(fetchPlacementData())
        .then((response: any) => {
          const allPlacementData = response.payload;
          const userInstitutionId = user.user.institution._id;
          const userSectionId = user.user.section;

          const userDepartment = user.user.department;
          const userRole = user.user.role.role; // Assuming this is how the role is stored
          console.log("register", allPlacementData);

          let filteredPlacementData;
          if (userRole === "department_placement_coordinator") {
            filteredPlacementData = allPlacementData.filter(
              (student: any) =>
                student.institution === userInstitutionId &&
                student.section === userSectionId &&
                student.department === userDepartment
            );
          } else {
            // For placement directors, admins, and super admins
            filteredPlacementData = allPlacementData.filter(
              (student: any) => student.institution === userInstitutionId
            );
          }

          dispatch(setPlacementData(filteredPlacementData));
        })
        .catch((error: any) => {
          console.error("Error fetching data:", error);
        });
    }
  }, [user, dispatch]);

  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token: cookies.token }));
    }
  }, [cookies.token, dispatch]);

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  useEffect(() => {
    if (users && placementData) {
      const matchedData = placementData.filter((placement) => {
        return users.some(
          (user) =>
            user?.role?.role === "student" &&
            user.institution?._id === placement.institution &&
            user.degree === placement.degree &&
            user.department === placement.department &&
            user.section === placement.section &&
            user.year === placement.year &&
            user.email === placement.email
        );
      });

      const matchedUsers = users.filter((user) =>
        placementData.some(
          (placement) =>
            user?.role?.role === "student" &&
            user.institution?._id === placement.institution &&
            user.degree === placement.degree &&
            user.department === placement.department &&
            user.section === placement.section &&
            user.year === placement.year &&
            user.email === placement.email
        )
      );
    }
  }, [users, placementData]);

  const currentUsers = users.filter(
    (user) =>
      user?.role?.role === "student" &&
      user.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) &&
      user.institution?._id === loggedInUser?.user?.institution?._id &&
      (loggedInUser?.user?.role?.role !== "department_placement_coordinator" ||
        user.department === loggedInUser?.user?.department)
  );

  console.log("currentUsers", currentUsers);

  currentUsers.forEach((user) => {
    console.log("Role ID:", user.role._id);
  });

  const filteredPlacementData = placementData.filter((info) => {
    const fullName = info.fullName || `${info.firstName} ${info.lastName}`;
    return fullName.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleEdit = (roleId: string) => {
    if (roleId) {
      router.push(`/role-management/user-access-control`);
    } else {
      console.error("Role ID is undefined");
    }
  };

  // const groupedUsers = currentUsers.reduce((acc, user) => {
  //   if (user.department !== loggedInUser?.user?.department) return acc; // Add this check

  const groupedUsers = currentUsers.reduce((acc, user) => {
    if (
      loggedInUser?.user?.role?.role === "department_placement_coordinator" &&
      user.department !== loggedInUser?.user?.department
    )
      return acc;
    const section =
      user.section && user.section !== "" ? user.section : "No Section";
    const key = `${user.year}-${user.degree}-${user.department}-${section}`;

    if (!acc[key]) {
      acc[key] = {
        year: user.year,
        degree: user.degree,
        department: user.department,
        section: section,
        count: 0,
        registered: 0,
        notregistered: 0,
        verified: 0,
        notverified: 0,
        confirm: 0,
        notconfirm: 0,
        registeredDetails: [] as any[],
        notregisteredDetails: [] as any[],
        confirmDetails: [] as any[],
        notconfirmDetails: [] as any[],
        verifiedDetails: [] as any[],
        notverifiedDetails: [] as any[],
        roleId: user.role._id, // Add role ID here
      };
    }

    acc[key].count += 1;

    const placementMatch = placementData.find(
      (placement) =>
        placement.firstName === user.firstName &&
        placement.email === user.email &&
        placement.institution === user.institution._id &&
        placement.department === user.department &&
        placement.section === user.section &&
        placement.degree === user.degree &&
        placement.year === user.year
    );

    if (placementMatch) {
      if (placementMatch.verification === "verify") {
        acc[key].verified += 1;
        acc[key].verifiedDetails.push(user);
        acc[key].notconfirm += 1;
        acc[key].notconfirmDetails.push(user);
      } else if (placementMatch.verification === "confirm") {
        acc[key].confirm += 1;
        acc[key].confirmDetails.push(user);
        acc[key].verified += 1;
        acc[key].verifiedDetails.push(user);
      } else {
        // Handle "pending" and any other status
        acc[key].notconfirm += 1;
        acc[key].notconfirmDetails.push(user);
        acc[key].notverified += 1;
        acc[key].notverifiedDetails.push(user);
      }

      acc[key].registered += 1;
      acc[key].registeredDetails.push(user);
    } else {
      acc[key].notregistered += 1;
      acc[key].notregisteredDetails.push(user);
    }

    return acc;
  }, {});

  const handleExportFilteredDetails = () => {
    if (viewDetails && user) {
      const [year, degree, department] = viewDetails.batch.split("-");
      const batchData = groupedUsersArray.find(
        (group) =>
          `${group.year}-${group.degree}-${group.department}` ===
          viewDetails.batch
      );

      if (batchData) {
        const students = displayDetails(viewDetails.type).filter(
          (student) =>
            selectedUsers.length === 0 || selectedUsers.includes(student.email)
        );

        // Map viewDetails.type to a status string
        const statusMap: { [key: string]: string } = {
          notRegistered: "Not Registered",
          registered: "Registered",
          notverified: "Not Verified",
          verified: "Verified",
          notconfirm: "Not Confirmed",
          confirm: "Confirmed",
        };

        const status = statusMap[viewDetails.type] || "Unknown Status";
        const institutionName = user.user.institution.inst_name;

        exportFilteredDetails(
          students,
          viewDetails.batch,
          status,
          institutionName
        );
      }
    }
  };

  const handleExportAllStudents = () => {
    if (selectedBatch) {
      const allStudents = users.filter(
        (user) =>
          user.role.role === "student" &&
          user.year === selectedBatch.year &&
          user.degree === selectedBatch.degree &&
          user.department === selectedBatch.department &&
          (selectedUsers.length === 0 || selectedUsers.includes(user.email))
      );
      exportAllStudents(
        allStudents,
        `${selectedBatch.year}-${selectedBatch.degree}-${selectedBatch.department}`
      );
    }
  };

  const groupedUsersArray = Object.values(groupedUsers);
  groupedUsersArray.sort((a, b) => {
    const yearComparison = a.year - b.year;
    if (yearComparison !== 0) return yearComparison;
    const degreeComparison = a.degree.localeCompare(b.degree);
    if (degreeComparison !== 0) return degreeComparison;
    return a.department.localeCompare(b.department);
  });
  const aggregatedData = groupedUsersArray.reduce((acc, userGroup) => {
    const key = `${userGroup.year}-${userGroup.degree}-${userGroup.department}`;
    if (!acc[key]) {
      acc[key] = {
        ...userGroup,
        sections: {},
        count: 0,
      };
    }
    acc[key].count += userGroup.count;

    if (!acc[key].sections[userGroup.section]) {
      acc[key].sections[userGroup.section] = {
        count: 0,
        registered: 0,
        notRegistered: 0,
        verified: 0,
        notVerified: 0,
        confirmed: 0,
        notConfirmed: 0,
      };
    }
    acc[key].sections[userGroup.section].count += userGroup.count;
    acc[key].sections[userGroup.section].registered += userGroup.registered;
    acc[key].sections[userGroup.section].notRegistered +=
      userGroup.notregistered;
    acc[key].sections[userGroup.section].verified += userGroup.verified;
    acc[key].sections[userGroup.section].notVerified += userGroup.notverified;
    acc[key].sections[userGroup.section].confirmed += userGroup.confirm;
    acc[key].sections[userGroup.section].notConfirmed += userGroup.notconfirm;

    return acc;
  }, {});
  const handleViewDetails = (
    type:
      | "registered"
      | "notRegistered"
      | "verified"
      | "notverified"
      | "confirm"
      | "notconfirm",
    batch: string,
    count: number
  ) => {
    if (count === 0) return; // Do not proceed if count is zero

    setViewDetails({ type, batch });
    const [year, degree, department, section] = batch.split("-");

    // Ensure correct conditions based on user role
    if (
      loggedInUser?.user?.role?.role === "department_placement_coordinator" &&
      department !== loggedInUser?.user?.department
    ) {
      return;
    }

    // Set selected batch data
    setSelectedBatch({
      year: parseInt(year),
      degree,
      department,
      section: section === "No Section" ? "" : section,
    });
  };

  const handleCloseDetails = () => {
    setViewDetails(null);
    setSelectedBatch(null);
    setSelectedUsers([]);
    setIsSelectAll(false);
  };

  const displayDetails = (
    type:
      | "registered"
      | "notRegistered"
      | "confirm"
      | "notconfirm"
      | "verified"
      | "notverified"
  ) => {
    const batchData = groupedUsersArray.find(
      (group) =>
        `${group.year}-${group.degree}-${group.department}` ===
        viewDetails?.batch
    );
    if (!batchData) return [];

    switch (type) {
      case "registered":
        return batchData.registeredDetails;
      case "notRegistered":
        return batchData.notregisteredDetails;
      case "confirm":
        return batchData.confirmDetails;
      case "notconfirm":
        return batchData.notconfirmDetails;
      case "verified":
        return batchData.verifiedDetails;
      case "notverified":
        return batchData.notverifiedDetails;
      default:
        return [];
    }
  };

  const [batchFilter, setBatchFilter] = useState("");
  const [degreeFilter, setDegreeFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("");
  const [confirmationFilter, setConfirmationFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");
  const FilterSelect = ({
    options,
    value,
    onChange,
    placeholder,
    allOptionText,
    label,
  }) => (
    <div className="flex flex-col space-y-1">
      <label
        className="text-sm font-medium text-gray-700"
        style={{ color: styles.textColor }}
      >
        {label}:
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className="w-full">
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{allOptionText}</SelectItem>
          {options.map((option, index) => (
            <SelectItem key={index} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
  const uniqueBatches = [...new Set(groupedUsersArray.map((u) => u.year))];
  const uniqueDegrees = [...new Set(groupedUsersArray.map((u) => u.degree))];
  const uniqueSections = [
    ...new Set(users.map((u) => u.section || "No Section")),
  ].filter(
    (section) => section !== null && section !== undefined && section !== ""
  );
  if (!uniqueSections.includes("No Section")) {
    uniqueSections.push("No Section");
  }
  const uniqueDepartments = [
    ...new Set(groupedUsersArray.map((u) => u.department)),
  ].filter(
    (dept) =>
      loggedInUser?.user?.role?.role !== "department_placement_coordinator" ||
      dept === loggedInUser?.user?.department
  );

  const filteredGroupedUsersArray = groupedUsersArray.filter(
    (userGroup) =>
      (batchFilter === "all" ||
        !batchFilter ||
        userGroup.year.toString() === batchFilter) &&
      (degreeFilter === "all" ||
        !degreeFilter ||
        userGroup.degree === degreeFilter) &&
      (departmentFilter === "all" ||
        !departmentFilter ||
        userGroup.department === departmentFilter) &&
      (statusFilter === "all" ||
        !statusFilter ||
        (statusFilter === "Registered" && userGroup.registered > 0) ||
        (statusFilter === "Not Registered" && userGroup.notregistered > 0)) &&
      (verificationFilter === "all" ||
        !verificationFilter ||
        (verificationFilter === "Verified" && userGroup.verified > 0) ||
        (verificationFilter === "Not Verified" && userGroup.notverified > 0)) &&
      (confirmationFilter === "all" ||
        !confirmationFilter ||
        (confirmationFilter === "Confirmed" && userGroup.confirm > 0) ||
        (confirmationFilter === "Not Confirmed" && userGroup.notconfirm > 0)) &&
      (sectionFilter === "all" ||
        !sectionFilter ||
        (sectionFilter === "No Section" &&
          (!userGroup.section ||
            userGroup.section === "" ||
            userGroup.section === null)) ||
        userGroup.section === sectionFilter)
  );

  const isAnyFilterActive = () => {
    return (
      (batchFilter && batchFilter !== "all") ||
      (degreeFilter && degreeFilter !== "all") ||
      (departmentFilter && departmentFilter !== "all") ||
      (statusFilter && statusFilter !== "all") ||
      (verificationFilter && verificationFilter !== "all") ||
      (confirmationFilter && confirmationFilter !== "all") ||
      (sectionFilter && sectionFilter !== "all")
    );
  };

  const [currentPage, setCurrentPage] = useState(1);
  // const itemsPerPage = 5;
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Calculate the current items to display
  const filteredItems = isAnyFilterActive()
    ? filteredGroupedUsersArray
    : groupedUsersArray;
  // const indexOfLastItem = currentPage * itemsPerPage;
  // const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  // const currentItems = filteredItems.slice(indexOfFirstItem, indexOfLastItem);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredGroupedUsersArray.slice(
    indexOfFirstItem,
    indexOfLastItem
  );
  const totalPages = Math.ceil(filteredGroupedUsersArray.length / itemsPerPage);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [
    batchFilter,
    degreeFilter,
    departmentFilter,
    statusFilter,
    verificationFilter,
    confirmationFilter,
    sectionFilter,
  ]);

  const [expandedRow, setExpandedRow] = useState(null);
  const [studentData, setStudentData] = useState({});
  const [selectedRow, setSelectedRow] = useState(null);
  const groupedByDepartment = groupedUsersArray.reduce((acc, userGroup) => {
    const key = `${userGroup.year}-${userGroup.degree}-${userGroup.department}`;
    if (!acc[key]) {
      acc[key] = {
        ...userGroup,
        count: 0, // Initialize count
      };
    }
    acc[key].count += userGroup.count; // Add the count of users
    return acc;
  }, {});

  const toggleRowExpansion = (rowId, userGroup) => {
    const allStudents = users.filter(
      (user) =>
        user.role.role === "student" &&
        user.year === userGroup.year &&
        user.degree === userGroup.degree &&
        user.department === userGroup.department &&
        (loggedInUser?.user?.role?.role !==
          "department_placement_coordinator" ||
          user.department === loggedInUser?.user?.department)
    );

    setDialogData({
      department: userGroup.department,
      students: allStudents,
    });

    setDialogOpen(true);
  };

  const toggleSectionRowExpansion = (rowId, userGroup, section) => {
    // Filter students based on the year, degree, department, and section
    const allStudents = users.filter(
      (user) =>
        user.role.role === "student" &&
        user.year === userGroup.year &&
        user.degree === userGroup.degree &&
        user.department === userGroup.department &&
        (section === "No Section"
          ? !user.section || user.section === "" || user.section === null
          : user.section === section) &&
        (loggedInUser?.user?.role?.role !==
          "department_placement_coordinator" ||
          user.department === loggedInUser?.user?.department)
    );

    // Set dialog data to show the students of the selected section
    setDialogData({
      department: userGroup.department,
      section: section, // Set the selected section here
      students: allStudents,
    });

    // Open the dialog/modal to display the section data
    setDialogOpen(true);
  };

  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isSelectAll, setIsSelectAll] = useState(false);
  const handleUserSelection = (userId, email) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );

    setEmailData((prev) => ({
      ...prev,
      to: prev.to.includes(email)
        ? prev.to.filter((e) => e !== email)
        : [...prev.to, email],
      toIds: prev.toIds.includes(userId)
        ? prev.toIds.filter((id) => id !== userId)
        : [...prev.toIds, userId],
    }));

    setIsSelectAll(false); // Deselect 'Select All' if a single user is selected/deselected manually
  };

  const handleSelectAll = (event) => {
    const allUserIds = displayDetails(viewDetails.type).map(
      (student) => student._id
    );
    const allEmails = displayDetails(viewDetails.type).map(
      (student) => student.email
    );

    if (event.target.checked) {
      // Select all users
      setSelectedUsers(allUserIds);
      setEmailData((prev) => ({ ...prev, to: allEmails, toIds: allUserIds }));
      setIsSelectAll(true);
    } else {
      // Deselect all users
      setSelectedUsers([]);
      setEmailData((prev) => ({ ...prev, to: [], toIds: [] }));
      setIsSelectAll(false);
    }
  };

  const handleSendNotification = async () => {
    if (emailData.toIds.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one recipient.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(
        "http://localhost:5335/sendmail/notregister",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: emailData.from,
            id: emailData.toIds, // Sending IDs instead of email addresses
            subject: emailData.subject,
            description: emailData.description,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        console.log(data.message);
        toast({
          title: "Success",
          description: "Notification send successfully!",
          variant: "success",
          style: {
            backgroundColor: "#399918",
            color: "#ffffff",
          },
        });
        // Optionally, clear selections after successful send
        setSelectedUsers([]);
        setIsSelectAll(false);
        setIsSheetOpen(false);
        setEmailData({
          from: loggedInUser?.user?.email || "",
          to: [],
          toIds: [],
          subject: "",
          description: "",
        });
      } else {
        console.log(data.message);

        toast({
          title: "Error",
          description:
            data.message || "Failed to send notification. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error sending notifications:", error);

      toast({
        title: "Error",
        description:
          "An error occurred while sending notifications. Please try again.",
        variant: "destructive",
      });

      console.log(
        "An error occurred while sending notifications. Please try again."
      );
    }
  };
  const [isSheetOpen, setIsSheetOpen] = useState(false); // State to control the Sheet visibility
  const [emailData, setEmailData] = useState({
    from: loggedInUser?.user?.email || "", // Set the logged-in user's email
    to: [],
    toIds: [],
    subject: "",
    description: "",
  });
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEmailData({ ...emailData, [name]: value });
  };

  const handleSendEmail = () => {
    // Logic to send email
    // console.log("Email Data: ", emailData);
    // Close the Sheet after sending the email
    setIsSheetOpen(true);
  };

  const isDarkMode = theme === "dark";

  const styles = {
    headerColor: isDarkMode ? "#ffffff" : "#6482AD",
    headerUnderline: isDarkMode ? "#333" : "#405189",
    tableHeaderBg: isDarkMode ? "#1F2937" : "#e6ecff",
    cardBg: isDarkMode ? "#374151" : "#ffffff",
    cardShadow: isDarkMode
      ? "0px 4px 8px rgba(255, 255, 255, 0.1)"
      : "0px 4px 8px rgba(0, 0, 0, 0.1)",
    textColor: isDarkMode ? "#E5E7EB" : "#000000",
    inputBorderColor: isDarkMode ? "#6B7280" : "#D2E0FB",
    tableBorderColor: isDarkMode ? "#6B7280" : "#000000",
    inputBg: isDarkMode ? "#1F2937" : "#ffffff",
    tableCellBg: isDarkMode ? "#374151" : "#ffffff",
    tableRowHoverBg: isDarkMode ? "#4B5563" : "#F3F4F6",
    exportButtonBg: isDarkMode ? "#2563EB" : "#3b82f6",
    mailButtonBg: isDarkMode ? "#a855f7" : "#a855f7",
    buttonText: isDarkMode ? "#ffffff" : "#000000",
  };

  const totalItems = filteredGroupedUsersArray.length;

  const generatePageSizeOptions = (totalItems) => {
    const options = [5, 10, 20, 50, 100];
    const filteredOptions = options.filter((option) => option < totalItems);
    return [...new Set([...filteredOptions, totalItems])];
  };

  const pageSizeOptions = generatePageSizeOptions(totalItems);

  const handleItemsPerPageChange = (value: string) => {
    const newItemsPerPage =
      value === totalItems.toString() ? totalItems : Number(value);
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  return (
    <TooltipProvider>
      <div
        className="relative flex flex-col"
        style={{ minHeight: "86vh", overflow: "hidden" }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center z-0"
          style={{
            // backgroundImage: "url('/control-background-1.jpeg')",
            // filter: "blur(8px)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        ></div>
        <div className="flex-1 flex flex-col justify-center p-2 sm:p-4 lg:p-6 z-10">
          <div className="flex flex-col mb-4 sm:mb-6">
            <div className="flex flex-col sm:flex-row justify-between items-center w-full mb-4">
              <div className="flex-grow flex justify-center">
                <h2
                  className="scroll-m-20 text-2xl font-semibold tracking-tight text-center p-4 relative"
                  style={{
                    color: styles.headerColor,
                    borderBottom: `3px solid ${styles.headerUnderline}`,
                    letterSpacing: "0.1em", // Increased letter spacing for a modern look
                    textTransform: "uppercase", // Make the text uppercase for emphasis
                  }}
                >
                  Placement Dashboard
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
            </div>
            <div className="w-full border-b border-gray-600 mt-2"></div>
          </div>

          {/* <div> */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 mb-4">
            <FilterSelect
              options={uniqueBatches}
              value={batchFilter}
              onChange={setBatchFilter}
              placeholder="Filter by Batch"
              allOptionText="All Batches"
              label="Batch"
            />
            <FilterSelect
              options={uniqueDegrees}
              value={degreeFilter}
              onChange={setDegreeFilter}
              placeholder="Filter by Degree"
              allOptionText="All Degrees"
              label="Degree"
            />
            <FilterSelect
              options={uniqueDepartments}
              value={departmentFilter}
              onChange={setDepartmentFilter}
              placeholder="Filter by Department"
              allOptionText="All Departments"
              label="Department"
            />
            <FilterSelect
              options={["Registered", "Not Registered"]}
              value={statusFilter}
              onChange={setStatusFilter}
              placeholder="Filter by Status"
              allOptionText="All Statuses"
              label="Registration Status"
            />
            <FilterSelect
              options={["Verified", "Not Verified"]}
              value={verificationFilter}
              onChange={setVerificationFilter}
              placeholder="Filter by Verification"
              allOptionText="All Verifications"
              label="Verification Status"
            />
            <FilterSelect
              options={["Confirmed", "Not Confirmed"]}
              value={confirmationFilter}
              onChange={setConfirmationFilter}
              placeholder="Filter by Confirmation"
              allOptionText="All Confirmations"
              label="Confirmation Status"
            />
            <FilterSelect
              options={uniqueSections}
              value={sectionFilter}
              onChange={setSectionFilter}
              placeholder="Filter by Section"
              allOptionText="All Sections"
              label="Section"
            />
          </div>
          {/* </div> */}

          <Card
            className="shadow-xl mx-auto bg-white rounded-lg overflow-x-auto "
            style={{
              width: "100%",
              // maxHeight: "100vh",
              boxShadow: styles.cardShadow,
              backgroundColor: styles.cardBg,
              color: styles.textColor,
            }}
          >
            {/* OG Table UI */}
            <Table className="table table-striped table-bordered">
              <TableHeader>
                <TableRow>
                  <TableHead
                    rowSpan={2}
                    className="px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    Batch
                  </TableHead>
                  <TableHead
                    rowSpan={2}
                    className="px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    Degree
                  </TableHead>
                  <TableHead
                    rowSpan={2}
                    className="px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    Department (Count)
                  </TableHead>

                  <TableHead
                    rowSpan={2}
                    className="px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    Section (Count)
                  </TableHead>

                  <TableHead
                    colSpan={2}
                    className="text-center px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    Registration
                  </TableHead>
                  <TableHead
                    colSpan={2}
                    className="text-center px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    DPC.Verification
                  </TableHead>
                  <TableHead
                    colSpan={2}
                    className="text-center px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    PC.Confirmation
                  </TableHead>
                </TableRow>
                <TableRow>
                  <TableHead
                    className="px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    Registered
                  </TableHead>
                  <TableHead
                    className="px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    Not Registered
                  </TableHead>
                  <TableHead
                    className="px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    Verified
                  </TableHead>
                  <TableHead
                    className="px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    Not Verified
                  </TableHead>
                  <TableHead
                    className="px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    Confirmed
                  </TableHead>
                  <TableHead
                    className="px-4 py-2 border text-black text-center"
                    style={{
                      background: styles.tableHeaderBg,
                      borderColor: styles.cardBg,
                    }}
                  >
                    Not Confirmed
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody
                className="overflow-y-auto"
                style={{ maxHeight: "40vh" }}
              >
                {currentItems.map((userGroup, index) => {
                  const rowId = `${userGroup.year}-${userGroup.degree}-${userGroup.department}`;
                  const isExpanded = expandedRow === rowId;
                  const students = studentData[rowId] || [];
                  const rowBackgroundColor =
                    rowId === selectedRow ? "#BEC6A0" : "white";
                  const sections = aggregatedData[rowId].sections;

                  // Get the number of sections to calculate rowSpan
                  const sectionKeys = Object.keys(sections);
                  const rowSpanCount = sectionKeys.length;

                  return (
                    <React.Fragment key={index}>
                      {sectionKeys.map((section, sectionIdx) => (
                        <TableRow
                          key={`${rowId}-${sectionIdx}`}
                          className="hover:bg-gray-50 transition duration-200 ease-in-out"
                          style={{
                            backgroundColor:
                              index % 2 === 0 ? "#FFFFFF" : "#f0f5f5", // Alternate row colors for distinction
                            padding: "16px", // Adds padding to the row
                            marginBottom: "10px", // Adds spacing between batches
                          }}
                        >
                          {sectionIdx === 0 && (
                            <>
                              <TableCell
                                rowSpan={rowSpanCount}
                                className="px-4 py-2 border text-center"
                              >
                                {userGroup.year}
                              </TableCell>
                              <TableCell
                                rowSpan={rowSpanCount}
                                className="px-4 py-2 border text-center"
                              >
                                {userGroup.degree}
                              </TableCell>
                              <TableCell
                                rowSpan={rowSpanCount}
                                className="px-4 py-2 border text-center cursor-pointer"
                              >
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <div
                                      onClick={() =>
                                        toggleRowExpansion(rowId, userGroup)
                                      }
                                    >
                                      {userGroup.department} (
                                      {aggregatedData[rowId]?.count || 0})
                                    </div>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>
                                      Click to view all students in this
                                      department
                                    </p>
                                  </TooltipContent>
                                </Tooltip>
                              </TableCell>
                            </>
                          )}

                          <TableCell className="px-4 py-2 border text-center cursor-pointer">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div
                                  onClick={() =>
                                    toggleSectionRowExpansion(
                                      rowId,
                                      userGroup,
                                      section
                                    )
                                  }
                                >
                                  {section === "No Section" ? "-" : section} (
                                  {sections[section].count})
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>
                                  Click to view all students in this section
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </TableCell>

                          <TableCell
                            className={`px-4 py-2 border text-center cursor-pointer ${
                              sections[section].registered === 0
                                ? "text-gray-500 cursor-not-allowed"
                                : ""
                            }`}
                          >
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Badge
                                  variant="outline"
                                  className="text-green-600 bg-green-100 border-green-300 rounded-full px-3 py-1 shadow"
                                >
                                  <div
                                    onClick={() => {
                                      if (sections[section].registered > 0) {
                                        handleViewDetails(
                                          "registered",
                                          `${userGroup.year}-${userGroup.degree}-${userGroup.department}`,
                                          sections[section].registered
                                        );
                                      }
                                    }}
                                  >
                                    {sections[section].registered}
                                  </div>
                                </Badge>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Click to view registered students</p>
                              </TooltipContent>
                            </Tooltip>
                          </TableCell>

                          <TableCell className="px-4 py-2 border text-center cursor-pointer">
                            <Badge
                              variant="outline"
                              className="text-red-600 bg-red-100 border-red-300 rounded-full px-3 py-1 shadow"
                            >
                              {userGroup.notregistered}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-4 py-2 border text-center cursor-pointer">
                            <Badge
                              variant="outline"
                              className="text-purple-600 bg-purple-100 border-purple-300 rounded-full px-3 py-1 shadow"
                            >
                              {userGroup.verified}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-4 py-2 border text-center cursor-pointer">
                            <Badge
                              variant="outline"
                              className="text-red-600 bg-red-100 border-red-300 rounded-full px-3 py-1 shadow"
                            >
                              {userGroup.notverified}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-4 py-2 border text-center cursor-pointer">
                            <Badge
                              variant="outline"
                              className="text-orange-600 bg-orange-100 border-orange-300 rounded-full px-3 py-1 shadow"
                            >
                              {userGroup.confirm}
                            </Badge>
                          </TableCell>
                          <TableCell className="px-4 py-2 border text-center cursor-pointer">
                            <Badge
                              variant="outline"
                              className="text-red-600 bg-red-100 border-red-300 rounded-full px-3 py-1 shadow"
                            >
                              {userGroup.notconfirm}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                      {isExpanded && (
                        <React.Fragment>
                          <TableRow>
                            <TableCell colSpan={8} className="p-4 border">
                              <h3
                                className="text-xl font-semibold mb-2 text-center"
                                style={{ fontFamily: "Sans-serif" }}
                              >
                                Details of {userGroup.department}
                              </h3>
                              <div
                                className="overflow-y-auto"
                                style={{ maxHeight: "300px" }}
                              >
                                <table className="table-auto w-full border-collapse">
                                  <thead className="sticky top-0 bg-[#D4BDAC] z-10">
                                    <tr>
                                      <th className="px-4 py-2 border">
                                        Email
                                      </th>
                                      <th className="px-4 py-2 border">
                                        First Name
                                      </th>
                                      <th className="px-4 py-2 border">
                                        Department
                                      </th>
                                      <th className="px-4 py-2 border">
                                        Degree
                                      </th>
                                      <th className="px-4 py-2 border">
                                        Roll No
                                      </th>
                                      <th className="px-4 py-2 border">Year</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {students.map((student, idx) => (
                                      <tr key={idx}>
                                        <td className="px-4 py-2 border">
                                          {student.email}
                                        </td>
                                        <td className="px-4 py-2 border">
                                          {student.firstName}
                                        </td>
                                        <td className="px-4 py-2 border">
                                          {student.department}
                                        </td>
                                        <td className="px-4 py-2 border">
                                          {student.degree}
                                        </td>
                                        <td className="px-4 py-2 border">
                                          {student.rollno}
                                        </td>
                                        <td className="px-4 py-2 border">
                                          {student.year}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </TableCell>
                          </TableRow>
                          <TableRow>
                            <TableCell colSpan={8} className="p-4 border">
                              <h4
                                className="text-lg font-medium mt-4 text-center"
                                style={{ fontFamily: "Monospace" }}
                              >
                                List of students in {userGroup.department}{" "}
                                department
                              </h4>
                            </TableCell>
                          </TableRow>
                        </React.Fragment>
                      )}
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>

            {/* card UI - LANDSCAPE */}
            {/* <div className="p-8 bg-gradient-to-r from-grey-150 to-indigo-50 min-h-screen">
              {currentItems.map((userGroup, index) => {
                const rowId = `${userGroup.year}-${userGroup.degree}-${userGroup.department}`;
                const sectionKeys = Object.keys(aggregatedData[rowId].sections);

                return (
                  <div
                    key={index}
                    className="shadow-xl rounded-lg mb-10 p-6 transition duration-300 hover:shadow-2xl"
                    style={{
                      background:
                        index % 2 === 0
                          ? "linear-gradient(135deg, #f0f9ff, #cce7ff)"
                          : "linear-gradient(135deg, #fff1f3, #ffe4e6)",
                    }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-lg font-bold text-gray-800">
                        Batch: {userGroup.year} | Degree: {userGroup.degree}
                      </div>
                      <div className="text-gray-600 font-medium">
                        Department: {userGroup.department} (
                        {aggregatedData[rowId]?.count || 0} students)
                      </div>
                    </div>

                    <table
                      className="w-full border-separate bg-white"
                      style={{ borderSpacing: "0", borderCollapse: "collapse" }}
                    >
                      <thead>
                        <tr className="text-sm text-left">
                          <th className="px-4 py-2 border border-gray-300 bg-gray-100 text-blue-800 rounded-tl-lg">
                            Section
                          </th>
                          <th className="px-4 py-2 border border-gray-300 bg-gray-100 text-blue-800">
                            Registered
                          </th>
                          <th className="px-4 py-2 border border-gray-300 bg-gray-100 text-blue-800">
                            Not Registered
                          </th>
                          <th className="px-4 py-2 border border-gray-300 bg-gray-100 text-blue-800">
                            Verified
                          </th>
                          <th className="px-4 py-2 border border-gray-300 bg-gray-100 text-blue-800">
                            Not Verified
                          </th>
                          <th className="px-4 py-2 border border-gray-300 bg-gray-100 text-blue-800">
                            Confirmed
                          </th>
                          <th className="px-4 py-2 border border-gray-300 bg-gray-100 text-blue-800 rounded-tr-lg">
                            Not Confirmed
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {sectionKeys.map((section, sectionIdx) => (
                          <tr
                            key={sectionIdx}
                            className="hover:bg-gray-100 transition duration-150"
                          >
                            <td className="px-4 py-3 border border-gray-300 bg-white">
                              {section}
                            </td>
                            <td className="px-4 py-3 border border-gray-300 text-center bg-white">
                              <span className="text-green-600 bg-green-50 rounded-full px-2 py-1">
                                {
                                  aggregatedData[rowId].sections[section]
                                    .registered
                                }
                              </span>
                            </td>
                            <td className="px-4 py-3 border border-gray-300 text-center bg-white">
                              <span className="text-red-600 bg-red-50 rounded-full px-2 py-1">
                                {userGroup.notregistered}
                              </span>
                            </td>
                            <td className="px-4 py-3 border border-gray-300 text-center bg-white">
                              <span className="text-purple-600 bg-purple-50 rounded-full px-2 py-1">
                                {
                                  aggregatedData[rowId].sections[section]
                                    .verified
                                }
                              </span>
                            </td>
                            <td className="px-4 py-3 border border-gray-300 text-center bg-white">
                              <span className="text-orange-600 bg-orange-50 rounded-full px-2 py-1">
                                {userGroup.notverified}
                              </span>
                            </td>
                            <td className="px-4 py-3 border border-gray-300 text-center bg-white">
                              <span className="text-yellow-600 bg-yellow-50 rounded-full px-2 py-1">
                                {
                                  aggregatedData[rowId].sections[section]
                                    .confirmed
                                }
                              </span>
                            </td>
                            <td className="px-4 py-3 border border-gray-300 text-center bg-white">
                              <span className="text-pink-600 bg-pink-50 rounded-full px-2 py-1">
                                {userGroup.notconfirm}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div> */}

            {/* card UI - PORTRAIT*/}
            {/* 
<div className="p-10 bg-gradient-to-r from-blue-50 to-purple-100 min-h-screen">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {currentItems.map((userGroup, index) => {
                  const rowId = `${userGroup.year}-${userGroup.degree}-${userGroup.department}`;
                  const sectionKeys = Object.keys(
                    aggregatedData[rowId].sections
                  );

                  return (
                    <div
                      key={index}
                      className="relative bg-white shadow-2xl rounded-2xl p-6 transition-all hover:scale-105 hover:shadow-3xl"
                      style={{
                        background: index % 2 === 0 ? "#FDF1D6" : "#DDEDFE",
                        borderLeft: `10px solid ${
                          index % 2 === 0 ? "#FFB84D" : "#6495ED"
                        }`,
                      }}
                    >
                      <div className="flex items-center mb-6">
                        <h2 className="text-3xl font-extrabold text-indigo-700">
                          {userGroup.year} {userGroup.degree}
                        </h2>
                        <span className="text-lg text-gray-400 ml-4">
                          ({userGroup.department})
                        </span>
                      </div>

                      <p className="text-md font-medium text-gray-600 mb-4">
                        {aggregatedData[rowId]?.count || 0} students enrolled
                      </p>

                      <div className="space-y-4">
                        {sectionKeys.map((section, sectionIdx) => (
                          <div
                            key={sectionIdx}
                            className="bg-white p-4 rounded-lg shadow-md border border-gray-200"
                          >
                            <h3 className="text-lg font-semibold text-gray-800 mb-2">
                              Section: {section}
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="p-3 rounded-lg bg-green-100 text-green-900 font-bold text-center">
                                {
                                  aggregatedData[rowId].sections[section]
                                    .registered
                                }
                                <p className="text-xs font-medium">
                                  Registered
                                </p>
                              </div>

                              <div className="p-3 rounded-lg bg-red-100 text-red-900 font-bold text-center">
                                {
                                  aggregatedData[rowId].sections[section]
                                    .notregistered
                                }
                                <p className="text-xs font-medium">
                                  Not Registered
                                </p>
                              </div>

                              <div className="p-3 rounded-lg bg-purple-100 text-purple-900 font-bold text-center">
                                {
                                  aggregatedData[rowId].sections[section]
                                    .verified
                                }
                                <p className="text-xs font-medium">Verified</p>
                              </div>

                              <div className="p-3 rounded-lg bg-orange-100 text-orange-900 font-bold text-center">
                                {
                                  aggregatedData[rowId].sections[section]
                                    .notverified
                                }
                                <p className="text-xs font-medium">
                                  Not Verified
                                </p>
                              </div>

                              <div className="p-3 rounded-lg bg-yellow-100 text-yellow-900 font-bold text-center">
                                {
                                  aggregatedData[rowId].sections[section]
                                    .confirmed
                                }
                                <p className="text-xs font-medium">Confirmed</p>
                              </div>

                              <div className="p-3 rounded-lg bg-pink-100 text-pink-900 font-bold text-center">
                                {
                                  aggregatedData[rowId].sections[section]
                                    .notconfirmed
                                }
                                <p className="text-xs font-medium">
                                  Not Confirmed
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div> */}
          </Card>

          <div className="mt-3">
            <PaginationWithEllipsis
              currentPage={currentPage}
              totalPages={Math.ceil(totalItems / itemsPerPage)}
              onPageChange={handlePageChange}
              itemsPerPage={itemsPerPage} // Make sure this is a number
              onItemsPerPageChange={handleItemsPerPageChange}
              pageSizeOptions={pageSizeOptions}
              totalItems={totalItems}
            />
          </div>

          {viewDetails && (
            <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50 pt-10">
              <div
                className={`relative p-4 sm:p-6 rounded-lg shadow-lg w-11/12 md:w-5/5 max-h-[90vh] overflow-hidden`}
                style={{
                  backgroundColor: styles.cardBg,
                  boxShadow: styles.cardShadow,
                }}
              >
                <div className="flex flex-col sm:flex-row justify-between items-center mb-4 space-y-4 sm:space-y-0">
                  <div
                    className="text-lg font-semibold"
                    style={{ color: styles.textColor }}
                  >
                    <mark className="p-2">
                      Total Students: {displayDetails(viewDetails.type).length}
                    </mark>
                  </div>
                  <h3
                    className="scroll-m-20 text-xl sm:text-2xl font-bold tracking-tight text-center px-4 sm:px-6 py-2 sm:py-3"
                    style={{
                      color: styles.headerColor,
                      borderRadius: "8px",
                      border: `2px solid ${styles.headerColor}`,
                      padding: "8px 16px",
                    }}
                  >
                    {(viewDetails.type === "notRegistered"
                      ? "Not Registered"
                      : viewDetails.type === "notverified"
                      ? "Not Verified"
                      : viewDetails.type === "notconfirm"
                      ? "Not Confirm"
                      : viewDetails.type === "registered"
                      ? "Registered"
                      : viewDetails.type === "verified"
                      ? "Verified"
                      : viewDetails.type === "confirm"
                      ? "confirm"
                      : "") + " Students"}
                  </h3>

                  <div className="flex space-x-2">
                    <button
                      className="text-white px-4 py-2 rounded flex items-center"
                      style={{ backgroundColor: styles.exportButtonBg }}
                      onClick={handleExportFilteredDetails}
                    >
                      <FileUp className="h-5 w-5 mr-2" />
                      Export Details
                    </button>
                    {(viewDetails.type === "notRegistered" ||
                      viewDetails.type === "notverified" ||
                      viewDetails.type === "notconfirm") && (
                      <>
                        <button
                          className={`text-white px-4 py-2 rounded flex items-center ${
                            selectedUsers.length === 0
                              ? "opacity-50 cursor-not-allowed"
                              : ""
                          }`}
                          style={{ backgroundColor: styles.mailButtonBg }}
                          onClick={handleSendEmail}
                          disabled={selectedUsers.length === 0}
                        >
                          <SendHorizontal className="h-5 w-5 mr-2" />
                          Send Notification
                        </button>
                        <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                          <SheetTrigger asChild></SheetTrigger>
                          <SheetContent
                            side="right"
                            style={{
                              backgroundColor: styles.cardBg,
                              color: styles.textColor,
                            }}
                          >
                            <SheetHeader>
                              <SheetTitle style={{ color: styles.headerColor }}>
                                Email Notification
                              </SheetTitle>
                              <SheetDescription
                                style={{ color: styles.textColor }}
                              >
                                Fill out the details to send an email.
                              </SheetDescription>
                            </SheetHeader>

                            <div className="p-4 space-y-4">
                              <div>
                                <label
                                  htmlFor="from"
                                  className="block text-sm font-medium"
                                  style={{ color: styles.textColor }}
                                >
                                  From:{" "}
                                </label>
                                <input
                                  type="email"
                                  name="from"
                                  id="from"
                                  value={emailData.from}
                                  disabled
                                  className="mt-1 block w-full border rounded-md px-2 py-2 shadow-sm sm:text-sm"
                                  style={{
                                    backgroundColor: styles.inputBg,
                                    borderColor: styles.inputBorderColor,
                                    color: styles.textColor,
                                  }}
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor="to"
                                  className="block text-sm font-medium"
                                  style={{ color: styles.textColor }}
                                >
                                  To
                                </label>
                                <input
                                  type="text"
                                  name="to"
                                  id="to"
                                  value={emailData.to.join(", ")}
                                  readOnly
                                  className="mt-1 block w-full border rounded-md px-2 py-2 shadow-sm sm:text-sm"
                                  style={{
                                    backgroundColor: styles.inputBg,
                                    borderColor: styles.inputBorderColor,
                                    color: styles.textColor,
                                  }}
                                  placeholder="Selected recipients"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor="subject"
                                  className="block text-sm font-medium"
                                  style={{ color: styles.textColor }}
                                >
                                  Subject:{" "}
                                </label>
                                <input
                                  type="text"
                                  name="subject"
                                  id="subject"
                                  value={emailData.subject}
                                  onChange={handleInputChange}
                                  className="mt-1 block w-full border rounded-md shadow-sm px-2 py-2 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                  style={{
                                    backgroundColor: styles.inputBg,
                                    borderColor: styles.inputBorderColor,
                                    color: styles.textColor,
                                  }}
                                  placeholder="Email subject"
                                />
                              </div>

                              <div>
                                <label
                                  htmlFor="description"
                                  className="block text-sm font-medium"
                                  style={{ color: styles.textColor }}
                                >
                                  Description:{" "}
                                </label>
                                <textarea
                                  name="description"
                                  id="description"
                                  value={emailData.description}
                                  onChange={handleInputChange}
                                  className="mt-1 block w-full border rounded-md shadow-sm px-2 py-2 focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                                  style={{
                                    backgroundColor: styles.inputBg,
                                    borderColor: styles.inputBorderColor,
                                    color: styles.textColor,
                                  }}
                                  placeholder="Email description"
                                  rows="6"
                                />
                              </div>

                              <div className="flex justify-end space-x-2">
                                <SheetClose asChild>
                                  <button className="bg-gray-200 text-gray-800 px-4 py-2 rounded">
                                    Cancel
                                  </button>
                                </SheetClose>
                                <button
                                  className="text-white px-4 py-2 rounded"
                                  style={{
                                    backgroundColor: styles.buttonBg,
                                    color: styles.buttonText,
                                  }}
                                  onClick={handleSendNotification}
                                >
                                  Send
                                </button>
                              </div>
                            </div>
                          </SheetContent>
                        </Sheet>
                      </>
                    )}
                  </div>
                  <button onClick={handleCloseDetails}>
                    <X
                      className="h-5 w-5"
                      style={{ color: styles.textColor }}
                    />
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <div className="max-h-[65vh] overflow-y-auto">
                    <table className="table-auto w-full border-collapse">
                      <thead
                        className="sticky top-0 border-b"
                        style={{ backgroundColor: styles.tableHeaderBg }}
                      >
                        <tr>
                          {(viewDetails.type === "notRegistered" ||
                            viewDetails.type === "notverified" ||
                            viewDetails.type === "notconfirm") && (
                            <th
                              className="px-2 sm:px-4 py-2 border border-white text-white"
                              style={{ borderColor: styles.tableBorderColor }}
                            >
                              <input
                                type="checkbox"
                                checked={isSelectAll}
                                onChange={handleSelectAll}
                              />
                            </th>
                          )}
                          <th
                            className="px-2 sm:px-4 py-2 text-black"
                            style={{
                              background: styles.tableHeaderBg,
                              borderColor: styles.cardBg,
                            }}
                          >
                            Batch
                          </th>
                          <th
                            className="px-2 sm:px-4 py-2 text-black"
                            style={{
                              background: styles.tableHeaderBg,
                              borderColor: styles.cardBg,
                            }}
                          >
                            First Name
                          </th>
                          <th
                            className="px-2 sm:px-4 py-2 text-black"
                            style={{
                              background: styles.tableHeaderBg,
                              borderColor: styles.cardBg,
                            }}
                          >
                            Degree
                          </th>
                          <th
                            className="px-2 sm:px-4 py-2 text-black"
                            style={{
                              background: styles.tableHeaderBg,
                              borderColor: styles.cardBg,
                            }}
                          >
                            Department
                          </th>
                          <th
                            className="px-2 sm:px-4 py-2 text-black"
                            style={{
                              background: styles.tableHeaderBg,
                              borderColor: styles.cardBg,
                            }}
                          >
                            Email
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {displayDetails(viewDetails.type).map(
                          (student, index) => (
                            <tr
                              key={index}
                              className={
                                selectedUsers.includes(student._id)
                                  ? "bg-[#BACD92]"
                                  : ""
                              }
                              // style={{ backgroundColor: styles.tableCellBg, color: styles.textColor }}

                              style={{
                                backgroundColor: selectedUsers.includes(
                                  student._id
                                )
                                  ? "#BACD92"
                                  : styles.tableCellBg,
                                color: selectedUsers.includes(student._id)
                                  ? "#000000"
                                  : styles.textColor,
                              }}
                            >
                              {(viewDetails.type === "notRegistered" ||
                                viewDetails.type === "notverified" ||
                                viewDetails.type === "notconfirm") && (
                                <td className="px-2 sm:px-4 py-2 border">
                                  <input
                                    type="checkbox"
                                    checked={selectedUsers.includes(
                                      student._id
                                    )}
                                    onChange={() =>
                                      handleUserSelection(
                                        student._id,
                                        student.email
                                      )
                                    }
                                  />
                                </td>
                              )}
                              <td className="px-2 sm:px-4 py-2 border">
                                {student.year}
                              </td>
                              <td className="px-2 sm:px-4 py-2 border">
                                {student.firstName}
                              </td>
                              <td className="px-2 sm:px-4 py-2 border">
                                {student.degree}
                              </td>
                              <td className="px-2 sm:px-4 py-2 border">
                                {student.department}
                              </td>
                              <td className="px-2 sm:px-4 py-2 border">
                                {student.email}
                              </td>
                            </tr>
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        {dialogOpen && dialogData && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-80 z-50">
            <div
              className="relative p-6 rounded-lg shadow-lg w-11/12 md:w-3/4 max-h-[70vh] overflow-hidden"
              style={{
                backgroundColor: styles.cardBg,
                boxShadow: styles.cardShadow,
              }}
            >
              <div className="flex justify-center items-center mb-4 relative">
                <h3
                  className="scroll-m-20 text-xl font-semibold tracking-tight text-center px-4 py-2"
                  // style={{
                  //   backgroundColor: styles.headerColor,
                  //   color: "#ffffff",
                  //   borderRadius: "8px",
                  //   textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
                  // }}

                  style={{
                    color: styles.headerColor,
                    borderRadius: "8px",
                    border: `2px solid ${styles.headerColor}`,
                    padding: "8px 16px",
                  }}
                >
                  Details of {dialogData.department}
                </h3>
                <mark className=" ml-7 p-2">
                  Total Count : {dialogData.students.length}
                </mark>
                <button
                  onClick={() => setDialogOpen(false)}
                  className="absolute right-0"
                >
                  <X className="h-5 w-10" style={{ color: styles.textColor }} />
                </button>
              </div>

              <div className="overflow-x-auto">
                <div className="max-h-[50vh] overflow-y-auto">
                  <table className="table-auto w-full border-collapse">
                    <thead
                      className="sticky top-0 z-10"
                      style={{
                        backgroundColor: styles.tableHeaderBg,
                        color: "white",
                      }}
                    >
                      <tr>
                        <th
                          className="px-4 py-2 border text-black"
                          style={{
                            background: styles.tableHeaderBg,
                            borderColor: styles.cardBg,
                          }}
                        >
                          Batch
                        </th>
                        <th
                          className="px-4 py-2 border text-black"
                          style={{
                            background: styles.tableHeaderBg,
                            borderColor: styles.cardBg,
                          }}
                        >
                          First Name
                        </th>
                        <th
                          className="px-4 py-2 border text-black"
                          style={{
                            background: styles.tableHeaderBg,
                            borderColor: styles.cardBg,
                          }}
                        >
                          Degree
                        </th>
                        <th
                          className="px-4 py-2 border text-black"
                          style={{
                            background: styles.tableHeaderBg,
                            borderColor: styles.cardBg,
                          }}
                        >
                          Department
                        </th>
                        <th
                          className="px-4 py-2 border text-black"
                          style={{
                            background: styles.tableHeaderBg,
                            borderColor: styles.cardBg,
                          }}
                        >
                          Email
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {dialogData.students.map((student, idx) => (
                        <tr
                          key={idx}
                          style={{
                            backgroundColor: styles.tableCellBg,
                            color: styles.textColor,
                          }}
                        >
                          <td
                            className="px-4 py-2 border"
                            style={{ borderColor: styles.inputBorderColor }}
                          >
                            {student.year}
                          </td>
                          <td
                            className="px-4 py-2 border"
                            style={{ borderColor: styles.inputBorderColor }}
                          >
                            {student.firstName}
                          </td>
                          <td
                            className="px-4 py-2 border"
                            style={{ borderColor: styles.inputBorderColor }}
                          >
                            {student.department}
                          </td>
                          <td
                            className="px-4 py-2 border"
                            style={{ borderColor: styles.inputBorderColor }}
                          >
                            {student.degree}
                          </td>
                          <td
                            className="px-4 py-2 border"
                            style={{ borderColor: styles.inputBorderColor }}
                          >
                            {student.email}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}

export default PlacementDetailsBatch;
