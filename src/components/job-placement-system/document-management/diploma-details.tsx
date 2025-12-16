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
import { Download, FileText } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export default function DiplomaDetails() {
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

  // Extract HSLC details for the table
  const hslcDetails = filteredData.map((student: any) => ({
    graduationYear: student.educationalBackground.diploma.graduationYear,
    collegeName: student.educationalBackground.diploma.collegeName,
    marksheets: student.educationalBackground.diploma.marksheet,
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
      className="relative flex flex-col"
      style={{ minHeight: "86vh", overflow: "hidden" }}
    >
      <div className="flex-1 flex flex-col mt-5 p-6 z-10">
        <div className="flex flex-col mb-6 px-4 sm:px-6 lg:px-8">
          <h2 className="scroll-m-20 text-2xl sm:text-3xl font-semibold tracking-tight text-center mb-4">
            Diploma Details
          </h2>
          <Card className="mt-5">
            <CardContent>
              <Table className="mt-5 border-2 min-h-[50vh]">
                <TableHeader style={{ backgroundColor: "#6482ad" }}>
                  <TableHead
                    style={{
                      color: "black",
                      padding: "16px",
                      fontSize: "1.2rem",
                    }}
                  >
                    Graduation Year
                  </TableHead>
                  <TableHead
                    style={{
                      color: "black",
                      padding: "16px",
                      fontSize: "1.2rem",
                    }}
                  >
                    School Name
                  </TableHead>
                  <TableHead
                    style={{
                      color: "black",
                      padding: "16px",
                      fontSize: "1.2rem",
                    }}
                  >
                    Semester Marksheet
                  </TableHead>
                </TableHeader>
                <TableBody>
                  {hslcDetails.map((detail, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium p-4 text-lg">
                        {detail.graduationYear}
                      </TableCell>
                      <TableCell className="p-4 text-lg">
                        {detail.collegeName}
                      </TableCell>
                      <TableCell className="p-4 text-lg">
                        {detail.marksheets && detail.marksheets.length > 0
                          ? detail.marksheets.map((marksheet, idx) => (
                            <div key={idx} className="mb-2">
                              <p>Semester {idx + 1}</p>
                              {marksheet.semesterMarksheet ? (
                                <div>
                                  {marksheet.semesterMarksheet.endsWith(".pdf") ? (
                                    <div
                                      className="w-20 h-28 bg-gray-200 flex items-center justify-center cursor-pointer  hover:bg-gray-300"
                                      onClick={() => handleImageClick(marksheet.semesterMarksheet, `Semester_${idx + 1}_Marksheet.pdf`)}
                                    >
                                      <span className="text-xs text-center">view PDF </span>
                                    </div>
                                  ) : (
                                    <img
                                      src={marksheet.semesterMarksheet}
                                      alt={`Semester ${idx + 1} Marksheet`}
                                      className="max-w-[100px] h-auto cursor-pointer"
                                      onClick={() => handleImageClick(marksheet.semesterMarksheet)}
                                    />
                                  )}
                                </div>
                              ) : (
                                "No Document Available"
                              )}
                            </div>
                          ))
                          : "No Documents Available"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        className="max-w-[90vw] max-h-[80vh]"
      >
        <DialogContent className="h-full w-full flex flex-col">
          {selectedImage && (
            selectedImage.toLowerCase().endsWith('.pdf') ? (
              <iframe
                src={`https://docs.google.com/viewer?url=${encodeURIComponent(selectedImage)}&embedded=true`}
                title="PDF Viewer"
                width="100%"
                height="500px"
              />
            ) : (
              <img
                src={selectedImage}
                alt="Selected document"
                crossOrigin="anonymous"
                style={{ maxWidth: '100%', maxHeight: '500px', objectFit: 'contain' }}
              />

            )
          )}
          <Button onClick={handleDownload} variant="ghost">
            <Download className="mr-2" /> Download
          </Button>
        </DialogContent>

      </Dialog>
    </div>
  );
}
