"use client";

import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { AddButton, Button, DeleteButton, EditButton } from "../ui/button";
import { Input } from "../ui/input";
import { deleteEducationInfo } from "@/redux/slice/educationInfo/educationInfo";
import { toast } from "../ui/use-toast";
import { PaginationWithEllipsis } from "../ui/pagination";
import { fetchEducationInfo } from "@/redux/slice/educationInfo/educationInfo";
import { useCookies } from "react-cookie";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useDispatch } from "react-redux";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";

interface EducationInfo {
  degree: string;
}

export default function DegreeControl() {
  const dispatch = useDispatch<ThunkDispatch<any, any, AnyAction>>();
  const router = useRouter();
  const { theme } = useTheme();
  const { educationInfo, loading } = useAppSelector(
    (state) => state.educationInfo
  );
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showDeleteConfirmation, setShowDeleteConfirmation] =
    useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<string>("");
  const user = useAppSelector((state) => state.userSignIn?.user);
  const canPerformAction = (moduleName: string, functionality: string) => {
    const moduleAccess = user?.user?.role?.module_manage?.find(
      (module: { module: string }) => module.module === moduleName
    );
    return moduleAccess?.module_functionality?.includes(functionality) ?? false;
  };
  const canAddDegree = () =>
    canPerformAction("Degree Management", "degree-add");
  const canEditDegree = () =>
    canPerformAction("Degree Management", "degree-edit");
  const canDeleteDegree = () =>
    canPerformAction("Degree Management", "degree-delete");
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [cookies, removeCookie] = useCookies(["token"]);

  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
      router.push("/");
    } else {
      const token = cookies.token;
      dispatch(userVerify(token));
      dispatch(fetchEducationInfo());
    }
  }, [dispatch, cookies.token]);

  useEffect(() => { }, [user]);

  const filteredEducationInfo = educationInfo
    .filter((info: EducationInfo) =>
      info.degree.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleSearchInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1);
  };

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  const handleButtonAdd = () => {
    if (canAddDegree()) {
      router.push("/degree-management/degree-add");
    }
  };

  const handleButtonEdit = () => {
    if (canEditDegree()) {
      router.push("/degree-management/degree-edit");
    }
  };

  const handleButtonDelete = () => {
    if (canDeleteDegree()) {
      router.push("/degree-management/degree-delete");
    }
  };

  const handleDelete = (id: string) => {
    setDeleteId(id);
    setShowDeleteConfirmation(true);
  };

  const handleEdit = (id: string) => {
    router.push(`/degree-management/${id}`);
  };

  const confirmDelete = async () => {
    if (deleteId) {
      try {
        await dispatch(
          deleteEducationInfo({ id: deleteId, token: cookies.token })
        ).unwrap();
        setShowDeleteConfirmation(false);
        setDeleteId("");
        toast({
          title: "Success",
          // description: "Please select at least one recipient.",
          success: "Module Added Successfully",
          // variant: "destructive",
          duration: 3000,
          isClosable: true,

          style: {
            backgroundColor: "#399918",
            color: "#ffffff",
          },
        } as any);
      } catch (error) {
        console.error("Error deleting degree:", error);
        toast({
          title: "Error",
          description: "Failed to delete degree",
          duration: 3000,
        });
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirmation(false);
    setDeleteId("");
  };

  const totalItems = educationInfo.length;

  const generatePageSizeOptions = (totalItems: number) => {
    const options = [5, 10, 20, 50, 100];
    const filteredOptions = options.filter((option) => option < totalItems);
    return Array.from(new Set([...filteredOptions, totalItems]));
  };

  const pageSizeOptions = generatePageSizeOptions(totalItems);

  const handleItemsPerPageChange = (value: string) => {
    const newItemsPerPage =
      value === totalItems.toString() ? totalItems : Number(value);
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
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
    tableCellBg: isDarkMode ? "#374151" : "#ffffff",
    tableRowHoverBg: isDarkMode ? "#4B5563" : "#F3F4F6",
    buttonBg: isDarkMode ? "#2563EB" : "#ff9c39",
    buttonText: isDarkMode ? "#ffffff" : "#000000",
  };

  return (
    <div className="relative flex flex-col" style={{ overflow: "hidden" }}>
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
                // style={{ borderColor: "#39aecf" }}
                style={{
                  borderColor: styles.inputBorderColor,
                  color: styles.textColor,
                  backgroundColor: styles.inputBg,
                }}
              />
            </div>

            <div className="flex-grow flex justify-center">
              <h2
                className="scroll-m-20 text-2xl font-semibold tracking-tight text-center p-4 relative"
                style={{
                  color: styles.headerColor,
                  borderBottom: `3px solid ${styles.headerUnderline}`,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                }}
              >
                Degree Control Page
                <div
                  style={{
                    position: "absolute",
                    left: "50%",
                    bottom: "-8px",
                    width: "50px",
                    height: "3px",
                    // backgroundColor: "#405189",
                    backgroundColor: styles.headerUnderline,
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
                // style={{ backgroundColor: styles.buttonBg, color: styles.buttonText }}
                >
                  {/* <div className="absolute left-1 top-1/2 transform -translate-y-1/2 -translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-orange-600 " style={{ width: '40px', height: '40px', borderColor: "#ff9c39" }}>
                    <CirclePlus style={{ color: "#ff9c39" }} />
                  </div>
                  <span className="tracking-wide uppercase ml-5">Add</span> */}
                  <AddButton onClick={handleButtonAdd} />
                </button>
                // <AddButton onClick={handleButtonAdd} />
              )}
            </div>
          </div>
          <div className="w-full border-b border-gray-600 mt-2"></div>
        </div>
        <div className="flex-grow ">
          <Card
            className=" shadow-xl mx-auto bg-white rounded-lg overflow-hidden"
            style={{
              width: "100%",
              boxShadow: styles.cardShadow,
              backgroundColor: styles.cardBg,
              color: styles.textColor,
              // boxShadow: "0px 4px 8px grey"
            }}
          >
            {/* <Card className="flex-grow shadow-xl mx-auto bg-white rounded-lg overflow-hidden" style={{ width: "100%", maxHeight: "60vh", boxShadow: "0px 4px 8px grey" }}> */}
            <div className="overflow-auto ">
              <Table className="table table-striped table-bordered shadow-xl w-full ">
                {/* <Table className="table table-striped table-bordered shadow-xl w-full"> */}
                <TableHeader>
                  <TableRow>
                    <TableHead
                      className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                      // style={{ background: "#6482ad" }}
                      style={{ background: styles.tableHeaderBg }}
                    >
                      Degree
                    </TableHead>
                    <TableHead
                      className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                      // style={{ background: "#6482ad" }}
                      style={{ background: styles.tableHeaderBg }}
                    >
                      Department
                    </TableHead>
                    <TableHead
                      className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                      // style={{ background: "#6482ad" }}
                      style={{ background: styles.tableHeaderBg }}
                    >
                      Semester
                    </TableHead>
                    {(canDeleteDegree() || canEditDegree()) && (
                      <TableHead
                        className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                        // style={{ background: "#6482ad" }}
                        style={{ background: styles.tableHeaderBg }}
                      >
                        Action
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody className="overflow-y-auto">
                  {filteredEducationInfo.map((info: any) => (
                    <TableRow
                      key={info._id}
                      className="hover:bg-gray-100 dark:hover:bg-gray-700"
                      style={{
                        backgroundColor: styles.tableCellBg,
                        color: styles.textColor,
                      }}
                    >
                      <TableCell
                        className=" p-4 border font-semibold text-center "
                        style={{ color: styles.textColor }}
                      >
                        {info.degree}
                      </TableCell>
                      <TableCell
                        className=" p-4 border font-semibold text-center "
                        style={{ color: styles.textColor }}
                      >
                        {info.department || "N/A"}
                      </TableCell>
                      <TableCell
                        className=" p-4 border font-semibold text-center "
                        style={{ color: styles.textColor }}
                      >
                        {info.semester}
                      </TableCell>
                      {(canDeleteDegree() || canEditDegree()) && (
                        <TableCell className="p-4 border font-semibold text-center">
                          <div className="flex justify-center items-center space-x-4">
                            {canEditDegree() && (
                              <button
                                type="button"
                                onClick={() => handleEdit(info._id)}
                                className=" flex items-center"
                                title="Edit"
                              >
                                <EditButton />
                              </button>
                            )}
                            {canDeleteDegree() && (
                              <button
                                type="button"
                                onClick={() => handleDelete(info._id)}
                                className="text-red-500 hover:text-red-700 flex items-center"
                                title="Delete"
                              >
                                {/* <Trash2 size={20} className="mr-1" />
                                <span>delete</span> */}
                                <DeleteButton />
                              </button>
                            )}
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </div>

        <div className="mt-3">
          {/* <PaginationWithEllipsis
            currentPage={currentPage}
            totalPages={Math.ceil(educationInfo.length / itemsPerPage)}
            onPageChange={paginate}
          /> */}
          {/* <div className="mt-3"> */}
          <PaginationWithEllipsis
            currentPage={currentPage}
            totalPages={Math.ceil(totalItems / itemsPerPage)}
            onPageChange={paginate}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={handleItemsPerPageChange}
            pageSizeOptions={pageSizeOptions}
            totalItems={totalItems}
          />
          {/* </div> */}
        </div>
        {showDeleteConfirmation && (
          <div className="fixed inset-0 flex items-center justify-center backdrop-blur-md">
            <Card
              className="p-4 rounded shadow-md"
              style={{
                backgroundColor: styles.cardBg,
                color: styles.textColor,
              }}
            >
              <CardContent>
                <h2 className="text-lg font-semibold">Confirm Deletion</h2>
                <p>Are you sure you want to delete this degree?</p>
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
