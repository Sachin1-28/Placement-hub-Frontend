"use client";
import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import axios from "axios";
import { useRouter } from "next/navigation";
import { AddButton, Button, DeleteButton, EditButton } from "../ui/button";
import { Input } from "../ui/input";
import { PaginationWithEllipsis } from "../ui/pagination";
import { useAppSelector } from "@/redux/hooks";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteModule,
  fetchAllModules,
  selectModules,
} from "@/redux/slice/module/module";
import { toast } from "../ui/use-toast";
import { useTheme } from "next-themes";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";
import { AppDispatch, RootState } from "@/redux/store";

interface Message {
  key: string;
}

interface Payload {
  message: Message[];
}

const resultAction = {
  payload: {
    message: [{ key: "error" }, { key: "success" }],
  },
};

interface Module {
  _id: string;
  module: string;
  access?: {
    submodule: string;
    submodules_functionality: string[];
    _id: string;
  }[];
  module_functionality: string[];
}

export default function AccessControl() {
  const loading = useSelector((state: RootState) => state.modules.loading);
  const error = useSelector((state: RootState) => state.modules.error);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const router = useRouter();
  const { theme } = useTheme();

  const dispatch = useDispatch<ThunkDispatch<RootState, any, AnyAction>>();
  const modules = useSelector(selectModules);
  console.log("modules", modules);

  useEffect(() => {
    dispatch(fetchAllModules());
  }, [dispatch]);

  const user = useAppSelector((state) => state.userSignIn?.user);

  const [showDeleteConfirmation, setShowDeleteConfirmation] =
    useState<boolean>(false);
  const [moduleToDelete, setModuleToDelete] = useState<string | null>(null);
  // const itemsPerPage = 4;
  const [itemsPerPage, setItemsPerPage] = useState(5);

  const filteredModules = modules.filter((module) =>
    module?.module && typeof module.module === "string"
      ? module.module.toLowerCase().includes(searchQuery.toLowerCase())
      : false
  );

  const currentModules = filteredModules.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const canPerformAction = (moduleName: string, functionality: string) => {
    const moduleAccess = user?.user?.role?.module_manage?.find(
      (module: { module: string }) => module.module === moduleName
    );
    return moduleAccess?.module_functionality?.includes(functionality) ?? false;
  };

  const canAddDegree = () =>
    canPerformAction("Access Management", "access-add");
  const canEditDegree = () =>
    canPerformAction("Access Management", "access-edit");
  const canDeleteDegree = () =>
    canPerformAction("Access Management", "access-delete");

  const confirmDelete = async () => {
    if (moduleToDelete) {
      try {
        const resultAction = await dispatch(deleteModule(moduleToDelete));
        if (deleteModule.fulfilled.match(resultAction)) {
          setShowDeleteConfirmation(false);
          setModuleToDelete(null);
          const successMessage = resultAction.payload.message.find(
            (msg: { key: string }) => msg.key === "success"
          );
          toast({
            title: "Success",
            // description: "Please select at least one recipient.",
            success: successMessage || "Module Added Successfully",
            // variant: "destructive",
            isClosable: true,
            style: {
              backgroundColor: "#399918",
              color: "#ffffff",
            },
          } as any);
        } else if (deleteModule.rejected.match(resultAction)) {
          const errorMessage = (resultAction.payload as Payload)?.message.find(
            (msg) => msg.key === "error"
          );
          toast({
            title: "Error",
            description: "Internal server error. Please try again later.",
            variant: "destructive",
            isClosable: true,
          } as any);
        }
      } catch (error) {
        console.error("Error deleting module:", error);
        toast({
          title: "Error",
          description: "Internal server error. Please try again later.",
          variant: "destructive",
          isClosable: true,
        } as any);
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirmation(false);
    setModuleToDelete(null);
  };

  const handleEdit = (id: string) => {
    router.push(`/access-management/access-edit/${id}`);
  };

  const handleButtonAdd = () => {
    if (canAddDegree()) {
      router.push("/access-management/access-add");
    }
  };

  const handleButtonEdit = () => {
    if (canEditDegree()) {
      router.push("/access-management/access-edit");
    }
  };

  const handleButtonDelete = () => {
    if (canDeleteDegree()) {
      router.push("/access-management/access-delete");
    }
  };

  useEffect(() => {}, [user]);

  const handleDelete = (id: string) => {
    setShowDeleteConfirmation(true);
    setModuleToDelete(id);
  };

  const handleSearchInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1);
  };

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };
  if (loading) return <p>Loading...Loading</p>;
  if (error) return <p>Error: {error}</p>;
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

  // const generatePageSizeOptions = (totalItems: number) => {
  //   const options = [5, 10, 20, 50, 100];
  //   const filteredOptions = options.filter((option) => option < totalItems);
  //   return [...new Set([...filteredOptions, totalItems])];     ......................doubt
  //   return [new Set([...filteredOptions, totalItems])];
  // };

  const generatePageSizeOptions = (totalItems: number): number[] => {
    const options = [5, 10, 20, 50, 100];
    const filteredOptions = options.filter((option) => option < totalItems);
    return Array.from(new Set([...filteredOptions, totalItems]));
  };

  const pageSizeOptions = generatePageSizeOptions(filteredModules.length);

  const handleItemsPerPageChange = (value: string) => {
    const newItemsPerPage =
      value === filteredModules.length.toString()
        ? filteredModules.length
        : Number(value);
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };
  return (
    <div className="relative flex flex-col " style={{ overflow: "hidden" }}>
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{
          backgroundImage: "url('/bg3.jpg')",
          // filter: "blur(8px)", // Apply blur here
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      ></div>
      <div className="flex-1 flex flex-col justify-center p-6 z-10">
        <div className="flex flex-col mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between mb-2 gap-4">
            <div className="w-full md:w-1/4 lg:w-1/5 order-2 md:order-1">
              <Input
                type="text"
                placeholder="Search by module..."
                value={searchQuery}
                onChange={handleSearchInputChange}
                className="border px-2 py-1 rounded-md w-full focus:outline-none"
                style={{
                  borderColor: styles.inputBorderColor,
                  color: styles.textColor,
                  backgroundColor: styles.inputBg,
                }}
              />
            </div>

            <div className="flex-grow flex justify-center order-1 md:order-2 ">
              <h2
                className="scroll-m-20 text-2xl font-semibold tracking-tight text-center p-2 relative"
                style={{
                  color: styles.headerColor,
                  borderBottom: `3px solid ${styles.headerUnderline}`,
                  letterSpacing: "0.1em", // Increased letter spacing for a modern look
                  textTransform: "uppercase", // Make the text uppercase for emphasis
                }}
              >
                Access Control Page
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

            <div className="flex space-x-2 w-full md:w-1/4 lg:w-1/5 justify-end order-3">
              {canAddDegree() && (
                // <Button
                //   type="button"
                //   className="p-2 w-full md:w-4/5 lg:w-2/5"
                //   onClick={handleButtonAdd}
                //   style={{ backgroundColor: "#5e709e" }}
                // >
                //   Add
                //   <CirclePlus className="ml-3" />
                // </Button>

                <button
                  className="flex items-center px-5 py-1 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b  transition-all duration-200 relative"
                  onClick={handleButtonAdd}
                  style={{ backgroundColor: "#ff9c39" }}
                >
                  {/* <div className="absolute left-1 top-1/2 transform -translate-y-1/2 -translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-orange-600 " style={{ width: '40px', height: '40px', borderColor: "#ff9c39" }}>
                  <CirclePlus style={{ color: "#ff9c39" }} />
                </div>
                <span className="tracking-wide uppercase ml-5">Add</span> */}
                  <AddButton onClick={handleButtonAdd} />
                </button>
              )}
            </div>
          </div>
          <div className="w-full border-b border-gray-600 mt-2"></div>
        </div>

        <Card
          className="shadow-xl mx-auto bg-white rounded-lg overflow-x-auto"
          style={{
            width: "100%",
            boxShadow: styles.cardShadow,
            backgroundColor: styles.cardBg,
            color: styles.textColor,
          }}
        >
          <Table className="table table-striped table-bordered shadow-xl w-full overflow-x-auto">
            <TableCaption className="text-center font-semibold my-4">
              Module Information
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead
                  className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                  style={{ background: styles.tableHeaderBg }}
                >
                  {" "}
                  Module
                </TableHead>
                <TableHead
                  className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                  style={{ background: styles.tableHeaderBg }}
                >
                  {" "}
                  Submodules
                </TableHead>
                <TableHead
                  className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                  style={{ background: styles.tableHeaderBg }}
                >
                  {" "}
                  Submodules Functionalities
                </TableHead>
                <TableHead
                  className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                  style={{ background: styles.tableHeaderBg }}
                >
                  {" "}
                  Module Functionalities
                </TableHead>
                {(canDeleteDegree() || canEditDegree()) && (
                  <TableHead
                    className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                    style={{ background: styles.tableHeaderBg }}
                  >
                    Action
                  </TableHead>
                )}{" "}
              </TableRow>
            </TableHeader>
            <TableBody className="overflow-y-auto">
              {currentModules.map((module) => (
                <TableRow key={module._id} className="hover:bg-light">
                  <TableCell className=" p-4 border font-semibold text-center">
                    {module.module}
                  </TableCell>
                  <TableCell className=" p-4 border font-semibold text-center">
                    {module.access
                      ?.map((accessItem) => accessItem.submodule)
                      .join(", ")}
                  </TableCell>
                  <TableCell className=" p-4 border font-semibold text-center">
                    {module.access
                      ?.map((accessItem) => accessItem.submodules_functionality)
                      .join(", ")}{" "}
                  </TableCell>
                  <TableCell className=" p-4 border font-semibold text-center">
                    {module.module_functionality.join(", ")}
                  </TableCell>
                  {(canDeleteDegree() || canEditDegree()) && (
                    <TableCell className="p-4 border font-semibold">
                      <div className="flex justify-center items-center space-x-4">
                        {canEditDegree() && (
                          <button
                            type="button"
                            onClick={() => handleEdit(module._id)}
                            className=" flex items-center"
                            title="Edit"
                          >
                            <EditButton />
                          </button>
                        )}
                        {canDeleteDegree() && (
                          <button
                            type="button"
                            onClick={() => handleDelete(module._id)}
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
        </Card>

        <div className="mt-auto py-2">
          {/* <PaginationWithEllipsis
            currentPage={currentPage}
            totalPages={Math.ceil(filteredModules.length / itemsPerPage)}
            onPageChange={paginate}
          /> */}
          <PaginationWithEllipsis
            currentPage={currentPage}
            totalPages={Math.ceil(filteredModules.length / itemsPerPage)}
            onPageChange={paginate}
            itemsPerPage={itemsPerPage}
            onItemsPerPageChange={handleItemsPerPageChange}
            pageSizeOptions={pageSizeOptions}
            totalItems={filteredModules.length}
          />
        </div>

        {showDeleteConfirmation && (
          <div className="fixed inset-0 flex items-center justify-center backdrop-blur-md">
            <Card className="p-4 rounded shadow-md">
              <CardContent>
                <h2 className="text-lg font-semibold">Confirm Deletion</h2>
                <p>Are you sure you want to delete this module?</p>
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
