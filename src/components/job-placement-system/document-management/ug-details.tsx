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
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { Button } from "@/components/ui/button";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { fetchUsers } from "@/redux/slice/addUser/adduser";
import { useCookies } from "react-cookie";
import {
  fetchPlacementData,
  setPlacementData,
} from "@/redux/slice/placementRegistration/placementRegistration";
import { fetchAllRoles, selectRoles } from "@/redux/slice/role/role";
import { Download, FileText, SkipBack } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function UgDetails() {
  const dispatch = useAppDispatch();
  const [cookies, setCookie, removeCookie] = useCookies(["token"]);
  const user = useAppSelector((state) => state.userSignIn.user);
  const [coordinatorRoleId, setCoordinatorRoleId] = useState<string | null>(
    null
  );
  const [startRemovalTime, setStartRemovalTime] = useState<string | null>(null);
  const [endRemovalTime, setEndRemovalTime] = useState<string | null>(null);
  const [showActions, setShowActions] = useState<boolean>(false);
  const roles = useAppSelector(selectRoles);
  const placementData = useAppSelector((state) => state.placement.data);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const [selectedFileName, setSelectedFileName] = useState("");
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

        if (coordinatorRole) {
          setCoordinatorRoleId(coordinatorRole._id);
          setStartRemovalTime(coordinatorRole.startRemovalTime);
          setEndRemovalTime(coordinatorRole.endRemovalTime);
        } else {
          setCoordinatorRoleId(null);
          setStartRemovalTime(null);
          setEndRemovalTime(null);
        }
      }
    }
  }, [user, roles]);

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
    if (user) {
      dispatch(fetchPlacementData())
        .then((response: any) => {
          const allPlacementData = response.payload;
          const userInstitutionId = user.user.institution._id;

          // Filter data based on the user's institution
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

  const userRole = user?.user?.role?.role;
  const userInstitution = user?.user?.institution._id;

  let filteredData = placementData;

  if (userRole === "admin") {
    filteredData = placementData.filter(
      (info) => info.institution === userInstitution
    );
  } else if (userRole === "student") {
    filteredData = placementData.filter(
      (info) =>
        info.email === user.user.email &&
        info.firstName === user.user.firstName &&
        info.lastName === user.user.lastName
    );
  }

  // Extract UG details for the table
  const ugDetails = filteredData.map((student: any) => ({
    graduationYear: student.educationalBackground.undergraduate.graduationYear,
    collegeName: student.educationalBackground.undergraduate.collegeName,
    marksheets: student.educationalBackground.undergraduate.marksheet,
  }));

  const handleImageClick = (documentUrl, fileName = "") => {
    setSelectedImage(documentUrl);
    setSelectedFileName(fileName);
    setIsDialogOpen(true);
  };
  const handleDownload = () => {
    if (selectedImage) {
      fetch(selectedImage)
        .then((response) => response.blob())
        .then((blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement("a");
          link.href = url;
          link.download =
            selectedFileName || selectedImage.split("/").pop() || "document";
          document.body.appendChild(link);
          link.click();
          window.URL.revokeObjectURL(url);
          document.body.removeChild(link);
        })
        .catch((error) => {
          console.error("Error downloading the file:", error);
          // Optionally, show an error message to the user
        });
    }
    setIsDialogOpen(false);
  };
  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedImage(null);
  };

  return (
    <div
      className="relative flex flex-col justify-center items-center bg-gray-100"
      style={{ minHeight: "86vh", overflow: "hidden", padding: "20px" }}
    >
      <div className="flex-1 flex flex-col mt-5 p-6 z-10 w-full max-w-6xl">
        <div className="flex flex-col mb-6 px-2 sm:px-4 lg:px-6">
          <div className="flex items-center mb-4">
            <button
              onClick={() => window.history.back()}
              className="flex items-center text-gray-700 hover:text-gray-900 focus:outline-none"
            >
              <SkipBack className="mr-2" /> Back
            </button>
            <h2
              className="scroll-m-20 text-xl font-semibold tracking-tight text-center mb-4 flex-grow"

            >
              UG (Undergraduate) Details
            </h2>
          </div>

          <p className="text-center text-gray-600  mb-6">
            Here you can find the details of your UG (Undergraduate) academic records,
            including your Semester, Graduation Year, College Name, and Semester Marksheet.
          </p>


          <Card className="mt-5 shadow-md rounded-lg overflow-hidden">
            <CardContent className="p-4">
              <Table className="border-2 border-gray-300 w-full">
                <TableHeader style={{ backgroundColor: "#6482ad" }}>
                  <TableHead
                    style={{
                      color: "white",
                      padding: "12px",
                      fontSize: "1.1rem",
                      textAlign: "center",
                      borderRight: "1px solid #e2e8f0",
                    }}
                    className="no-hover"
                  >
                    Semester
                  </TableHead>
                  <TableHead
                    style={{
                      color: "white",
                      padding: "12px",
                      fontSize: "1.1rem",
                      textAlign: "center",
                      borderRight: "1px solid #e2e8f0",
                    }}
                    className="no-hover"
                  >
                    Graduation Year
                  </TableHead>
                  <TableHead
                    style={{
                      color: "white",
                      padding: "12px",
                      fontSize: "1.1rem",
                      textAlign: "center",
                      borderRight: "1px solid #e2e8f0",
                    }}
                    className="no-hover"
                  >
                    College Name
                  </TableHead>
                  <TableHead
                    style={{
                      color: "white",
                      padding: "12px",
                      fontSize: "1.1rem",
                      textAlign: "center",
                    }}
                    className="no-hover"
                  >
                    Semester Marksheet
                  </TableHead>
                </TableHeader>
                <TableBody>
                  {ugDetails.map((detail, index) =>
                    detail.marksheets && detail.marksheets.length > 0 ? (
                      detail.marksheets.map((marksheet, idx) => (
                        <TableRow key={`${index}-${idx}`}>
                          <TableCell
                            className="p-4 text-base text-center text-gray-700"
                            style={{
                              backgroundColor: "#f7fafc",
                              borderRight: "1px solid #e2e8f0",
                            }}
                          >
                            Semester {idx + 1}
                          </TableCell>
                          <TableCell
                            className="p-4 text-base text-center text-gray-700"
                            style={{
                              backgroundColor: "#f7fafc",
                              borderRight: "1px solid #e2e8f0",
                            }}
                          >
                            {detail.graduationYear}
                          </TableCell>
                          <TableCell
                            className="p-4 text-base text-center text-gray-700"
                            style={{
                              backgroundColor: "#f7fafc",
                              borderRight: "1px solid #e2e8f0",
                            }}
                          >
                            {detail.collegeName}
                          </TableCell>
                          <TableCell
                            className="p-4 text-base text-center text-gray-700"
                            style={{ backgroundColor: "#f7fafc" }}
                          >
                            {marksheet.semesterMarksheet ? (
                              marksheet.semesterMarksheet.endsWith(".pdf") ? (
                                <div
                                  className="w-20 h-28 bg-gray-200 flex items-center justify-center cursor-pointer hover:bg-gray-300"
                                  onClick={() =>
                                    handleImageClick(
                                      marksheet.semesterMarksheet,
                                      `Semester_${idx + 1}_Marksheet.pdf`
                                    )
                                  }
                                >
                                  <span className="text-xs text-center">
                                    view PDF
                                  </span>
                                </div>
                              ) : (
                                <img
                                  src={marksheet.semesterMarksheet}
                                  alt={`Semester ${idx + 1} Marksheet`}
                                  className="max-w-[100px] h-auto cursor-pointer"
                                  onClick={() =>
                                    handleImageClick(
                                      marksheet.semesterMarksheet
                                    )
                                  }
                                />
                              )
                            ) : (
                              "No Document Available"
                            )}
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow key={index}>
                        <TableCell className="font-medium p-4 text-lg">
                          N/A
                        </TableCell>
                        <TableCell className="p-4 text-lg">
                          {detail.graduationYear}
                        </TableCell>
                        <TableCell className="p-4 text-lg">
                          {detail.collegeName}
                        </TableCell>
                        <TableCell className="p-4 text-lg">
                          No Documents Available
                        </TableCell>
                      </TableRow>
                    )
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              Additional Information:
            </h3>
            <p className="text-gray-600">
              Your UG details are important for your academic records. If you
              need to update or correct any information, please contact the
              College's administration office. Ensure that your records are up to
              date before proceeding with any further education or career
              applications.
            </p>
          </div>
        </div>
      </div>

      <Dialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        className="max-w-[90vw] max-h-[80vh]"
      >
        <DialogContent className="h-full w-full flex flex-col">
          {selectedImage &&
            (selectedImage.toLowerCase().endsWith(".pdf") ? (
              <iframe
                src={`https://docs.google.com/viewer?url=${encodeURIComponent(
                  selectedImage
                )}&embedded=true`}
                title="PDF Viewer"
                width="100%"
                height="500px"
              />
            ) : (
              <img
                src={selectedImage}
                alt="Selected document"
                crossOrigin="anonymous"
                style={{
                  maxWidth: "100%",
                  maxHeight: "500px",
                  objectFit: "contain",
                }}
              />
            ))}
          <Button onClick={handleDownload} variant="ghost">
            <Download className="mr-2" /> Download
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}