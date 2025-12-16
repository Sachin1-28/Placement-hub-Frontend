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
import {
  Check,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Dot,
  Package,
  X,
  XCircle,
} from "lucide-react";
import { AddButton, Button, DeleteButton, EditButton } from "../ui/button";
import { Input } from "../ui/input";
import { PaginationWithEllipsis } from "../ui/pagination";
import { useAppSelector } from "@/redux/hooks";
import { useCookies } from "react-cookie";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useDispatch } from "react-redux";
import {
  deleteRole,
  fetchAllRoles,
  selectRoles,
} from "@/redux/slice/role/role";
import { toast } from "../ui/use-toast";
import { useTheme } from "next-themes";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";
import { RootState } from "@/redux/store";

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: string;
  access: any[];
}

interface SubmoduleItem {
  _id: string;
  submodule: string;
  submodules_functionality: string[];
}

interface ModuleItem {
  _id: string;
  module: string;
  module_functionality: string[];
  access: SubmoduleItem[];
}

interface Role {
  _id: string;
  role: string;
  institution: {
    _id: string;
    inst_name: string;
  };
  module_manage: ModuleItem[]; 
}

interface ModuleAccess {
  moduleFunctionalities: Set<string>;
  submodules: {
    [key: string]: Set<string>;
  };
}

export default function RoleTable() {
  const router = useRouter();
  const dispatch = useDispatch<ThunkDispatch<RootState, void, AnyAction>>();
  const { theme } = useTheme();
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const roles = useAppSelector(selectRoles);
  const [showDeleteConfirmation, setShowDeleteConfirmation] =
    useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  const [expandedRoles, setExpandedRoles] = useState<{
    [key: string]: boolean;
  }>({});
  const [cookies, removeCookie] = useCookies(["token"]);
  const user = useAppSelector((state) => state.userSignIn.user);

  const [itemsPerPage, setItemsPerPage] = useState(5);

  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token: cookies.token }));
    }
  }, [cookies.token, dispatch]);

  useEffect(() => { }, [user]);

  const toggleExpand = (roleId: string) => {
    setExpandedRoles((prevExpandedRoles) => ({
      ...prevExpandedRoles,
      [roleId]: !prevExpandedRoles[roleId],
    }));
  };

  useEffect(() => {
    dispatch(fetchAllRoles());
  }, [dispatch]);

  useEffect(() => {
    if (roles.length > 0) {
      console.log("All Roles:", roles);
      roles.forEach((role, index) => {
        if (!role || typeof role.role !== "string") {
          console.error(`Invalid role at index ${index}:`, role);
        }
      });
    }
  }, [roles]);

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const filteredRoles =
    user?.user?.role.role === "super_admin"
      ? roles
      : roles.filter(
        (role) =>
          role.institution &&
          role.institution._id === user?.user?.institution?._id
      );

  const totalItems = filteredRoles.length;

  const canPerformAction = (moduleName: string, functionality: string) => {
    const moduleAccess = user?.user?.role?.module_manage?.find(
      (module: ModuleItem) => module.module === moduleName
    );
    return moduleAccess?.module_functionality?.includes(functionality) ?? false;
  };
  
  const canAddDegree = () => canPerformAction("Role Management", "role-add");
  const canEditDegree = () => canPerformAction("Role Management", "role-edit");
  const canDeleteDegree = () =>
    canPerformAction("Role Management", "role-delete");

  const handleButtonAdd = () => {
    if (canAddDegree()) {
      router.push("/role-management/role-add");
    }
  };

  const handleDelete = (id: string) => {
    setShowDeleteConfirmation(true);
    setUserToDelete(id);
  };

  const cancelDelete = () => {
    setShowDeleteConfirmation(false);
    setUserToDelete(null);
  };

  const confirmDelete = async () => {
    if (userToDelete) {
      try {
        const resultAction = await dispatch(deleteRole(userToDelete));

        if (deleteRole.fulfilled.match(resultAction)) {
          toast({
            title: "Success",
            description: "Role deleted successfully",
            style: {
              backgroundColor: "#399918",
              color: "#ffffff",
            },
          });
          setShowDeleteConfirmation(false);
          setUserToDelete(null);
          dispatch(fetchAllRoles());
        } else {
          toast({
            title: "Error",
            description: "An error occurred while deleting the role",
            variant: "destructive",
            duration: 1000,
            isClosable: true,
          } as any);
        }
      } catch (error) {
        console.error("Error deleting role:", error);
        toast({
          title: "Error",
          description: "An unexpected error occurred",
          variant: "destructive",
        });
      }
    }
  };

  const handleEdit = (id: string) => {
    if (user?.user?.role.role === "super_admin") {
      router.push(`/role-management/${id}`);
    } else if (user?.user?.role.role === "admin") {
      router.push(`/role-management/admin-role-management/${id}`);
    } else {
      console.log("Unauthorized to edit roles");
    }
  };

  const currentRoles = filteredRoles
    .filter((role) => {
      if (!role || typeof role.role !== "string") {
        console.error("Invalid role object:", role);
        return false;
      }
      return role.role.toLowerCase().includes(searchQuery.toLowerCase());
    })
    .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handleSearchInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1);
  };

  const handleItemsPerPageChange = (value: string) => {
    const newItemsPerPage =
      value === totalItems.toString() ? totalItems : Number(value);
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1);
  };

  const generatePageSizeOptions = (totalItems: number) => {
    const options = [5, 10, 20, 50, 100];
    const filteredOptions = options.filter((option) => option < totalItems);
    return Array.from(new Set([...filteredOptions, totalItems]));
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
  const renderSubTable = (role: Role) => {
    const allModules = roles.reduce<Record<string, ModuleAccess>>((acc, r : any) => {
      r.module_manage.forEach((moduleItem: ModuleItem) => {
          if (!acc[moduleItem.module]) {
              acc[moduleItem.module] = {
                  moduleFunctionalities: new Set(moduleItem.module_functionality),
                  submodules: {},
              };
          } else {
              moduleItem.module_functionality.forEach((func: string) =>
                  acc[moduleItem.module].moduleFunctionalities.add(func)
              );
          }
  
          moduleItem.access.forEach((submoduleItem: SubmoduleItem) => {
              if (!acc[moduleItem.module].submodules[submoduleItem.submodule]) {
                  acc[moduleItem.module].submodules[submoduleItem.submodule] = new Set(submoduleItem.submodules_functionality);
              } else {
                  submoduleItem.submodules_functionality.forEach((func: string) =>
                      acc[moduleItem.module].submodules[submoduleItem.submodule].add(func)
                  );
              }
          });
      });
      return acc;
  }, {});

    return (
      <div className="w-full bg-gray-100 p-4 rounded-lg shadow-md">
        <div className="max-h-96 overflow-y-auto">
          <div className="max-w-full">
            <Table className="w-full border-collapse bg-white rounded-lg shadow-lg">
              <TableHeader className="bg-[#6482AD]">
                <TableRow>
                  <TableHead className="w-1/12 border-r p-2 text-center text-white">
                    S.No
                  </TableHead>
                  <TableHead className="w-2/12 border-r p-2 text-left text-white">
                    Module Name
                  </TableHead>
                  <TableHead className="w-2/12 border-r p-2 text-left text-white">
                    Submodule
                  </TableHead>
                  <TableHead className="w-3/12 border-r p-2 text-left text-white">
                    Module Functionality
                  </TableHead>
                  <TableHead className="w-3/12 border-r p-2 text-left text-white">
                    Submodule Functionality
                  </TableHead>
                  <TableHead className="w-1/12 border-r p-2 text-center text-white">
                    Allowed
                  </TableHead>
                  <TableHead className="w-1/12 p-2 text-center text-white">
                    Not Allowed
                  </TableHead>
                </TableRow>
              </TableHeader>

              <TableBody className="divide-y divide-gray-300">
                {(() => {
                  let serialNumber = 1; 
                  let isNewModule = true;

                  return Object.entries(allModules).flatMap(
                    ([moduleName, moduleData]) => {
                      const roleModule = role.module_manage.find(
                        (m) => m.module === moduleName
                      );
                      const moduleRows = Array.from(
                        moduleData.moduleFunctionalities
                      ).map((func, funcIndex) => {
                        const borderTop =
                          funcIndex === 0 && isNewModule
                            ? "border-t border-gray-200"
                            : "";
                        isNewModule = false;

                        return (
                          <TableRow
                            key={`module-${moduleName}-func-${funcIndex}`}
                            className={`transition-colors ${borderTop} ${serialNumber % 2 === 0 ? "bg-gray-50" : "bg-white"
                              }`}
                          >
                            <TableCell className="w-1/12 border-r p-2 text-center">
                              {funcIndex === 0 ? serialNumber++ : ""}
                            </TableCell>
                            <TableCell className="w-2/12 border-r p-2 text-left">
                              {funcIndex === 0 ? moduleName : ""}
                            </TableCell>
                            <TableCell className="w-2/12 border-r p-2"></TableCell>
                            <TableCell className="w-3/12 border-r p-2 text-left">
                              {func}
                            </TableCell>
                            <TableCell className="w-3/12 border-r p-2"></TableCell>
                            <TableCell className="w-1/12 border-r p-2 text-center">
                              {roleModule &&
                                roleModule.module_functionality.includes(
                                  func
                                ) && (
                                  <Button
                                    variant="ghost"
                                    style={{ color: "#4CAF50" }}
                                  >
                                    <CheckCircle size={16} />
                                  </Button>
                                )}
                            </TableCell>
                            <TableCell className="w-1/12 p-2 text-center">
                              {!roleModule ||
                                !roleModule.module_functionality.includes(
                                  func
                                ) ? (
                                <Button
                                  variant="ghost"
                                  style={{ color: "#F44336" }}
                                >
                                  <XCircle size={16} />
                                </Button>
                              ) : null}
                            </TableCell>
                          </TableRow>
                        );
                      });

                      const submoduleRows = Object.entries(
                        moduleData.submodules
                      ).flatMap(([submoduleName, submoduleFuncs]) => {
                        const roleSubmodule = roleModule?.access.find(
                          (s) => s.submodule === submoduleName
                        );
                        return Array.from(submoduleFuncs).map(
                          (func, funcIndex) => {
                            return (
                              <TableRow
                                key={`submodule-${submoduleName}-func-${funcIndex}`}
                                className={`transition-colors ${serialNumber % 2 === 0
                                  ? "bg-gray-50"
                                  : "bg-white"
                                  }`}
                              >
                                <TableCell className="w-1/12 border-r p-2"></TableCell>{" "}
                                <TableCell className="w-2/12 border-r p-2"></TableCell>
                                <TableCell className="w-2/12 border-r p-2 text-left">
                                  {funcIndex === 0 ? submoduleName : ""}
                                </TableCell>
                                <TableCell className="w-3/12 border-r p-2"></TableCell>
                                <TableCell className="w-3/12 border-r p-2 text-left">
                                  {func}
                                </TableCell>
                                <TableCell className="w-1/12 border-r p-2 text-center">
                                  {roleSubmodule &&
                                    roleSubmodule.submodules_functionality.includes(
                                      func
                                    ) && (
                                      <Button
                                        variant="ghost"
                                        style={{ color: "#4CAF50" }}
                                      >
                                        <CheckCircle size={16} />
                                      </Button>
                                    )}
                                </TableCell>
                                <TableCell className="w-1/12 p-2 text-center">
                                  {!roleSubmodule ||
                                    !roleSubmodule.submodules_functionality.includes(
                                      func
                                    ) ? (
                                    <Button
                                      variant="ghost"
                                      style={{ color: "#F44336" }}
                                    >
                                      <XCircle size={16} />
                                    </Button>
                                  ) : null}
                                </TableCell>
                              </TableRow>
                            );
                          }
                        );
                      });

                      const gapRow = (
                        <TableRow key={`gap-${moduleName}`}>
                          <TableCell
                            colSpan={7}
                            className="bg-gray-200 h-4"
                          ></TableCell>
                        </TableRow>
                      );

                      return [...moduleRows, ...submoduleRows, gapRow];
                    }
                  );
                })()}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="relative flex flex-col " style={{ overflow: "hidden" }}>
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      ></div>
      <div className="flex-1 flex flex-col justify-center p-6 z-10">
        <div className="flex flex-col mb-6">
          <div className="flex flex-col lg:flex-row items-center justify-between mb-2">
            <div className="w-full md:w-1/4 lg:w-1/5">
              <Input
                type="text"
                placeholder="Search by degree..."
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
                Role Control Page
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
                  className="flex items-center px-5 py-1 text-white font-bold rounded-full shadow-lg border border-gray-300 dark:border-black bg-gradient-to-b  transition-all duration-200 relative"
                  onClick={handleButtonAdd}
                  style={{ backgroundColor: "#ff9c39" }}
                >
                  <AddButton />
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
          <div className="overflow-auto">
            <Table className="w-full">
              <TableCaption className="text-center font-semibold my-4">
                Role Information
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-1/4">Role</TableHead>
                  <TableHead className="w-1/4">Institution</TableHead>
                  <TableHead className="w-1/4">Available Modules</TableHead>
                  {(canDeleteDegree() || canEditDegree()) && (
                    <TableHead className="w-1/4">Action</TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {currentRoles.map((role) => (
                  <React.Fragment key={role._id}>
                    <TableRow className="hover:bg-gray-100 dark:hover:bg-gray-700">
                      <TableCell>{role.role}</TableCell>
                      <TableCell>{role?.institution?.inst_name}</TableCell>
                      <TableCell>
                        <Button
                          onClick={() => toggleExpand(role._id)}
                          className="flex items-center"
                        >
                          {expandedRoles[role._id] ? (
                            <>
                              Hide Modules <ChevronUp className="ml-2" />
                            </>
                          ) : (
                            <>
                              view Modules <ChevronDown className="ml-2" />
                            </>
                          )}
                        </Button>
                      </TableCell>
                      {(canDeleteDegree() || canEditDegree()) && (
                        <TableCell>
                          <div className="flex justify-center items-center space-x-4">
                            {canEditDegree() && (
                              <button
                                type="button"
                                onClick={() => handleEdit(role._id)}
                                className="flex items-center"
                                title="Edit"
                              >
                                <EditButton />
                              </button>
                            )}
                            {canDeleteDegree() && (
                              <button
                                type="button"
                                onClick={() => handleDelete(role._id)}
                                className="text-red-500 hover:text-red-700 flex items-center"
                                title="Delete"
                              >
                                <DeleteButton />
                              </button>
                            )}
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                    {expandedRoles[role._id] && (
                      <TableRow>
                        <TableCell colSpan={4}>
                          {renderSubTable(role as any)}
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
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

        <div className="mt-3">
          <div className="mt-3">
            <PaginationWithEllipsis
              currentPage={currentPage}
              totalPages={Math.ceil(totalItems / itemsPerPage)}
              onPageChange={paginate}
              itemsPerPage={itemsPerPage}
              onItemsPerPageChange={handleItemsPerPageChange}
              pageSizeOptions={pageSizeOptions}
              totalItems={totalItems}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
