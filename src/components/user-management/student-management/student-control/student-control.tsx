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
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import { Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { PaginationWithEllipsis } from "@/components/ui/pagination";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import Popover from "@/components/user-management/popover";
import {
  AddButton,
  Button,
  DeleteButton,
  EditButton,
} from "@/components/ui/button";
import { deleteUser, fetchUsers } from "@/redux/slice/addUser/adduser";
import { format } from "date-fns";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useCookies } from "react-cookie";
import { useTheme } from "next-themes";

interface User {
  _id: string;
  firstName: string;
  email: string;
  phone: string;
  status: string;
  role: {
    role: string;
    module_manage: any[];
  };
  institution: {
    _id: string;
    inst_name: string;
  };
  createdAt: string;
}

export default function StudentControl() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { theme } = useTheme();

  const [openPopoverUser, setOpenPopoverUser] = useState<User | null>(null);
  const [showDeleteConfirmation, setShowDeleteConfirmation] =
    useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const users = useAppSelector((state) => state.userAccess.users);
  const loggedInUser = useAppSelector((state) => state.userSignIn.user);
  const [cookies, setCookie, removeCookie] = useCookies(["token"]);
  const [itemsPerPage, setItemsPerPage] = useState(5);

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

  const openPopover = (user: User) => {
    setOpenPopoverUser(user);
  };

  const closePopover = () => {
    setOpenPopoverUser(null);
  };

  const handleEdit = (id: string) => {
    router.push(`/user-management/student-management/student-edit/${id}`);
  };

  const handleDelete = (id: string) => {
    setShowDeleteConfirmation(true);
    setUserToDelete(id);
  };

  const confirmDelete = async () => {
    if (userToDelete) {
      try {
        await dispatch(deleteUser(userToDelete)).unwrap();
        setShowDeleteConfirmation(false);
        setUserToDelete(null);
      } catch (error) {
        console.error("Error deleting user:", error);
      }
    }
  };

  const canAddEmployee = () => {
    return true;
  };

  const handleButtonAdd = () => {
    if (canAddEmployee()) {
      router.push("/user-management/student-management/student-add");
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirmation(false);
    setUserToDelete(null);
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;

  const filteredUsers = users.filter(
    (user: User) =>
      user.role?.role === "student" &&
      user.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) &&
      user.institution?._id === loggedInUser?.user?.institution?._id
  );

  const currentUsers = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handleSearchInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1);
  };

  const totalItems = filteredUsers.length;

  const generatePageSizeOptions = (totalItems: number) => {
    const options = [5, 10, 15, 20, 50, 100];
    const filteredOptions = options.filter((option) => option < totalItems);
    return Array.from(new Set([...filteredOptions, totalItems]));
  };

  const handleItemsPerPageChange = (value: string) => {
    const newItemsPerPage =
      value === totalItems.toString() ? totalItems : Number(value);
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };
  const pageSizeOptions = generatePageSizeOptions(totalItems);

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
    <div
      className="relative flex flex-col "
      style={{ minHeight: "86vh", overflow: "hidden" }}
    >
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{
          // backgroundImage: "url('/bg3.jpg')",
          // filter: "blur(8px)", // Apply blur here
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      ></div>

      <div className="flex-1 flex flex-col justify-center p-6 z-10">
        <div className="flex flex-col mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between mb-2 gap-4">
            <div className="w-full md:w-1/4 lg:w-1/5">
              <Input
                type="text"
                placeholder="Search by first name..."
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
                Student Control Page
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
            <div className="flex space-x-2 order-3 w-full md:w-1/4 lg:w-1/5 justify-end">
              {canAddEmployee() ? (
               
                <button
                  className="flex items-center px-5 py-1 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b  transition-all duration-200 relative"
                  onClick={handleButtonAdd}
                  style={{ backgroundColor: "#ff9c39" }}
                >
                 
                  <AddButton onClick={handleButtonAdd} />
                </button>
              ) : (
                <div className="p-2 w-full md:w-4/5 lg:w-2/5"></div>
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
              User Information
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead
                  className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                  style={{ background: styles.tableHeaderBg }}
                >
                  {" "}
                  Name
                </TableHead>
                <TableHead
                  className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                  style={{ background: styles.tableHeaderBg }}
                >
                  Email
                </TableHead>
                <TableHead
                  className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                  style={{ background: styles.tableHeaderBg }}
                >
                  Phone
                </TableHead>
                <TableHead
                  className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                  style={{ background: styles.tableHeaderBg }}
                >
                  Role
                </TableHead>
                <TableHead
                  className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                  style={{ background: styles.tableHeaderBg }}
                >
                  Instution
                </TableHead>
                <TableHead
                  className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                  style={{ background: styles.tableHeaderBg }}
                >
                  Status
                </TableHead>

                <TableHead
                  className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                  style={{ background: styles.tableHeaderBg }}
                >
                  Created At
                </TableHead>
                <TableHead
                  className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                  style={{ background: styles.tableHeaderBg }}
                >
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody
              className="overflow-y-auto"
              style={{ maxHeight: "40vh" }}
            >
              {currentUsers.map((user: User) => (
                <TableRow key={user._id} className="hover:bg-light">
                  <TableCell className="p-4 border font-semibold text-center">
                    {user.firstName}
                  </TableCell>
                  <TableCell className="p-4 border font-semibold text-center">
                    {user.email}
                  </TableCell>
                  <TableCell className="p-4 border font-semibold text-center">
                    {user.phone}
                  </TableCell>
                  <TableCell className="p-4 border font-semibold text-center">
                    {user.role.role}
                  </TableCell>
                  <TableCell className="p-4 border font-semibold text-center">
                    {user?.institution?.inst_name}
                  </TableCell>
                  <TableCell className="p-4 border font-semibold text-center">
                    {user?.status}
                  </TableCell>
                  <TableCell className="p-4 border font-semibold text-center">
                    {format(
                      new Date(user.createdAt),
                      "d/MMMM/yyyy"
                    ).toLowerCase()}
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-center items-center space-x-4">
                      <button
                        type="button"
                        onClick={() => handleEdit(user._id)}
                        className=" flex items-center"
                        title="Edit"
                      >
                        {/* <Pen size={20} /> */}
                        <EditButton />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(user._id)}
                        className=" flex items-center"
                        title="Delete"
                      >
                        {/* <Trash2 size={20} /> */}
                        <DeleteButton />
                      </button>
                      <button
                        type="button"
                        className="text-blue-500 hover:text-blue-700 flex items-center"
                        title="View Modules"
                        onClick={() => openPopover(user)}
                      >
                        <Eye size={20} />
                        <span>View</span>
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
        <div className="mt-4 flex justify-center">
          {/* <PaginationWithEllipsis
            currentPage={currentPage}
            totalPages={Math.ceil(filteredUsers.length / itemsPerPage)}
            onPageChange={paginate}
          /> */}
          <PaginationWithEllipsis
            currentPage={currentPage}
            totalPages={Math.ceil(filteredUsers.length / itemsPerPage)}
            onPageChange={paginate}
            itemsPerPage={itemsPerPage} // Make sure this is a number
            onItemsPerPageChange={handleItemsPerPageChange}
            pageSizeOptions={pageSizeOptions}
            totalItems={totalItems}
          />
        </div>

        {openPopoverUser && (
          <Popover
            isOpen={true}
            closeModal={closePopover}
            modules={openPopoverUser.role.module_manage}
          />
        )}
        {showDeleteConfirmation && (
          <div className="fixed inset-0 flex items-center justify-center backdrop-blur-md">
            <Card className="p-4 rounded shadow-md">
              <CardContent>
                <h2 className="text-lg font-semibold">Confirm Deletion</h2>
                <p>Are you sure you want to delete this user?</p>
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
