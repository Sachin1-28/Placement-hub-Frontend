"use client";
import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Award,
  School,
  Building2,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { Button } from "@/components/ui/button";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { fetchUsers } from "@/redux/slice/addUser/adduser";
import { useCookies } from "react-cookie";
import {
  fetchPlacementData,
  setPlacementData,
  updateVerificationStatus,
} from "@/redux/slice/placementRegistration/placementRegistration";
import { fetchAllRoles, selectRoles } from "@/redux/slice/role/role";
import { useRouter } from "next/navigation";

export default function PlacementEnrollmentDocument() {
  const dispatch = useAppDispatch();
  const router = useRouter(); // Initialize useRouter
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
  const userInstitution = user?.user?.institution?._id;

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

  useEffect(() => {
    if (filteredData.length > 0) {
      filteredData.forEach((student: any) => {});
    }
  }, [filteredData]);

  // Helper function to determine if educational details should be displayed
  const shouldDisplayCard = (marksheets: any[]) => {
    return marksheets.length > 0;
  };

  // Adjusted data for rendering
  const educationLevels = [
    {
      title: "PG",
      fullForm: "Postgraduate Details",
      icon: Award,
      description:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
      route: "/job-placement-system/document-management/pg-details",
      condition: filteredData.some((student) =>
        shouldDisplayCard(student.educationalBackground.postgraduate.marksheet)
      ),
    },
    {
      title: "UG",
      fullForm: "Undergraduate Details",
      icon: GraduationCap,
      description:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
      route: "/job-placement-system/document-management/ug-details", // Define the route for each level
      condition: filteredData.some((student) =>
        shouldDisplayCard(student.educationalBackground.undergraduate.marksheet)
      ),
    },
    {
      title: "Diploma",
      fullForm: "Diploma Details",
      icon: Building2,
      description:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
      route: "/job-placement-system/document-management/diploma-details", // Define the route for each level
      condition: filteredData.some((student) =>
        shouldDisplayCard(student.educationalBackground.diploma.marksheet)
      ),
    },
    {
      title: "HSLC",
      fullForm: "HSLC Details",
      icon: BookOpen,
      description:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
      route: "/job-placement-system/document-management/twelfth-details", // Define the route for each level
      condition: filteredData.some(
        (student) => student.educationalBackground.hslc.twelfthMarksheet
      ),
    },
    {
      title: "SSLC",
      fullForm: "SSLC Details",
      icon: School,
      description:
        "Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
      route: "/job-placement-system/document-management/tenth-details", // Define the route for each level
      condition: filteredData.some(
        (student) => student.educationalBackground.sslc.tenthMarksheet
      ),
    },
  ];

  const handleViewClick = (route: string) => {
    router.push(route); // Navigate to the specified route
  };

  return (
    <Card className="flex flex-col min-h-screen bg-[#DEDEDE]">
      <CardHeader>
        <CardTitle className="text-center text-2xl">
          <h2
            className="scroll-m-20 text-xl font-semibold tracking-tight px-4 py-2 mb-4 sm:mb-0"
            style={{
              backgroundColor: "#6482AD",
              color: "#ffffff",
              borderRadius: "8px",
              textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)",
            }}
          >
            Students Placement Enrollment Document Details
          </h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="flex flex-wrap justify-center gap-6 mt-6 max-w-5xl mx-auto">
          {educationLevels.map((level, index) => {
            if (!level.condition) return null;

            return (
              <Card
                key={index}
                className={`w-full sm:w-[480px] h-[220px] bg-white bg-opacity-80 shadow-lg flex flex-col justify-between ${
                  index === educationLevels.length - 1 ? "mb-8" : "mb-6"
                }`}
                style={{ background: "#F1EEDC" }}
              >
                <CardContent className="pt-6">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 flex items-center justify-center">
                      <level.icon
                        className="h-10 w-10 text-gray-500"
                        style={{ color: "#86A7FC" }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-bold text-gray-900">
                        {level.title}
                      </h3>
                      <p className="text-sm text-gray-500 truncate mb-3">
                        {level.fullForm}
                      </p>
                      <p className="text-sm text-gray-500 italic">
                        {level.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    variant="ghost"
                    className="w-full justify-between"
                    onClick={() => handleViewClick(level.route)}
                  >
                    View
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
