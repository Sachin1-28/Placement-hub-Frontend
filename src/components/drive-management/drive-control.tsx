"use client";

import React, { useEffect, useState } from "react";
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
import { Card, CardContent } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { AddButton, Button, DeleteButton, EditButton } from "../ui/button";
import { Input } from "../ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationWithEllipsis,
} from "../ui/pagination";
import { fetchEducationInfo } from "@/redux/slice/educationInfo/educationInfo";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useRouter } from "next/navigation";
import { useCookies } from "react-cookie";
import { deleteDrive, getAllDrive } from "@/redux/slice/drive/drive";
import { useTheme } from "next-themes";

export default function DriveControl() {
  const dispatch = useAppDispatch();
  const { drives, loading, error } = useAppSelector((state) => state.drives);
  const router = useRouter();
  const [cookies, removeCookie] = useCookies(["token"]);
  const loggedInUser = useAppSelector((state) => state.userSignIn.user);
  const user = useAppSelector((state) => state.userSignIn?.user);

  const [showDeleteConfirmation, setShowDeleteConfirmation] =
    useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const { setTheme, theme } = useTheme();
  const isDarkMode = theme === "dark";
  const backgroundColor = isDarkMode ? "#020617" : undefined; // Background color for dark mode
  const tableHeaderBgColor = isDarkMode ? "#1a1a1a" : "#6482AD"; // Darker shade for table headers in dark mode
  const tableRowBgColor = isDarkMode ? "#333333" : "#ffffff"; // Darker shade for table rows in dark mode
  const textColor = isDarkMode ? "#ffffff" : "#000000"; // Text color for dark mode

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // const itemsPerPage = 5;
  const [itemsPerPage, setItemsPerPage] = useState(5);
  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
      router.push("/");
    } else {
      dispatch(userVerify({ token: cookies.token }));
      console.log("user verify called");
    }
  }, [dispatch, cookies.token]);

  useEffect(() => {
    dispatch(getAllDrive());
  }, [dispatch]);

  const filtereddrives = drives
    .filter(
      (info: any) =>
        info.driveTitle.toLowerCase().includes(searchQuery.toLowerCase()) &&
        info?.institution?._id === loggedInUser?.user?.institution?._id
    )
    .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  console.log("filtereddrives", filtereddrives);

  const handleSearchInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1);
  };

  const canPerformAction = (moduleName, functionality) => {
    const moduleAccess = user?.user?.role?.module_manage?.find(
      (module) => module.module === moduleName
    );
    return moduleAccess?.module_functionality?.includes(functionality) ?? false;
  };

  const canAddDegree = () => canPerformAction("Drive Management", "drive-add");
  const canEditDegree = () =>
    canPerformAction("Drive Management", "drive-edit");
  const canDeleteDegree = () =>
    canPerformAction("Drive Management", "drive-delete");

  const handleButtonAdd = () => {
    if (canAddDegree()) {
      router.push("/drive-management/drive-add");
    }
  };

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  if (loading) {
    return <div>Loading...</div>;
  }
  const dateFunction = (dateString: string | number | Date) => {
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString("default", { month: "long" });
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const handleDelete = (id: string) => {
    setShowDeleteConfirmation(true);
    setUserToDelete(id);
  };

  const confirmDelete = async () => {
    if (userToDelete) {
      try {
        await dispatch(
          deleteDrive({ id: userToDelete, token: cookies.token })
        ).unwrap();
        setShowDeleteConfirmation(false);
        setUserToDelete(null);
      } catch (error) {
        console.error("Error deleting drive:", error);
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirmation(false);
    setUserToDelete(null);
  };

  const handleEdit = (id: string) => {
    router.push(`/drive-management/drive-edit/${id}`);
  };

  const handleItemsPerPageChange = (value: string) => {
    const newItemsPerPage =
      value === filtereddrives.length.toString()
        ? filtereddrives.length
        : Number(value);
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };
  const generatePageSizeOptions = (totalItems) => {
    const options = [5, 10, 20, 50, 100];
    const filteredOptions = options.filter((option) => option < totalItems);
    return [...new Set([...filteredOptions, totalItems])];
  };
  const totalPages = Math.ceil(filtereddrives.length / itemsPerPage);
  return (
    <div
      className="relative flex flex-col"
      style={{ minHeight: "86vh", overflow: "hidden", backgroundColor }}
    >
      <div className="absolute inset-0 bg-cover bg-center z-0"></div>

      <div className="flex flex-col flex-grow p-6 z-10">
        <div className="flex flex-col mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between mb-2 gap-4">
            <div className="w-full md:w-1/4 lg:w-1/5">
              <Input
                type="text"
                placeholder="Search by degree..."
                value={searchQuery}
                onChange={handleSearchInputChange}
                className="border px-2 py-1 rounded-md w-full focus:outline-none"
                style={{ borderColor: "#39aecf" }}
              />
            </div>
            <div className="flex-grow flex justify-center">
              <h2
                className="scroll-m-20 text-2xl font-semibold tracking-tight text-center p-4 relative"
                style={{
                  color: "#6482AD",
                  borderBottom: "3px solid #405189",
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                }}
              >
                Drive Control Page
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
            <div className="flex space-x-2 w-full md:w-1/4 lg:w-1/5 justify-end">
              {canAddDegree() && (
                <button
                  className="flex items-center px-5 py-1 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b  transition-all duration-200 relative"
                  onClick={handleButtonAdd}
                  style={{ backgroundColor: "#ff9c39" }}
                >
                  <AddButton onClick={handleButtonAdd} />
                </button>
              )}
            </div>
          </div>
          <div className="w-full border-b border-gray-600 mt-2"></div>
        </div>

        <Card
          className="shadow-xl mx-auto bg-white rounded-lg overflow-x-auto"
          style={{ width: "100%", boxShadow: "0px 4px 8px grey" }}
        >
          <Table className="table table-striped table-bordered shadow-xl w-full overflow-x-auto">
            <TableCaption className="text-center font-semibold my-4">
              Drive Information
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead
                  rowSpan={2}
                  className="sticky top-0 text-center px-2 py-4 border"
                  style={{
                    backgroundColor: tableHeaderBgColor,
                    color: textColor,
                  }}
                >
                  Drive ID
                </TableHead>
                {/* Repeat for other TableHead elements */}
              </TableRow>
            </TableHeader>
            <TableBody
              className="overflow-y-auto"
              style={{ maxHeight: "40vh" }}
            >
              {filtereddrives.map((info: any) => (
                <TableRow
                  key={info._id}
                  className="hover:bg-light"
                  style={{ backgroundColor: tableRowBgColor }}
                >
                  <TableCell
                    className="p-4 border font-semibold text-center"
                    style={{ color: textColor }}
                  >
                    {info.driveId}
                  </TableCell>
                  {/* Repeat for other TableCell elements */}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <div className="mt-3">
          <PaginationWithEllipsis
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={paginate}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={handleItemsPerPageChange}
            pageSizeOptions={generatePageSizeOptions(filtereddrives.length)}
            totalItems={filtereddrives.length}
          />
        </div>

        {showDeleteConfirmation && (
          <div className="fixed inset-0 flex items-center justify-center backdrop-blur-md">
            <Card className="p-4 rounded shadow-md">
              <CardContent>
                <h2 className="text-lg font-semibold">Confirm Deletion</h2>
                <p>Are you sure you want to delete this drive?</p>
                <div className="mt-4 flex space-x-4">
                  <Button
                    type="button"
                    onClick={confirmDelete}
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Confirm
                  </Button>
                  <Button
                    type="button"
                    onClick={cancelDelete}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
