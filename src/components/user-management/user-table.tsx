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
import { Card, CardContent, CardDescription } from "@/components/ui/card";
import axios from "axios";
import Popover from "./popover";
import { useRouter } from "next/navigation";
import { Delete, Eye, Pen, PencilLine, Trash2 } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";
import { deleteUser, fetchUsers } from "@/redux/slice/addUser/adduser";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  access: any[];
}

export default function UserTable() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [openPopoverUser, setOpenPopoverUser] = useState<User | null>(null);
  const [showDeleteConfirmation, setShowDeleteConfirmation] =
    useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const users = useAppSelector((state) => state.userAccess.users);

  const itemsPerPage = 15;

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
    router.push(`/user-management/assign-roles/${id}`);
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

  const cancelDelete = () => {
    setShowDeleteConfirmation(false);
    setUserToDelete(null);
  };

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentUsers = users
    .filter(
      (user) =>
        user.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        false
    )
    .slice(indexOfFirstItem, indexOfLastItem);

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handleSearchInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1);
  };

  return (
    <>
      <Card className="w-full max-w-3xl p-4 shadow-md">
        <CardContent>
          <div className="max-h-150">
            <div className="mb-4">
              <Input
                type="text"
                placeholder="Search by first name..."
                value={searchQuery}
                onChange={handleSearchInputChange}
                className="border px-2 py-1 rounded-md"
              />
            </div>
            <Table>
              <TableCaption>User Information</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>First Name</TableHead>
                  <TableHead>Last Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentUsers.map((user, index) => (
                  <TableRow key={user._id}>
                    <TableCell className="font-medium">
                      {user.firstName}
                    </TableCell>
                    <TableCell>{user.lastName}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.phone}</TableCell>
                    <TableCell>{user.role}</TableCell>
                    <TableCell>
                      <div className="flex space-x-4">
                        <button
                          type="button"
                          onClick={() => handleEdit(user._id)}
                          className="text-gray-500 hover:text-gray-700"
                          title="Edit"
                        >
                          <Pen size={20} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(user._id)}
                          className="text-red-500 hover:text-red-700"
                          title="Delete"
                        >
                          <Trash2 size={20} />
                        </button>
                        <button
                          type="button"
                          className="text-blue-500 hover:text-blue-700"
                          title="View Modules"
                          onClick={() => openPopover(user)}
                        >
                          <Eye size={20} />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      {openPopoverUser && (
        <Popover
          isOpen={true}
          closeModal={closePopover}
          modules={openPopoverUser.access}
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

      <div className="flex justify-center mt-4">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
              />
            </PaginationItem>
            {users.length > itemsPerPage && (
              <>
                {Array.from(
                  { length: Math.ceil(users.length / itemsPerPage) },
                  (_, i) => (
                    <PaginationItem key={i}>
                      {" "}
                      <PaginationLink
                        href="#"
                        onClick={() => paginate(i + 1)}
                        className={currentPage === i + 1 ? "font-bold" : ""}
                      >
                        {i + 1}
                      </PaginationLink>
                    </PaginationItem>
                  )
                )}
              </>
            )}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={() => paginate(currentPage + 1)}
                disabled={
                  currentPage === Math.ceil(users.length / itemsPerPage)
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </>
  );
}
