import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import {
  Bell,
  CircleUser,
  FolderOpen,
  GitCommitVertical,
  Menu,
  Search,
  ShieldHalf,
  Edit,
  FolderSymlink,
  ChevronLeft,
  ChevronDown,
  ChevronRight,
  Ghost,
  TextCursor,
  Move3d,
  Sun,
  Moon,
  MoonIcon,
  SunDim,
  SunMoon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useCookies } from "react-cookie";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import axios from "axios";
import { SidebarButtons } from "./sidebar-buttons";
import { forgotPassword } from "@/redux/slice/resetPassword/resetpassword";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { fetchUsers } from "@/redux/slice/addUser/adduser";
import { useSelector } from "react-redux";
import { fetchAllRoles, selectRoles } from "@/redux/slice/role/role";
import NextBreadcrumb from "./breadCrumbs";
import { useTheme } from "next-themes";
import { ThemeProvider } from "./ui/theme-provider";
// import { ThemeProvider } from "./ui/theme-provider";

interface SidebarProps {
  children: React.ReactNode;
}

export function Sidebar({ children }: SidebarProps) {
  const [cookies, setCookie, removeCookie] = useCookies(["token"]);
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.userSignIn.user);
  const users = useAppSelector((state) => state.userAccess.users);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [token, setToken] = useState<string | undefined>(cookies.token);
  const [loading, setLoading] = useState(true);
  const [expandedSubmodule, setExpandedSubmodule] = useState<string | null>(
    null
  );
  const [sidebarWidth, setSidebarWidth] = useState(0);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [studentRoleId, setStudentRoleId] = useState<string | null>(null);
  const [coordinatorRoleId, setCoordinatorRoleId] = useState<string | null>(
    null
  );

  const roles = useAppSelector(selectRoles);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 0
  );
  const router = useRouter();
  const currentUser = useSelector((state) => state.userSignIn.user);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const { theme, setTheme } = useTheme();
  // wanna
  const backgroundColor = theme === "light" ? "url('/bgx3.jpg')" : "#020617";
  const tabbackgroundColor = theme === "light" ? "#f3f4f6" : "#374151";
  const shadelightModeColor = "rgba(64, 81, 137, 0.55)"; // #405189 with opacity 55%
  const shadedarkModeColor = "rgba(31, 41, 55, 0.60)"; // #1f2937 with opacity 55%
  const secondbackgroundColor = theme === "light" ? "#e2e8f0" : "#374151";
  const thirdbackgroundColor = theme === "light" ? "#edf2f7" : "#374151";
  const fourthbackgroundColor = theme === "light" ? "#f7fafc" : "#374151";
  const themeBackgroundColor = theme === "light" ? "#8EACCD" : "#1f2937";
  const [buttonAnimation, setButtonAnimation] = useState({});
  const [sidebarAnimation, setSidebarAnimation] = useState({});
  const [chevronAnimation, setChevronAnimation] = useState({ opacity: 0 }); // Initialize opacity

  // Trigger animations when sidebarOpen changes
  useEffect(() => {
    if (sidebarOpen) {
      // Sidebar opening animation
      setSidebarAnimation({
        transition: "margin-left 0.9s ease-out",
        marginLeft: `${sidebarWidth}px`,
      });
      setChevronAnimation({
        transition: "transform 0.6s ease-out, opacity 0.6s ease-out",
        opacity: 1, // Fully visible
        transform: "rotate(0deg)", // Chevron is straight when sidebar is open
      });
    } else {
      // Sidebar closing animation
      setSidebarAnimation({
        transition: "margin-left 0.6s ease-out",
        marginLeft: "0",
      });
      setChevronAnimation({
        transition: "transform 0.6s ease-out, opacity 0.6s ease-out",
        opacity: 0, // Fade out
        transform: "rotate(180deg)", // Chevron rotates when closing
      });
    }
  }, [sidebarOpen, sidebarWidth]);

  const [backdropOpacity, setBackdropOpacity] = useState(0);
  const [backdropVisible, setBackdropVisible] = useState(false);

  // Manage backdrop opacity and visibility based on sidebar state
  useEffect(() => {
    if (sidebarOpen) {
      setBackdropVisible(true); // Show backdrop
      setTimeout(() => {
        setBackdropOpacity(1); // Fade in
      }, 0); // Timeout to trigger transition
    } else {
      setBackdropOpacity(0); // Fade out
      setTimeout(() => {
        setBackdropVisible(false); // Hide backdrop after fade out
      }, 300); // Match duration of opacity transition
    }
  }, [sidebarOpen]);

  const shadeBackgroundColor =
    theme === "light" ? shadelightModeColor : shadedarkModeColor;

  const updateSidebarWidth = () => {
    if (sidebarRef.current && windowWidth >= 426) {
      const width = sidebarRef.current.offsetWidth;
      setSidebarWidth(width);
    } else {
      setSidebarWidth(0);
    }
  };

  useEffect(() => {
    dispatch(fetchAllRoles());
  }, [dispatch]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (sidebarOpen) {
      updateSidebarWidth();
    } else {
      setSidebarWidth(0);
    }
  }, [sidebarOpen, expandedModule, expandedSubmodule, windowWidth]);

  const handleLogout = () => {
    // Remove cookie
    removeCookie("token", { path: "/" });

    // Clear authentication state
    setToken(undefined);
    dispatch(resetSignIn());

    // Redirect to homepage and ensure route history is replaced
    router.replace("/");
  };

  useEffect(() => {
    if (!token) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token })).then(() => setLoading(false));
    }
  }, [token, dispatch]);

  useEffect(() => {
    if (user && user.user && user.user.firstName) {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (
      user &&
      user.user &&
      user.user.institution &&
      user.user.institution._id
    ) {
      dispatch(fetchUsers({ institutionId: user.user.institution._id }));
    }
  }, [dispatch, user]);

  useEffect(() => {
    const filteredRoles = users.filter(
      (u) => u.institution && u.institution._id === user?.user?.institution?._id
    );
    setFilteredUsers(filteredRoles);
  }, [users, user]);

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value;
    setSearchQuery(query);

    if (query.length > 0) {
      const filtered = filteredUsers.filter(
        (u) =>
          u.firstName.toLowerCase().includes(query.toLowerCase()) ||
          u.lastName.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredUsers(filtered);
    } else {
      setFilteredUsers(
        users.filter(
          (u) =>
            u.institution && u.institution._id === user?.user?.institution?._id
        )
      );
    }
  };

  const handleForgotPassword = async () => {
    try {
      const response = await dispatch(
        forgotPassword({ email: user.user.email })
      ).unwrap();
      alert("Password reset link sent to your email");
    } catch (error) {
      console.error("Error sending forgot password request:", error);
      alert("Failed to send forgot password.");
    }
  };

  const handleSettings = async () => {
    try {
      router.push("/settings");
    } catch (e) {
      alert("router not found");
    }
  };

  const handleModuleClick = (module: string) => {
    setExpandedModule((prevModule) => (prevModule === module ? null : module));
    setTimeout(updateSidebarWidth, 0);
  };

  const handleSubmoduleClick = (submodule: string) => {
    setExpandedSubmodule((prevSubmodule) =>
      prevSubmodule === submodule ? null : submodule
    );
    setTimeout(updateSidebarWidth, 0);
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  const handleImageUpload = async () => {
    if (selectedImage && user && user.user && user.user.id) {
      const formData = new FormData();
      formData.append("image", selectedImage);

      try {
        const response = await axios.post(
          `http://localhost:5335/update/profile/${user.user.id}`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${token}`,
            },
          }
        );
      } catch (error) {
        console.error("Error uploading image:", error);
        alert("Failed to upload image.");
      }
    }
  };

  useEffect(() => {
    if (!token) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token }))
        .then((response) => {
          const userData = response.payload.user;

          if (userData && userData.institution) {
            const institutionId = userData.institution._id;
            console.log("Institution ID:", institutionId);

            if (Array.isArray(roles)) {
              // Filter roles for the user's institution and find the student role
              const studentRole = roles.find(
                (role) =>
                  role.institution &&
                  role.institution._id === institutionId &&
                  role.role === "student"
              );

              if (studentRole) {
                console.log("Student Role ID:", studentRole._id);
                // You can store this ID in state or use it as needed
                setStudentRoleId(studentRole._id);
              } else {
                console.log("No student role found for this institution");
                setStudentRoleId(null);
              }
            } else {
              console.error("Roles data is missing or not an array.");
            }
          } else {
            console.error(
              "User data or institution data is incomplete:",
              userData
            );
          }

          setLoading(false);
        })
        .catch((error) => {
          console.error("Error verifying user:", error);
          setLoading(false);
        });
    }
  }, [token, dispatch, roles]);

  useEffect(() => {
    if (!token) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token }))
        .then((response) => {
          const userData = response.payload.user;

          if (userData && userData.institution) {
            const institutionId = userData.institution._id;
            console.log("Institution ID:", institutionId);

            if (Array.isArray(roles)) {
              // Filter roles for the user's institution and find the student role
              const coordinatorRole = roles.find(
                (role) =>
                  role.institution &&
                  role.institution._id === institutionId &&
                  role.role === "department_placement_coordinator"
              );

              if (coordinatorRole) {
                console.log("Student Role ID:", coordinatorRole._id);
                // You can store this ID in state or use it as needed
                setCoordinatorRoleId(coordinatorRole._id);
              } else {
                console.log("No student role found for this institution");
                setCoordinatorRoleId(null);
              }
            } else {
              console.error("Roles data is missing or not an array.");
            }
          } else {
            console.error(
              "User data or institution data is incomplete:",
              userData
            );
          }

          setLoading(false);
        })
        .catch((error) => {
          console.error("Error verifying user:", error);
          setLoading(false);
        });
    }
  }, [token, dispatch, roles]);

  const handleUserClick = (userId: string) => {
    const foundUser = users.find((user) => user._id === userId);
    if (foundUser && foundUser.role && foundUser.role.role === "student") {
      router.push(`/user/${userId}`);
    } else {
      router.push(`/staff/${userId}`);
    }
    setSearchQuery("");
    setFilteredUsers([]);
  };

  const handleStudentAccess = () => {
    if (studentRoleId) {
      router.push(`/role-management/access-student-edit/${studentRoleId}`);
    } else {
      console.error("Student Role ID is not available");
      // Optionally, you can show an error message to the user
    }
  };

  const handleCoordinatorAccess = () => {
    if (coordinatorRoleId) {
      router.push(
        `/role-management/access-coordinator-edit/${coordinatorRoleId}`
      );
    } else {
      console.error("Student Role ID is not available");
      // Optionally, you can show an error message to the user
    }
  };

  const userHasRole = (roles: string[]) => {
    return (
      currentUser &&
      currentUser.user &&
      currentUser.user.role &&
      roles.includes(currentUser.user.role.role)
    );
  };

  const generateSidebarItems = () => {
    if (!user || !user?.user || !user?.user?.role?.module_manage) {
      return null;
    }

    const filterFunctionality = (name: string) => {
      return !/-(add|edit|delete)$/.test(name.toLowerCase());
    };

    return user?.user?.role?.module_manage.map((moduleItem, index) => {
      const isModuleExpanded = expandedModule === moduleItem.module;
      const isSubmoduleExpanded = expandedSubmodule === moduleItem.submodule;

      const transitionDuration = "1000ms";
      const easeFunction = "ease-in-out";

      return (
        <div key={index} className="mb-2">
          {/* Module */}
          <button
            onClick={() => handleModuleClick(moduleItem.module)}
            className="w-full text-left flex items-center justify-between px-2 py-1.5 rounded-lg shadow-sm hover:bg-gray-200"
            style={{
              backgroundColor: tabbackgroundColor,
              borderLeft: "4px solid #5B99C2", // Blue border for module
            }}
          >
            <div className="relative w-full">
              <SidebarButtons
                icon={FolderOpen}
                className="w-full font-medium text-sm"
                tooltip={moduleItem?.module}
                iconSize={14}
                iconCircleColor="#5B99C2" // Blue outer circle for module icon
              >
                {moduleItem?.module}
              </SidebarButtons>
              {/* Torchlight Effect */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "50%",
                  height: "100%",
                  background:
                    "linear-gradient(to right, rgba(100, 130, 210, 0.1), transparent)",
                  pointerEvents: "none",
                  zIndex: 1,
                }}
              />
            </div>
            {isModuleExpanded ? (
              <ChevronDown size={12} className="text-gray-600" />
            ) : (
              <ChevronRight size={12} className="text-gray-600" />
            )}
          </button>

          <div
            style={{
              maxHeight: isModuleExpanded ? "1000px" : "0", // Set to large value when expanded
              opacity: isModuleExpanded ? 1 : 0,
              transform: isModuleExpanded
                ? "translateY(0)"
                : "translateY(-10px)",
              transition: `max-height ${transitionDuration} ${easeFunction}, opacity ${transitionDuration} ${easeFunction}, transform ${transitionDuration} ${easeFunction}`,
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div className="pl-2 mt-2 border-l-2 border-gray-300">
              {/* Module Functionality */}
              {moduleItem.module_functionality
                .filter(filterFunctionality)
                .map((submodule, subIndex) => (
                  <Link
                    key={subIndex}
                    href={`/${moduleItem.module
                      .toLowerCase()
                      .replace(/\s+/g, "-")}/${submodule
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                    className="block mb-1 px-2 py-1 rounded-md hover:bg-gray-100"
                    style={{
                      backgroundColor: secondbackgroundColor,
                      borderLeft: "4px solid #DCA47C", // Green border for module functionality
                    }}
                  >
                    <SidebarButtons
                      icon={GitCommitVertical}
                      className="w-full text-sm"
                      tooltip={submodule}
                      iconSize={12} // Smaller icon size
                      iconCircleColor="#DCA47C" // Green outer circle for module functionality icon
                    >
                      {submodule}
                    </SidebarButtons>
                  </Link>
                ))}

              {/* Submodules */}
              {moduleItem.access.map((submodule, subIndex) => {
                const isSubmoduleExpanded =
                  expandedSubmodule === submodule.submodule;

                return (
                  <div key={subIndex}>
                    <button
                      onClick={() => handleSubmoduleClick(submodule.submodule)}
                      className="w-full text-left flex items-center justify-between pl-2 px-2 py-1 rounded-lg mt-1 hover:bg-gray-100" // Reduced padding
                      style={{
                        backgroundColor: thirdbackgroundColor,
                        boxShadow: isSubmoduleExpanded
                          ? "0 0 6px #BCCCDC"
                          : "none", // Adjust shadow based on expansion
                        borderLeft: "4px solid #80AF81", // Yellow border for submodule
                      }}
                    >
                      <SidebarButtons
                        icon={FolderSymlink}
                        className="w-full text-sm"
                        tooltip={submodule.submodule}
                        iconSize={12} // Smaller icon size
                        iconCircleColor="#80AF81" // Yellow outer circle for submodule icon
                      >
                        {submodule.submodule}
                      </SidebarButtons>
                      {isSubmoduleExpanded ? (
                        <ChevronDown size={10} className="text-gray-600" />
                      ) : (
                        <ChevronRight size={10} className="text-gray-600" />
                      )}
                    </button>

                    <div
                      className="mt-1 border-l-2 border-gray-300"
                      style={{
                        maxHeight: isSubmoduleExpanded ? "1000px" : "0", // Use a large value for expanded state
                        opacity: isSubmoduleExpanded ? 1 : 0,
                        transform: isSubmoduleExpanded
                          ? "translateY(0)"
                          : "translateY(-10px)",
                        transition: `max-height ${transitionDuration} ${easeFunction}, opacity ${transitionDuration} ${easeFunction}, transform ${transitionDuration} ${easeFunction}`,
                        overflow: "hidden",
                        padding: "0 0 0 8px", // Adjusted padding
                        marginTop: "8px", // Reduced margin-top
                        marginBottom: "-8px", // Reduced margin-bottom
                        position: "relative",
                      }}
                    >
                      {/* Submodule Functionalities */}
                      {submodule.submodules_functionality
                        .filter(filterFunctionality)
                        .map((functionality, funcIndex) => (
                          <Link
                            key={funcIndex}
                            href={`/${moduleItem.module
                              .toLowerCase()
                              .replace(/\s+/g, "-")}/${submodule.submodule
                              .toLowerCase()
                              .replace(/\s+/g, "-")}/${functionality
                              .toLowerCase()
                              .replace(/\s+/g, "-")}`}
                            className="block mb-2 px-2 py-1 rounded-md hover:bg-gray-100"
                            style={{
                              backgroundColor: fourthbackgroundColor,
                              borderLeft: "4px solid #F075AA", // Red border for submodule functionality
                            }}
                          >
                            <SidebarButtons
                              icon={GitCommitVertical}
                              className="w-full text-sm"
                              tooltip={functionality}
                              iconSize={10}
                              iconCircleColor="#F075AA"
                            >
                              {functionality}
                            </SidebarButtons>
                          </Link>
                        ))}
                    </div>

                    {/* Gap after submodule */}
                    <div style={{ marginTop: "8px" }} />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    });
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="relative min-h-screen">
      {backdropVisible && (
        <div
          className="fixed inset-0 bg-black z-40 md:hidden"
          style={{
            opacity: backdropOpacity,
            transition: "opacity 2.3s ease-in-out", // Transition for fade effect
          }}
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      <div
        ref={sidebarRef}
        className={`fixed top-0 left-0 h-screen bg-white shadow-lg transition-all duration-300 ease-in-out z-50 ${
          sidebarOpen ? "sm:w-auto" : "w-0"
        }`}
        style={{
          maxWidth: "420px",
          overflow: "hidden", // Prevents content overflow during transition
        }}
      >
        <div
          className="relative flex flex-col h-full"
          style={{
            backgroundImage: "url('/userpage.jpg')", // Path to your image
            backgroundSize: "cover", // Cover the entire sidebar
            backgroundPosition: "center", // Center the image
          }}
        >
          {/* Darker overlay for better readability wanna 405189*/}{" "}
          <div
            className="absolute inset-0"
            style={{
              backgroundColor: shadeBackgroundColor,
            }}
          ></div>{" "}
          {/* Changed opacity here */}
          <div
            className="relative flex flex-col h-full"
            style={{ overflow: "hidden" }}
          >
            <div
              className="flex items-center justify-between p-4 border-b"
              style={{
                backgroundColor: themeBackgroundColor,
                height: "72px",
              }}
            >
              {/* Head bar heading */}
              <Link
                href="/"
                className="flex items-center gap-2"
                style={{
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <ShieldHalf
                  className="h-7 w-7" // Adjusted icon size
                  style={{
                    color: "#FFF",
                  }}
                />
                <span
                  style={{
                    fontSize: "1.25rem", // text-xl
                    fontWeight: "800", // font-extrabold
                    fontFamily: "Georgia, serif", // Updated font family
                    color: "#FFF", // White text color
                    display: "flex",
                    alignItems: "center",
                    marginLeft: "0.5rem", // Add some space between icon and text
                  }}
                >
                  PLACEMENT HUB
                </span>
              </Link>
            </div>

            <div
              className="flex-1"
              style={{
                overflowY: "auto",
                overflowX: "hidden",
                scrollbarWidth: "none",
                msOverflowStyle: "none",
              }}
            >
              <nav className="grid items-start px-2 text-sm font-medium lg:px-4 mt-4">
                {generateSidebarItems()}
              </nav>
            </div>
          </div>
        </div>
      </div>

      <div
        className="flex-1 flex flex-col min-h-screen transition-all duration-300"
        style={{
          ...sidebarAnimation, // Sidebar animation styles
        }}
      >
        <div
          className="fixed top-0 left-0 right-0 bg-white p-4 shadow-md z-40"
          style={{ backgroundColor: themeBackgroundColor }} // Set your background color
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="text-white"
                style={{
                  transition: "transform 0.6s ease-out",
                  transform: sidebarOpen ? "translateX(2px)" : "translateX(0)",
                }}
              >
                <Menu size={27} />
              </button>
            </div>
            {/* ChevronLeft Button next to Sidebar */}
            {sidebarOpen && (
              <div
                className="flex items-center"
                style={{
                  position: "absolute",
                  left: `${sidebarWidth + 10}px`, // Position with spacing
                  transition: "opacity 0.6s ease-out", // Fade-out transition
                  ...chevronAnimation, // Apply animation styles
                }}
              >
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="bg-white p-2 rounded-full text-[#8eaccd] hover:bg-[#f3f4f6] transition-all duration-200 flex items-center justify-center"
                  style={{
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <ChevronLeft
                    className="h-4 w-4" // Adjusted icon size
                    style={{
                      color: "#8eaccd", // Keep the icon color consistent
                    }}
                  />
                </button>
                <div className="absolute right-0 mt-1 text-sm text-white bg-black px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                  Click here to close
                </div>
              </div>
            )}{" "}
            <div className="flex items-center space-x-4">
              <div className="w-full flex-1 relative flex items-center">
                <form className="flex items-center w-full">
                  <div className="relative ml-3 flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search users"
                      value={searchQuery}
                      onChange={handleSearchChange}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded w-full"
                    />
                    {searchQuery.length > 0 && filteredUsers.length > 0 && (
                      <div className="absolute left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto z-60">
                        {filteredUsers.map((filteredUser) => (
                          <div
                            key={filteredUser._id}
                            className="flex items-center p-2 hover:bg-gray-100 cursor-pointer flex-1 overflow-hidden"
                            onClick={() => handleUserClick(filteredUser._id)}
                          >
                            <img
                              src={filteredUser.profile}
                              alt="Profile"
                              style={{
                                width: "40px", // Force all images to be 40px wide
                                height: "40px", // Force all images to be 40px tall
                                borderRadius: "50%", // Make the image circular
                                objectFit: "cover", // Ensure the image fits the container perfectly
                                marginRight: "8px", // Space between the image and the text
                                overflow: "hidden", // Prevent overflow in case of odd sizes
                              }}
                            />
                            <div>
                              <div className="font-medium hover:text-blue-500 hover:underline flex-1 overflow-hidden">
                                {filteredUser.firstName} {filteredUser.lastName}
                              </div>
                              <div className="text-sm text-gray-600 flex-1 overflow-hidden">
                                {filteredUser.role.role
                                  .split("_")
                                  .map((part, index) => (
                                    <div key={index}>
                                      {part.length > 10 ? (
                                        <div className="whitespace-pre-wrap">
                                          {part}
                                        </div>
                                      ) : (
                                        part
                                      )}
                                    </div>
                                  ))}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" size="icon" className="ml-3">
                        <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                        <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                        <span className="sr-only">Toggle theme</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => setTheme("light")}>
                        <SunDim className="mr-2" /> Light Mode
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setTheme("dark")}>
                        <SunMoon className="mr-2" /> Dark Mode
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </form>
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  {user?.user?.profile ? (
                    <div
                      className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-200 cursor-pointer"
                      onClick={() =>
                        document.getElementById("image-upload")?.click()
                      }
                    >
                      <Image
                        src={user.user.profile}
                        alt="User Image"
                        width={40}
                        height={40}
                        className="absolute inset-0 w-full h-full object-cover" // Ensure the image covers the container
                        onError={(e) => {
                          // Optional: Set a default image or handle error
                          e.currentTarget.src = "/path/to/default/image.jpg"; // Change to your default image path
                        }}
                      />
                    </div>
                  ) : (
                    <CircleUser className="h-8 w-8" />
                  )}
                </DropdownMenuTrigger>{" "}
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>My Account</DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  <DropdownMenuItem>
                    <Link href="/user-profile">User Profile</Link>{" "}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    Logout
                  </DropdownMenuItem>

                  <DropdownMenuItem onClick={handleForgotPassword}>
                    Forgot Password
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleSettings}>
                    Account Settings
                  </DropdownMenuItem>
                  <DropdownMenuLabel>
                    Signed in as{" "}
                    <span className="font-bold">{user?.user?.firstName}</span>
                  </DropdownMenuLabel>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div
          className="flex-1 p-7 overflow-y-auto pt-20"
          style={{
            backgroundImage: theme === "light" ? backgroundColor : undefined,
            backgroundColor: theme === "dark" ? backgroundColor : undefined,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <NextBreadcrumb
            homeElement={"Dashboard"}
            separator={<span> / </span>}
            activeClasses="text-blue-500"
            containerClasses="py-5 bg-gradient-to-r space-x-2"
            listClasses="hover:underline mx-2 text-sm md:text-base"
            nonClickableClasses="text-red-500"
            capitalizeLinks
            clickableSuffixes={["-add"]}
          />

          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            {/* {children} */}{" "}
            {React.cloneElement(children, { currentTheme: theme })}
          </ThemeProvider>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
