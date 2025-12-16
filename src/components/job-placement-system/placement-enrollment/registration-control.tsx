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
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { PaginationWithEllipsis } from "@/components/ui/pagination";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  AddButton,
  Button,
  DeleteButton,
  EditButton,
} from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { fetchUsers } from "@/redux/slice/addUser/adduser";
import { useCookies } from "react-cookie";
import { Textarea } from "@/components/ui/textarea";
import { CircleCheck, CircleX, Ghost } from "lucide-react";
import {
  deletePlacementRegister,
  fetchPlacementData,
  setPlacementData,
  updatePlacementDirectorStatus,
  updateVerificationStatus,
} from "@/redux/slice/placementRegistration/placementRegistration";
import { TypedUseSelectorHook, useSelector } from "react-redux";

import { toast } from "@/components/ui/use-toast";
import { fetchAllRoles, selectRoles } from "@/redux/slice/role/role";
import { useRouter } from "next/navigation";
import { RootState } from "@/redux/store";

export default function PlacementEnrollmentControl() {
  const dispatch = useAppDispatch();
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState<boolean>(false);
  const [reason, setRejectDescription] = useState<string>("");
  const [selectedInfo, setSelectedInfo] = useState<any>(null);
  const [cookies, setCookie, removeCookie] = useCookies(["token"]);
  const user = useAppSelector((state) => state.userSignIn.user);
  const router = useRouter();

  const useTypedSelector: TypedUseSelectorHook<RootState> = useSelector;

  // Add these state variables
  const [coordinatorRoleId, setCoordinatorRoleId] = useState<string | null>(
    null
  );
  const [startRemovalTime, setStartRemovalTime] = useState<string | null>(null);
  const [endRemovalTime, setEndRemovalTime] = useState<string | null>(null);
  const [showActions, setShowActions] = useState<boolean>(false);

  const [directorRoleId, setDirectorRoleId] = useState<string | null>(null);
  const [directorStartTime, setDirectorStartTime] = useState<string | null>(
    null
  );
  const [directorEndTime, setDirectorEndTime] = useState<string | null>(null);
  const [showDirectorActions, setShowDirectorActions] =
    useState<boolean>(false);

  const roles = useAppSelector(selectRoles);
  const [isAchievementModalOpen, setIsAchievementModalOpen] =
    useState<boolean>(false);
  const [selectedAchievements, setSelectedAchievements] = useState<any[]>([]);
  const [isSocialMediaModalOpen, setIsSocialMediaModalOpen] =
    useState<boolean>(false);
  const [selectedSocialmedias, setSelectedSocialmedias] = useState<any[]>([]);

  const [isEducationalModalOpen, setIsEducationalModalOpen] =
    useState<boolean>(false);
  const [selectedEducation, setSelectedEducation] = useState<any>(null);

  const [
    isProfessionalExperienceModalOpen,
    setIsProfessionalExperienceModalOpen,
  ] = useState<boolean>(false);
  const [selectedInternships, setSelectedInternships] = useState<any[]>([]);
  const [
    isCertificationsCoursesModalOpen,
    setIsCertificationsCoursesModalOpen,
  ] = useState<boolean>(false);
  const [selectedCertifications, setSelectedCertifications] = useState<any[]>(
    []
  );
  const [selectedOnlineCourses, setSelectedOnlineCourses] = useState<any[]>([]);
  const [isProjectExecutionModalOpen, setIsProjectExecutionModalOpen] =
    useState<boolean>(false);
  const [selectedAcademicProjects, setSelectedAcademicProjects] = useState<
    any[]
  >([]);
  const [selectedPersonalProjects, setSelectedPersonalProjects] = useState<
    any[]
  >([]);

  const [showDeleteConfirmation, setShowDeleteConfirmation] =
    useState<boolean>(false);

  const [userToDelete, setUserToDelete] = useState<{
    id: string | null;
    name: string | null;
  }>({ id: null, name: null });

  const placementData = useTypedSelector((state) => state.placement.data);

  const [itemsPerPage, setItemsPerPage] = useState(5);

  const [filter, setFilter] = useState<"all" | "verify" | "reject" | "confirm">(
    "all"
  );

  const [gpaType, setGpaType] = useState("ug");
  const [gpaValue, setGpaValue] = useState("");

  useEffect(() => {
    dispatch(fetchAllRoles());
  }, [dispatch]);
  useEffect(() => {
    if (user && user.user && user.user.institution) {
      const institutionId = user.user.institution._id;

      if (Array.isArray(roles)) {
        const coordinatorRole = roles.find(
          (role) =>
            role.institution &&
            role.institution._id === institutionId &&
            role.role === "department_placement_coordinator"
        );

        const directorRole = roles.find(
          (role) =>
            role.institution &&
            role.institution._id === institutionId &&
            role.role === "hod"
        );

        if (coordinatorRole && coordinatorRole.removal_function?.length > 0) {
          const removeSubmodule = coordinatorRole.removal_function[0]; // assuming you want the first submodule
          setCoordinatorRoleId(coordinatorRole._id);
          // Accessing startRemovalTime and endRemovalTime from the removal_function array
          setStartRemovalTime(
            removeSubmodule.startRemovalTime?.toString() || null
          );
          setEndRemovalTime(removeSubmodule.endRemovalTime?.toString() || null);
        }
        if (directorRole && directorRole.removal_function?.length > 0) {
          const removeSubmodule = directorRole.removal_function[0]; // assuming you want the first submodule
          setDirectorRoleId(directorRole._id);
          // Accessing startRemovalTime and endRemovalTime from the removal_function array
          setDirectorStartTime(
            removeSubmodule.startRemovalTime?.toString() || null
          );
          setDirectorEndTime(
            removeSubmodule.endRemovalTime?.toString() || null
          );
        }
      }
    }
  }, [user, roles]);

  const handleDelete = (id: string, name: string) => {
    setShowDeleteConfirmation(true);
    setUserToDelete({ id, name });
  };
  const confirmDelete = async () => {
    if (userToDelete.id) {
      try {
        await dispatch(deletePlacementRegister(userToDelete.id)).unwrap();
        setShowDeleteConfirmation(false);
        toast({
          title: "Success",
          description: `Placement for ${userToDelete.name} deleted successfully`,
          status: "success",
          style: {
            backgroundColor: "#399918",
            color: "#ffffff",
          },
          duration: 3000,
          isClosable: true,
        } as any);
        setUserToDelete({ id: null, name: null });
        // Refresh the placement data after deletion
        dispatch(fetchPlacementData());
      } catch (error) {
        console.error("Error deleting placement:", error);
        toast({
          title: "Error",
          description: "Failed to delete placement",
          status: "error",
          duration: 3000,
          isClosable: true,
        } as any);
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteConfirmation(false);
    setUserToDelete({ id: null, name: null });
  };

  useEffect(() => {
    if (startRemovalTime && endRemovalTime) {
      const checkTime = () => {
        const startDateTime = new Date(startRemovalTime);
        const endDateTime = new Date(endRemovalTime);
        const currentDateTime = new Date();

        if (
          currentDateTime >= startDateTime &&
          currentDateTime <= endDateTime
        ) {
          setShowActions(true);
        } else {
          setShowActions(false);
        }
      };

      // Check immediately
      checkTime();

      // Set up an interval to check every minute
      const intervalId = setInterval(checkTime, 10000);

      // Clean up the interval on component unmount
      return () => clearInterval(intervalId);
    }
  }, [startRemovalTime, endRemovalTime]);

  useEffect(() => {
    if (directorStartTime && directorEndTime) {
      const checkTime = () => {
        const startDateTime = new Date(directorStartTime);
        const endDateTime = new Date(directorEndTime);
        const currentDateTime = new Date();

        if (
          currentDateTime >= startDateTime &&
          currentDateTime <= endDateTime
        ) {
          setShowDirectorActions(true);
        } else {
          setShowDirectorActions(false);
        }
      };

      // Check immediately
      checkTime();

      // Set up an interval to check every 10 seconds
      const intervalId = setInterval(checkTime, 10000);

      // Clean up the interval on component unmount
      return () => clearInterval(intervalId);
    }
  }, [directorStartTime, directorEndTime]);

  useEffect(() => {
    if (user) {
      dispatch(fetchPlacementData())
        .then((response: any) => {
          const allPlacementData = response.payload;
          const userInstitutionId = user.user.institution._id;

          //  Filter data based on the user's institution
          const filteredPlacementData = allPlacementData.filter(
            (student: any) => student.institution === userInstitutionId
          );

          // Dispatch an action to update Redux state with filtered data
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

  useEffect(() => {}, [user]);
  const openAchievementModal = (achievements: any[]) => {
    setSelectedAchievements(achievements);
    setIsAchievementModalOpen(true);
  };
  const closeAchievementModal = () => {
    setIsAchievementModalOpen(false);
    setSelectedAchievements([]);
  };

  const openSocialMediaModal = (socialMedias: any) => {
    setSelectedSocialmedias([socialMedias]);
    setIsSocialMediaModalOpen(true);
  };

  const closeSocialMediaModal = () => {
    setIsSocialMediaModalOpen(false);
    setSelectedSocialmedias([]);
  };

  const openEducationalModal = (education: any) => {
    setSelectedEducation(education);
    setIsEducationalModalOpen(true);
  };

  const closeEducationalModal = () => {
    setIsEducationalModalOpen(false);
    setSelectedEducation(null);
  };
  const openProfessionalExperienceModal = (internships: any[]) => {
    setSelectedInternships(internships);
    setIsProfessionalExperienceModalOpen(true);
  };

  const closeProfessionalExperienceModal = () => {
    setIsProfessionalExperienceModalOpen(false);
    setSelectedInternships([]);
  };

  const openCertificationsCoursesModal = (certificationsCourses: any) => {
    setSelectedCertifications(certificationsCourses.certifications);
    setSelectedOnlineCourses(certificationsCourses.onlineCourses);
    setIsCertificationsCoursesModalOpen(true);
  };

  const closeCertificationsCoursesModal = () => {
    setIsCertificationsCoursesModalOpen(false);
    setSelectedCertifications([]);
    setSelectedOnlineCourses([]);
  };

  const openProjectExecutionModal = (projectExecution: any) => {
    if (projectExecution) {
      setSelectedAcademicProjects(projectExecution.academicProjects || []);
      setSelectedPersonalProjects(projectExecution.personalProjects || []);
    } else {
      setSelectedAcademicProjects([]);
      setSelectedPersonalProjects([]);
    }
    setIsProjectExecutionModalOpen(true);
  };

  const closeProjectExecutionModal = () => {
    setIsProjectExecutionModalOpen(false);
    setSelectedAcademicProjects([]);
    setSelectedPersonalProjects([]);
  };

  const canPerformAction = (
    moduleName: string,
    submoduleName: string,
    functionality: string
  ) => {
    const moduleAccess = user?.user?.role?.module_manage?.find(
      (module: { module: string }) => module.module === moduleName
    );

    if (!moduleAccess) return false;

    const submoduleAccess = moduleAccess.access?.find(
      (access: { submodule: string }) => access.submodule === submoduleName
    );

    if (submoduleAccess) {
      return (
        submoduleAccess.submodules_functionality?.includes(functionality) ??
        false
      );
    }

    return moduleAccess.module_functionality?.includes(functionality) ?? false;
  };

  const canAddDegree = () =>
    canPerformAction(
      "Placement Registration",
      "Enrollment Management",
      "enrollment-add"
    );
  const canEditDegree = () =>
    canPerformAction(
      "Placement Registration",
      "Enrollment Management",
      "enrollment-edit"
    );
  const canDeleteDegree = () =>
    canPerformAction(
      "Placement Registration",
      "Enrollment Management",
      "enrollment-delete"
    );

  useEffect(() => {}, [user]);
  const handleButtonAdd = () => {
    if (canAddDegree()) {
      router.push(
        "/placement-registration/enrollment-management/enrollment-add"
      );
    }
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
  const handlePendingApproval = (info: any) => {
    dispatch(
      updateVerificationStatus({
        id: info._id,
        verification: "verify",
        reason: "",
        token: "",
      })
    )
      .then(() => {
        // Update local state
        const updatedPlacementData = placementData.map((item: { _id: any }) =>
          item._id === info._id ? { ...item, verification: "verify" } : item
        );
        dispatch(setPlacementData(updatedPlacementData as any));
        toast({
          title: "Success",
          description: "Verification status updated to verify successfully!",
          variant: "success",
          style: {
            backgroundColor: "#399918",
            color: "#ffffff",
          },
        } as any);
      })
      .catch((error: any) => {
        console.error("Error updating verification status:", error);
        toast({
          title: "Validation Error",
          description: error,
          variant: "destructive",
        });
      });
  };
  const handlePendingConfirm = (info: any) => {
    if (!showDirectorActions) {
      toast({
        title: "Action not allowed",
        description:
          "Confirmation is only allowed during specified time window.",
        variant: "destructive",
      });
      return;
    }
    dispatch(
      updatePlacementDirectorStatus({
        id: info._id,
        verification: "confirm",
        reason: "",
        token: "",
      })
    )
      .then(() => {
        // Update local state
        const updatedPlacementData = placementData.map((item: { _id: any }) =>
          item._id === info._id ? { ...item, verification: "confirm" } : item
        );
        dispatch(setPlacementData(updatedPlacementData as any));
        toast({
          title: "Success",
          description: "Verification status updated to confirm successfully!",
          variant: "success",
          style: {
            backgroundColor: "#399918",
            color: "#ffffff",
          },
        } as any);
      })
      .catch((error: any) => {
        console.error("Error updating verification status:", error);
        toast({
          title: "Validation Error",
          description: error,
          variant: "destructive",
        });
      });
  };

  const handleRejection = (info: any) => {
    setSelectedInfo(info);
    setRejectDialogOpen(true);
  };

  const handleRejectionConfirm = () => {
    if (selectedInfo) {
      dispatch(
        updateVerificationStatus({
          id: selectedInfo._id,
          verification: "reject",
          reason: reason,
          token: "",
        })
      )
        .then(() => {
          toast({
            title: "Application Rejected",
            description: "The application has been successfully reject.",
            variant: "success",
            style: {
              backgroundColor: "#399918",
              color: "#ffffff",
            },
          } as any);
        })
        .catch((error: any) => {
          toast({
            title: "Error",
            description: "Failed to reject the application. Please try again.",
            variant: "destructive",
          });
        });
    }
    setRejectDialogOpen(false);
    setRejectDescription("");
    setSelectedInfo(null);
  };
  const handleEdit = (id: string) => {
    router.push(`/placement-registration/enrollment-management/${id}`);
  };
  const userRole = user?.user?.role?.role;
  const userDepartment = user?.user?.department;
  const userDegree = user?.user?.degree;
  const userInstitution = user?.user?.institution?._id;

  let filteredData = placementData;

  if (userRole === "admin") {
    filteredData = placementData.filter(
      (info: { institution: any }) => info.institution === userInstitution
    );
  } else if (userRole === "student") {
    filteredData = placementData.filter(
      (info) =>
        info.email === user.user.email &&
        info.firstName === user.user.firstName &&
        info.lastName === user.user.lastName
    );
  }
  if (filter !== "all") {
    filteredData = filteredData.filter(
      (info: { verification: string }) => info.verification === filter
    );
  }
  const filterByGPA = (data: any[]) => {
    if (!gpaValue) return data;

    return data.filter((info: { educationalBackground: any }) => {
      const educationalBackground = info.educationalBackground;
      if (!educationalBackground) return false;

      if (gpaType === "ug") {
        const ugGPA = educationalBackground.undergraduate?.currentGpaPercentage;
        return ugGPA && parseFloat(ugGPA) >= parseFloat(gpaValue);
      } else if (gpaType === "pg") {
        const pgGPA = educationalBackground.postgraduate?.currentGpaPercentage;
        return pgGPA && parseFloat(pgGPA) >= parseFloat(gpaValue);
      }
      return false;
    });
  };

  const filteredPlacementData = filterByGPA(filteredData).filter(
    (info: { fullName: string; firstName: any; lastName: any }) => {
      const fullName = info.fullName || `${info.firstName} ${info.lastName}`;
      return fullName.toLowerCase().includes(searchQuery.toLowerCase());
    }
  );

  const paginatedData = filteredPlacementData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalItems = filteredPlacementData.length;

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
        <div className="flex flex-col mb-6 px-4 sm:px-6 lg:px-8">
          <div className="flex-grow flex justify-center">
            <h2
              className="scroll-m-20 text-2xl font-semibold tracking-tight text-center p-4 relative"
              style={{
                color: "#6482AD",
                borderBottom: "3px solid #405189", // Underline with a bold border
                letterSpacing: "0.1em", // Increased letter spacing for a modern look
                textTransform: "uppercase", // Make the text uppercase for emphasis
              }}
            >
              Students Enrollment Control Page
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
          {/* )} */}
          <div className="flex flex-col sm:flex-row mt-2 items-center justify-between space-y-4 sm:space-y-0">
            <div className="w-full sm:w-1/3 md:w-1/4 lg:w-1/5">
              <Input
                type="text"
                placeholder="Search by first name..."
                value={searchQuery}
                onChange={handleSearchInputChange}
                className="border px-2 py-1 rounded-md w-full focus:outline-none"
                style={{ borderColor: "#39aecf" }}
              />
            </div>

            {userRole === "department_placement_coordinator" && (
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
                <select
                  value={filter}
                  onChange={(e) =>
                    setFilter(e.target.value as "all" | "verify" | "reject")
                  }
                  className="p-2 border rounded"
                >
                  <option value="all">All</option>
                  <option value="verify">Verified</option>
                  <option value="reject">Rejected</option>
                </select>
                <select
                  value={gpaType}
                  onChange={(e) => setGpaType(e.target.value)}
                  className="p-2 border rounded"
                >
                  <option value="ug">UG GPA</option>
                  <option value="pg">PG GPA</option>
                </select>
                <Input
                  type="number"
                  placeholder="Min GPA"
                  value={gpaValue}
                  onChange={(e) => setGpaValue(e.target.value)}
                  className="w-24 p-2 border rounded"
                  min="0"
                  max="10"
                  step="0.01"
                />
              </div>
            )}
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

          <div className="w-full border-b border-gray-600 mt-4"></div>
        </div>
        <Card
          className="shadow-xl mx-auto bg-white rounded-lg overflow-x-auto"
          style={{ width: "100%", boxShadow: "0px 4px 8px grey" }}
        >
          <div className="p-6 bg-gray-100 rounded-md shadow-md">
            <h2 className="text-lg mb-2 font-bold">
              What the Registration Control is about?
            </h2>
            <div className="text-sm text-justify">
              <i>
                Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua.
                {userRole === "department_placement_coordinator" && (
                  <ul className="list-disc ml-4 mt-2">
                    <li>
                      Sed ut perspiciatis unde omnis iste natus error sit
                      voluptatem accusantium doloremque laudantium, totam rem
                      aperiam, eaque ipsa quae ab illo inventore veritatis et
                      quasi architecto beatae vitae dicta sunt explicabo.
                    </li>
                    <li>
                      Nemo enim ipsam voluptatem quia voluptas sit aspernatur
                      aut odit aut fugit, sed quia consequuntur magni dolores
                      eos qui ratione.
                    </li>
                    <li>
                      Ut enim ad minima veniam, quis nostrum exercitationem
                      ullam corporis suscipit laboriosam, nisi ut aliquid ex ea
                      commodi consequatur.
                    </li>
                  </ul>
                )}
              </i>
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table className="table table-striped table-bordered shadow-xl w-full overflow-x-auto">
              <TableCaption className="text-center font-semibold my-4">
                Placement Information
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead
                    rowSpan={2}
                    className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                    style={{ background: "#6482ad" }}
                  >
                    Name
                  </TableHead>
                  <TableHead
                    rowSpan={2}
                    className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                    style={{ background: "#6482ad" }}
                  >
                    Email
                  </TableHead>
                  <TableHead
                    rowSpan={2}
                    className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                    style={{ background: "#6482ad" }}
                  >
                    Gender
                  </TableHead>
                  <TableHead
                    rowSpan={2}
                    className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                    style={{ background: "#6482ad" }}
                  >
                    Phone
                  </TableHead>
                  <TableHead
                    rowSpan={2}
                    className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                    style={{ background: "#6482ad" }}
                  >
                    Address
                  </TableHead>
                  <TableHead
                    rowSpan={2}
                    className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                    style={{ background: "#6482ad" }}
                  >
                    Achievements
                  </TableHead>
                  <TableHead
                    rowSpan={2}
                    className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                    style={{ background: "#6482ad" }}
                  >
                    Social Medias
                  </TableHead>
                  <TableHead
                    rowSpan={2}
                    className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                    style={{ background: "#6482ad" }}
                  >
                    Educational Background
                  </TableHead>
                  <TableHead
                    rowSpan={2}
                    className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                    style={{ background: "#6482ad" }}
                  >
                    Professional Experience
                  </TableHead>
                  <TableHead
                    rowSpan={2}
                    className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                    style={{ background: "#6482ad" }}
                  >
                    Certificate & Online courses
                  </TableHead>
                  <TableHead
                    rowSpan={2}
                    className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                    style={{ background: "#6482ad" }}
                  >
                    Project Execution
                  </TableHead>
                  {userRole === "department_placement_coordinator" &&
                    showActions && (
                      <TableHead
                        rowSpan={2}
                        className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                        style={{ background: "#6482ad" }}
                      >
                        Verify
                      </TableHead>
                    )}
                  {userRole === "hod" && showDirectorActions && (
                    <TableHead
                      rowSpan={2}
                      className="sticky top-0 text-center px-2 py-2 border text-white w-1/4"
                      style={{ background: "#6482ad" }}
                    >
                      Confirmed
                    </TableHead>
                  )}

                  {(canDeleteDegree() || canEditDegree()) && (
                    <TableHead
                      className="sticky top-0 text-center px-2 py-4 border text-white w-1/4"
                      style={{ background: "#6482ad" }}
                    >
                      Action
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedData.map(
                  (
                    info: {
                      fullName: any;
                      firstName: any;
                      lastName: any;
                      email:
                        | string
                        | number
                        | bigint
                        | boolean
                        | React.ReactElement<
                            any,
                            string | React.JSXElementConstructor<any>
                          >
                        | Iterable<React.ReactNode>
                        | React.ReactPortal
                        | Promise<React.AwaitedReactNode>
                        | null
                        | undefined;
                      gender:
                        | string
                        | number
                        | bigint
                        | boolean
                        | React.ReactElement<
                            any,
                            string | React.JSXElementConstructor<any>
                          >
                        | Iterable<React.ReactNode>
                        | React.ReactPortal
                        | Promise<React.AwaitedReactNode>
                        | null
                        | undefined;
                      phone:
                        | string
                        | number
                        | bigint
                        | boolean
                        | React.ReactElement<
                            any,
                            string | React.JSXElementConstructor<any>
                          >
                        | Iterable<React.ReactNode>
                        | React.ReactPortal
                        | Promise<React.AwaitedReactNode>
                        | null
                        | undefined;
                      address:
                        | string
                        | number
                        | bigint
                        | boolean
                        | React.ReactElement<
                            any,
                            string | React.JSXElementConstructor<any>
                          >
                        | Iterable<React.ReactNode>
                        | React.ReactPortal
                        | Promise<React.AwaitedReactNode>
                        | null
                        | undefined;
                      achievements: any[];
                      socialMedias: any;
                      educationalBackground: any;
                      professionalExperience: { internships: any[] };
                      certificationsCourses: any;
                      projectExecution: any;
                      verification: string;
                      _id: string;
                    },
                    index: React.Key | null | undefined
                  ) => (
                    <TableRow key={index} className="hover:bg-light">
                      <TableCell className="p-2 border font-semibold text-center">
                        {info.fullName || `${info.firstName} ${info.lastName}`}
                      </TableCell>
                      <TableCell className="p-2 border font-semibold text-center">
                        {info.email}
                      </TableCell>
                      <TableCell className="p-2 border font-semibold text-center">
                        {info.gender}
                      </TableCell>
                      <TableCell className="p-2 border font-semibold text-center">
                        {info.phone}
                      </TableCell>
                      <TableCell className="p-2 border font-semibold text-center">
                        {info.address}
                      </TableCell>
                      <TableCell className="p-2 border font-semibold text-center">
                        <Dialog
                          isOpen={isAchievementModalOpen}
                          onDismiss={closeAchievementModal}
                          {...({} as any)}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              onClick={() =>
                                openAchievementModal(info.achievements)
                              }
                            >
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="w-full max-w-[90vw] sm:max-w-[600px] md:max-w-[725px] h-[75vh] flex flex-col bg-[#FFF1DB] rounded-lg overflow-hidden shadow-lg">
                            <DialogHeader>
                              <DialogTitle className="font-bold text-xl mb-2">
                                Achievements
                              </DialogTitle>
                              <DialogDescription className="text-sm">
                                Details of the achievements are listed below.
                              </DialogDescription>
                            </DialogHeader>
                            <div
                              className="flex-grow overflow-y-auto scrollbar-hide"
                              style={{
                                msOverflowStyle: "none",
                                scrollbarWidth: "none",
                              }}
                            >
                              <div className="p-6 ">
                                {selectedAchievements.map(
                                  (achievement, index) => (
                                    <div
                                      key={index}
                                      className="mb-6 last:mb-0 bg-white rounded-lg border-2 border-[#D4BDAC] overflow-hidden"
                                    >
                                      <div className="bg-[#D4BDAC] rounded-t-lg px-4 py-2">
                                        <Label
                                          htmlFor={`name-${index}`}
                                          className="font-semibold text-[#536493]"
                                        >
                                          {achievement.name}
                                        </Label>
                                      </div>
                                      <div className="bg-white rounded-b-lg px-4 py-3 border-2 border-[#D4BDAC]">
                                        <div className="grid grid-cols-3 gap-2 text-sm">
                                          <Label
                                            htmlFor={`heldOn-${index}`}
                                            className="text-[#536493] font-medium"
                                          >
                                            Held on:
                                          </Label>
                                          <div
                                            id={`heldOn-${index}`}
                                            className="col-span-2"
                                          >
                                            {new Date(
                                              achievement.heldOn
                                            ).toLocaleDateString()}
                                          </div>
                                          <Label
                                            htmlFor={`type-${index}`}
                                            className="text-[#536493] font-medium"
                                          >
                                            Type:
                                          </Label>
                                          <div
                                            id={`type-${index}`}
                                            className="col-span-2"
                                          >
                                            {achievement.type}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                      <TableCell className="px-4 py-2 border font-semibold text-center">
                        <Dialog
                          isOpen={isSocialMediaModalOpen}
                          onDismiss={closeSocialMediaModal}
                          {...({} as any)}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              onClick={() =>
                                openSocialMediaModal(info.socialMedias)
                              }
                            >
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="w-full max-w-[90vw] sm:max-w-[600px] md:max-w-[725px] h-[75vh] flex flex-col bg-[#FFF1DB] rounded-lg overflow-hidden shadow-lg">
                            <DialogHeader>
                              <DialogTitle className="font-bold text-xl mb-2">
                                Social Medias
                              </DialogTitle>
                              <DialogDescription className="text-sm">
                                Details of the Social Medias are listed below.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="p-6">
                              {selectedSocialmedias.map(
                                (socialMedias, index) => (
                                  <div
                                    key={index}
                                    className="mb-6 last:mb-0 bg-white rounded-lg border-2 border-[#D4BDAC] overflow-hidden"
                                  >
                                    <div className="bg-[#D4BDAC] px-4 py-2">
                                      <h4 className="font-semibold text-[#536493]">
                                        Social Media Links
                                      </h4>
                                    </div>
                                    <div className="px-4 py-3">
                                      <div className="grid gap-3 text-sm">
                                        <div className="grid grid-cols-3 items-center">
                                          <Label
                                            htmlFor={`github-${index}`}
                                            className="text-[#536493] font-medium"
                                          >
                                            Github URL:
                                          </Label>
                                          <div
                                            id={`github-${index}`}
                                            className="col-span-2 truncate"
                                          >
                                            {socialMedias.gitHubUrl}
                                          </div>
                                        </div>
                                        <div className="grid grid-cols-3 items-center">
                                          <Label
                                            htmlFor={`personalweb-${index}`}
                                            className="text-[#536493] font-medium"
                                          >
                                            Personal Website:
                                          </Label>
                                          <div
                                            id={`personalweb-${index}`}
                                            className="col-span-2 truncate"
                                          >
                                            {socialMedias.personalWebsiteUrl}
                                          </div>
                                        </div>
                                        <div className="grid grid-cols-3 items-center">
                                          <Label
                                            htmlFor={`linkedin-${index}`}
                                            className="text-[#536493] font-medium"
                                          >
                                            LinkedIn Profile:
                                          </Label>
                                          <div
                                            id={`linkedin-${index}`}
                                            className="col-span-2 truncate"
                                          >
                                            {socialMedias.linkedInProfileUrl}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )
                              )}
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                      <TableCell className="p-2 border font-semibold text-center">
                        <Dialog
                          isOpen={isEducationalModalOpen}
                          onDismiss={closeEducationalModal}
                          {...({} as any)}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              onClick={() =>
                                openEducationalModal(info.educationalBackground)
                              }
                            >
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="w-full max-w-[90vw] sm:max-w-[600px] md:max-w-[725px] h-[75vh] flex flex-col bg-[#FFF1DB] rounded-lg overflow-hidden shadow-lg">
                            <DialogHeader className="px-6 py-4 flex-shrink-0">
                              <DialogTitle className="font-bold text-xl mb-2">
                                Educational Background
                              </DialogTitle>
                              <DialogDescription className="text-sm">
                                Details of the educational background are listed
                                below.
                              </DialogDescription>
                            </DialogHeader>
                            <div
                              className="flex-grow overflow-y-auto scrollbar-hide"
                              style={{
                                msOverflowStyle: "none",
                                scrollbarWidth: "none",
                              }}
                            >
                              <div className="p-6">
                                {selectedEducation && (
                                  <>
                                    <div className="mb-6">
                                      <div className="bg-[#D4BDAC] rounded-t-lg px-4 py-2">
                                        <Label className="font-semibold text-[#536493]">
                                          Undergraduate Details
                                        </Label>
                                      </div>
                                      <div className="bg-white rounded-b-lg px-4 py-3 border-2 border-[#D4BDAC]">
                                        <div className="grid grid-cols-3 gap-2 text-sm">
                                          <Label className="text-[#536493] font-medium">
                                            College Name:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.undergraduate
                                                ?.collegeName
                                            }
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            Degree:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.undergraduate
                                                ?.degree
                                            }
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            Department:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.undergraduate
                                                ?.department
                                            }
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            Graduation Year:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.undergraduate
                                                ?.graduationYear
                                            }
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            GPA:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.undergraduate
                                                ?.currentGpaPercentage
                                            }
                                          </div>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="mb-6">
                                      <div className="bg-[#D4BDAC] rounded-t-lg px-4 py-2">
                                        <Label className="font-semibold text-[#536493]">
                                          Postgraduate Details
                                        </Label>
                                      </div>
                                      <div className="bg-white rounded-b-lg px-4 py-3 border-2 border-[#D4BDAC]">
                                        <div className="grid grid-cols-3 gap-2 text-sm">
                                          <Label className="text-[#536493] font-medium">
                                            College Name:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.postgraduate
                                                ?.collegeName
                                            }
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            Degree:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.postgraduate
                                                ?.degree
                                            }
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            Department:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.postgraduate
                                                ?.department
                                            }
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            Graduation Year:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.postgraduate
                                                ?.graduationYear
                                            }
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            GPA:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.postgraduate
                                                ?.currentGpaPercentage
                                            }
                                          </div>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="mb-6">
                                      <div className="bg-[#D4BDAC] rounded-t-lg px-4 py-2">
                                        <Label className="font-semibold text-[#536493]">
                                          HSLC
                                        </Label>
                                      </div>
                                      <div className="bg-white rounded-b-lg px-4 py-3 border-2 border-[#D4BDAC]">
                                        <div className="grid grid-cols-3 gap-2 text-sm">
                                          <Label className="text-[#536493] font-medium">
                                            School Name:
                                          </Label>
                                          <div className="col-span-2">
                                            {selectedEducation.hslc?.schoolName}
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            Year of Passing:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.hslc
                                                ?.yearOfPassing
                                            }
                                          </div>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="mb-6">
                                      <div className="bg-[#D4BDAC] rounded-t-lg px-4 py-2">
                                        <Label className="font-semibold text-[#536493]">
                                          SSLC
                                        </Label>
                                      </div>
                                      <div className="bg-white rounded-b-lg px-4 py-3 border-2 border-[#D4BDAC]">
                                        <div className="grid grid-cols-3 gap-2 text-sm">
                                          <Label className="text-[#536493] font-medium">
                                            School Name:
                                          </Label>
                                          <div className="col-span-2">
                                            {selectedEducation.sslc?.schoolName}
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            Year of Passing:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.sslc
                                                ?.yearOfPassing
                                            }
                                          </div>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="mb-6">
                                      <div className="bg-[#D4BDAC] rounded-t-lg px-4 py-2">
                                        <Label className="font-semibold text-[#536493]">
                                          Diploma
                                        </Label>
                                      </div>
                                      <div className="bg-white rounded-b-lg px-4 py-3 border-2 border-[#D4BDAC]">
                                        <div className="grid grid-cols-3 gap-2 text-sm">
                                          <Label className="text-[#536493] font-medium">
                                            College Name:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.diploma
                                                ?.collegeName
                                            }
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            Degree:
                                          </Label>
                                          <div className="col-span-2">
                                            {selectedEducation.diploma?.degree}
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            Department:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.diploma
                                                ?.department
                                            }
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            Graduation Year:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.diploma
                                                ?.graduationYear
                                            }
                                          </div>
                                          <Label className="text-[#536493] font-medium">
                                            GPA:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              selectedEducation.diploma
                                                ?.currentGpaPercentage
                                            }
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                      <TableCell className="p-2 border font-semibold text-center">
                        <Dialog
                          isOpen={isProfessionalExperienceModalOpen}
                          onDismiss={closeProfessionalExperienceModal}
                          {...({} as any)}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              onClick={() =>
                                openProfessionalExperienceModal(
                                  info.professionalExperience.internships
                                )
                              }
                            >
                              View
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="w-full max-w-[90vw] sm:max-w-[600px] md:max-w-[725px] h-[75vh] flex flex-col bg-[#FFF1DB] rounded-lg overflow-hidden shadow-lg">
                            <DialogHeader className="px-6 py-4 flex-shrink-0">
                              <DialogTitle className="font-bold text-xl mb-2">
                                Professional Experience
                              </DialogTitle>
                              <DialogDescription className="text-sm">
                                Details of the professional experience are
                                listed below.
                              </DialogDescription>
                            </DialogHeader>
                            <div
                              className="flex-grow overflow-y-auto scrollbar-hide"
                              style={{
                                msOverflowStyle: "none",
                                scrollbarWidth: "none",
                              }}
                            >
                              <div className="p-6">
                                {selectedInternships.map(
                                  (internship, index) => (
                                    <div key={index} className="mb-6">
                                      <div className="bg-[#D4BDAC] rounded-t-lg px-4 py-2">
                                        <Label className="font-semibold text-[#536493]">
                                          Internship {index + 1}
                                        </Label>
                                      </div>
                                      <div className="bg-white rounded-b-lg px-4 py-3 border-2 border-[#D4BDAC]">
                                        <div className="grid grid-cols-3 gap-2 text-sm">
                                          <Label className="text-[#536493] font-medium">
                                            Job Title:
                                          </Label>
                                          <div className="col-span-2">
                                            {internship.jobTitle}
                                          </div>

                                          <Label className="text-[#536493] font-medium">
                                            Company Name:
                                          </Label>
                                          <div className="col-span-2">
                                            {internship.companyName}
                                          </div>

                                          <Label className="text-[#536493] font-medium">
                                            Location:
                                          </Label>
                                          <div className="col-span-2">
                                            {internship.location}
                                          </div>

                                          <Label className="text-[#536493] font-medium">
                                            Start Date:
                                          </Label>
                                          <div className="col-span-2">
                                            {new Date(
                                              internship.startDate
                                            ).toLocaleDateString()}
                                          </div>

                                          <Label className="text-[#536493] font-medium">
                                            End Date:
                                          </Label>
                                          <div className="col-span-2">
                                            {new Date(
                                              internship.endDate
                                            ).toLocaleDateString()}
                                          </div>

                                          <Label className="text-[#536493] font-medium">
                                            Responsibilities & Achievements:
                                          </Label>
                                          <div className="col-span-2">
                                            {
                                              internship.responsibilitiesAchievements
                                            }
                                          </div>

                                          <Label className="text-[#536493] font-medium">
                                            Projects Worked On:
                                          </Label>
                                          <div className="col-span-2">
                                            {internship.projectsWorkedOn}
                                          </div>
                                        </div>
                                      </div>
                                    </div>
                                  )
                                )}
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                      <TableCell className="px-4 py-2 border font-semibold text-center">
                        <Dialog
                          isOpen={isCertificationsCoursesModalOpen}
                          onDismiss={closeCertificationsCoursesModal}
                          {...({} as any)}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              onClick={() =>
                                openCertificationsCoursesModal(
                                  info.certificationsCourses
                                )
                              }
                            >
                              view
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="w-full max-w-[90vw] sm:max-w-[600px] md:max-w-[725px] h-[75vh] flex flex-col bg-[#FFF1DB] rounded-lg overflow-hidden shadow-lg">
                            <DialogHeader className="px-6 py-4 flex-shrink-0">
                              <DialogTitle className="font-bold text-xl mb-2">
                                Certifications and Online Courses
                              </DialogTitle>
                              <DialogDescription className="text-sm">
                                Details of the certifications and online courses
                                are listed below.
                              </DialogDescription>
                            </DialogHeader>
                            <div
                              className="flex-grow overflow-y-auto scrollbar-hide"
                              style={{
                                msOverflowStyle: "none",
                                scrollbarWidth: "none",
                              }}
                            >
                              <div className="p-6">
                                <div className="mb-6">
                                  <div className="bg-[#D4BDAC] rounded-t-lg px-4 py-2">
                                    <Label className="font-semibold text-[#536493]">
                                      Certifications
                                    </Label>
                                  </div>
                                  <div className="bg-white rounded-b-lg px-4 py-3 border-2 border-[#D4BDAC]">
                                    {selectedCertifications.map(
                                      (certification, index) => (
                                        <div
                                          key={index}
                                          className="mb-4 last:mb-0"
                                        >
                                          <div className="grid grid-cols-3 gap-2 text-sm">
                                            <Label className="text-[#536493] font-medium">
                                              Certification Name:
                                            </Label>
                                            <div className="col-span-2">
                                              {certification.certificationName}
                                            </div>

                                            <Label className="text-[#536493] font-medium">
                                              Issuing Organization:
                                            </Label>
                                            <div className="col-span-2">
                                              {
                                                certification.issuingOrganization
                                              }
                                            </div>

                                            <Label className="text-[#536493] font-medium">
                                              Start Date:
                                            </Label>
                                            <div className="col-span-2">
                                              {new Date(
                                                certification.startDate
                                              ).toLocaleDateString()}
                                            </div>

                                            <Label className="text-[#536493] font-medium">
                                              End Date:
                                            </Label>
                                            <div className="col-span-2">
                                              {new Date(
                                                certification.endDate
                                              ).toLocaleDateString()}
                                            </div>
                                          </div>
                                        </div>
                                      )
                                    )}
                                  </div>
                                </div>

                                <div className="mb-6">
                                  <div className="bg-[#D4BDAC] rounded-t-lg px-4 py-2">
                                    <Label className="font-semibold text-[#536493]">
                                      Online Courses
                                    </Label>
                                  </div>
                                  <div className="bg-white rounded-b-lg px-4 py-3 border-2 border-[#D4BDAC]">
                                    {selectedOnlineCourses.map(
                                      (course, index) => (
                                        <div
                                          key={index}
                                          className="mb-4 last:mb-0"
                                        >
                                          <div className="grid grid-cols-3 gap-2 text-sm">
                                            <Label className="text-[#536493] font-medium">
                                              Course Name:
                                            </Label>
                                            <div className="col-span-2">
                                              {course.courseName}
                                            </div>

                                            <Label className="text-[#536493] font-medium">
                                              Platform:
                                            </Label>
                                            <div className="col-span-2">
                                              {course.platform}
                                            </div>

                                            <Label className="text-[#536493] font-medium">
                                              Start Date:
                                            </Label>
                                            <div className="col-span-2">
                                              {new Date(
                                                course.startDate
                                              ).toLocaleDateString()}
                                            </div>

                                            <Label className="text-[#536493] font-medium">
                                              End Date:
                                            </Label>
                                            <div className="col-span-2">
                                              {new Date(
                                                course.endDate
                                              ).toLocaleDateString()}
                                            </div>
                                          </div>
                                        </div>
                                      )
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                      <TableCell className="p-2 border font-semibold text-center">
                        <Dialog
                          isOpen={isProjectExecutionModalOpen}
                          onDismiss={closeProjectExecutionModal}
                          {...({} as any)}
                        >
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              onClick={() =>
                                openProjectExecutionModal(info.projectExecution)
                              }
                            >
                              View
                            </Button>
                          </DialogTrigger>

                          {/* <DialogContent className="sm:max-w-[725px] h-[75vh] flex flex-col bg-[#FFF1DB] rounded-lg overflow-hidden shadow-lg"> */}
                          <DialogContent className="w-full max-w-[90vw] sm:max-w-[600px] md:max-w-[725px] h-[75vh] flex flex-col bg-[#FFF1DB] rounded-lg overflow-hidden shadow-lg">
                            <DialogHeader className="px-6 py-4 flex-shrink-0">
                              <DialogTitle className="font-bold text-xl mb-2">
                                Project Execution
                              </DialogTitle>
                              <DialogDescription className="text-sm">
                                Details of the projects are listed below.
                              </DialogDescription>
                            </DialogHeader>
                            <div
                              className="flex-grow overflow-y-auto scrollbar-hide"
                              style={{
                                msOverflowStyle: "none",
                                scrollbarWidth: "none",
                              }}
                            >
                              <div className="p-6">
                                <div className="mb-6">
                                  <div className="bg-[#D4BDAC] rounded-t-lg px-4 py-2">
                                    <Label className="font-semibold text-[#536493]">
                                      Academic Projects
                                    </Label>
                                  </div>
                                  <div className="bg-white rounded-b-lg px-4 py-3 border-2 border-[#D4BDAC]">
                                    {selectedAcademicProjects.map(
                                      (project, index) => (
                                        <div
                                          key={index}
                                          className="mb-4 last:mb-0"
                                        >
                                          <h4 className="font-medium text-[#536493] mb-2">
                                            Project {index + 1}
                                          </h4>
                                          <div className="grid grid-cols-3 gap-2 text-sm">
                                            <Label className="text-[#536493] font-medium">
                                              Title:
                                            </Label>
                                            <div className="col-span-2">
                                              {project.projectTitle}
                                            </div>

                                            <Label className="text-[#536493] font-medium">
                                              Description:
                                            </Label>
                                            <div className="col-span-2">
                                              {project.description}
                                            </div>

                                            <Label className="text-[#536493] font-medium">
                                              Technologies Used:
                                            </Label>
                                            <div className="col-span-2">
                                              {project.technologiesUsed.join(
                                                ", "
                                              )}
                                            </div>

                                            <Label className="text-[#536493] font-medium">
                                              Single or Group:
                                            </Label>
                                            <div className="col-span-2">
                                              {project.singleOrGroup}
                                            </div>

                                            <Label className="text-[#536493] font-medium">
                                              Duration:
                                            </Label>
                                            <div className="col-span-2">
                                              {project.duration} months
                                            </div>

                                            <Label className="text-[#536493] font-medium">
                                              GitHub URL:
                                            </Label>
                                            <div className="col-span-2">
                                              {project.gitHubUrl}
                                            </div>
                                          </div>
                                        </div>
                                      )
                                    )}
                                  </div>
                                </div>

                                <div className="mb-6">
                                  <div className="bg-[#D4BDAC] rounded-t-lg px-4 py-2">
                                    <Label className="font-semibold text-[#536493]">
                                      Personal Projects
                                    </Label>
                                  </div>
                                  <div className="bg-white rounded-b-lg px-4 py-3 border-2 border-[#D4BDAC]">
                                    {selectedPersonalProjects.length > 0 ? (
                                      selectedPersonalProjects.map(
                                        (project, index) => (
                                          <div
                                            key={index}
                                            className="mb-4 last:mb-0"
                                          >
                                            <h4 className="font-medium text-[#536493] mb-2">
                                              Project {index + 1}
                                            </h4>
                                            <div className="grid grid-cols-3 gap-2 text-sm">
                                              <Label className="text-[#536493] font-medium">
                                                Title:
                                              </Label>
                                              <div className="col-span-2">
                                                {project.projectTitle}
                                              </div>

                                              <Label className="text-[#536493] font-medium">
                                                Description:
                                              </Label>
                                              <div className="col-span-2">
                                                {project.description}
                                              </div>

                                              <Label className="text-[#536493] font-medium">
                                                Technologies Used:
                                              </Label>
                                              <div className="col-span-2">
                                                {project.technologiesUsed.join(
                                                  ", "
                                                )}
                                              </div>

                                              <Label className="text-[#536493] font-medium">
                                                Single or Group:
                                              </Label>
                                              <div className="col-span-2">
                                                {project.singleOrGroup}
                                              </div>

                                              <Label className="text-[#536493] font-medium">
                                                Duration:
                                              </Label>
                                              <div className="col-span-2">
                                                {project.duration} months
                                              </div>

                                              <Label className="text-[#536493] font-medium">
                                                GitHub URL:
                                              </Label>
                                              <div className="col-span-2">
                                                {project.gitHubUrl}
                                              </div>
                                            </div>
                                          </div>
                                        )
                                      )
                                    ) : (
                                      <p className="text-sm text-gray-500">
                                        No personal projects available
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>

                      {userRole === "department_placement_coordinator" &&
                        showActions && (
                          <TableCell className="p-2 border font-semibold text-center">
                            <div className="flex space-x-2">
                              <Button
                                variant={Ghost as any}
                                onClick={() => handlePendingApproval(info)}
                                className="text-green-500 hover:text-green-700"
                                // disabled={info.verification === "verify" }\
                                disabled={
                                  info.verification === "verify" ||
                                  info.verification === "confirm"
                                }
                              >
                                <CircleCheck />
                              </Button>
                              <Button
                                variant={Ghost as any}
                                onClick={() => handleRejection(info)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <CircleX />
                              </Button>
                            </div>
                          </TableCell>
                        )}

                      {userRole === "hod" && showDirectorActions && (
                        <TableCell className="p-2 border font-semibold text-center">
                          <div className="flex space-x-2">
                            <Button
                              variant={Ghost as any}
                              onClick={() => handlePendingConfirm(info)}
                              className="text-green-500 hover:text-green-700"
                              disabled={info.verification === "confirm"}
                            >
                              <CircleCheck />
                            </Button>
                            <Button
                              variant={Ghost as any}
                              onClick={() => handleRejection(info)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <CircleX />
                            </Button>
                          </div>
                        </TableCell>
                      )}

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
                                onClick={() =>
                                  handleDelete(
                                    info._id,
                                    info.fullName ||
                                      `${info.firstName} ${info.lastName}`
                                  )
                                }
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
                  )
                )}
              </TableBody>
            </Table>
          </div>

          {showDeleteConfirmation && (
            <div className="fixed inset-0 flex items-center justify-center backdrop-blur-md">
              <Card className="p-4 rounded shadow-md">
                <CardContent>
                  <h2 className="text-lg font-semibold">Confirm Deletion</h2>
                  <p>
                    Are you sure you want to delete the {userToDelete.name}?
                  </p>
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
        </Card>

        <div className="mt-auto py-2">
          <div className="mt-3">
            <PaginationWithEllipsis
              currentPage={currentPage}
              totalPages={Math.ceil(
                filteredPlacementData.length / itemsPerPage
              )}
              onPageChange={paginate}
              itemsPerPage={itemsPerPage} // Make sure this is a number
              onItemsPerPageChange={handleItemsPerPageChange}
              pageSizeOptions={pageSizeOptions}
              totalItems={totalItems}
            />
          </div>
        </div>
        <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Reject Application</DialogTitle>
              <DialogDescription>
                Provide a reason for rejection.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="description" className="text-right">
                  Description:
                </Label>
                <br />
                <Textarea
                  className="mb-2 col-span-4"
                  id="description"
                  value={reason}
                  onChange={(e) => setRejectDescription(e.target.value)}
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleRejectionConfirm}>Submit</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
