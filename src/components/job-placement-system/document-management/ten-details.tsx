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
import { Download, SkipBack } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
 
export default function TenthDetails() {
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
    yearOfPassing: student.educationalBackground.sslc.yearOfPassing,
    schoolName: student.educationalBackground.sslc.schoolName,
    tenthMarksheet: student.educationalBackground.sslc.tenthMarksheet,
  }));
 
  const handleImageClick = (imageUrl) => {
    setSelectedImage(imageUrl);
    setIsDialogOpen(true);
  };
 
  const handleDownload = () => {
    // Add logic to download the selected image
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
              SSLC (Tenth) Details
            </h2>
          </div>
 
          <p className="text-center text-gray-600  mb-6">
            Here you can find the details of your SSLC (Tenth) academic records,
            including your year of passing, school name, and associated
            marksheet.
          </p>
 
          <Card className="mt-5 shadow-md rounded-lg overflow-hidden">
            <CardContent className="p-4">
              <Table className="border-2 border-gray-300 w-full">
                <TableHeader style={{ backgroundColor: "#6482ad" }}>
                  {/* <TableRow> */}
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
                      Year of Passing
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
                      School Name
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
                      Marksheet
                    </TableHead>
                  {/* </TableRow> */}
                </TableHeader>
                <TableBody>
                  {hslcDetails.map((detail, index) => (
                    <TableRow key={index}>
                      <TableCell
                        className="p-4 text-base text-center text-gray-700"
                        style={{
                          backgroundColor: "#f7fafc",
                          borderRight: "1px solid #e2e8f0",
                        }}
                      >
                        {detail.yearOfPassing}
                      </TableCell>
                      <TableCell
                        className="p-4 text-base text-center text-gray-700"
                        style={{
                          backgroundColor: "#f7fafc",
                          borderRight: "1px solid #e2e8f0",
                        }}
                      >
                        {detail.schoolName}
                      </TableCell>
                      <TableCell
                        className="p-4 text-base text-center text-gray-700"
                        style={{ backgroundColor: "#f7fafc" }}
                      >
                        {detail.tenthMarksheet ? (
                          <img
                            src={detail.tenthMarksheet}
                            alt="Tenth Marksheet"
                            className="max-w-[100px] h-auto cursor-pointer"
                            onClick={() =>
                              handleImageClick(detail.tenthMarksheet)
                            }
                          />
                        ) : (
                          "No Marksheet Available"
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
 
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">
              Additional Information:
            </h3>
            <p className="text-gray-600">
              Your SSLC details are important for your academic records. If you
              need to update or correct any information, please contact the
              school's administration office. Ensure that your records are up to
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
          {selectedImage && (
            <img
              src={selectedImage}
              alt="Tenth Marksheet"
              className="max-h-[90%] mx-auto"
            />
          )}
          <div className="flex-grow-0 flex-shrink-0 border-t px-4 py-2 flex justify-end">
            <Button onClick={handleDownload} variant="ghost">
              <Download className="mr-2" /> Download
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}