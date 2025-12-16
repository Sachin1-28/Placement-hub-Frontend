"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { fetchUsers, getAllModules } from "@/redux/slice/addUser/adduser";
import { Card, CardContent } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CheckIcon, ChevronDownIcon, Minus, Plus, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AccessFields from "./edit-student-access-fields";
import { useCookies } from "react-cookie";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { Save } from "lucide-react";
import {
  fetchAllRoles,
  getRoleById,
  updateRoleTimeBased,
} from "@/redux/slice/role/role";
import SubmitButton from "@/components/common/submitButton";
import { useTheme } from "next-themes";
import RequiredTooltip from "@/components/common/requiredTooltip";
import HelpTooltip from "@/components/common/helpTooltip";
import { RootState } from "@/redux/store";
import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit";
import { useAppSelector, useAppDispatch } from "@/redux/hooks";
import { fetchAllInstitutions } from "@/redux/slice/institution/institution";


interface TimeBasedRoleData {
  role: string;
  institution: string;
  module_manage: {
    module: string;
    access: {
      submodule: string;
      submodules_functionality: string[];
    }[];
    module_functionality: string[];
  }[];
  removal_function: {
    startDate: string;
    startTime: string;
    endDate: string;
    endTime: string;
    remove_submodules: string[];
    year: number[];
    degree: string[]; // Change to string[]
    department: string[]; // Change to string[]
    section: string[];
  }[];
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  remove_submodules: string[];
}


interface User {
  degree?: string;
  department?: string;
  section?: string;
  year?: string | number;
  institution?: {
    _id: string;
    [key: string]: any;
  };
}

interface Institution {
  _id: string;
  inst_name: string;
  [key: string]: any;
}

interface ModuleAccess {
  submodule: string;
  submodules_functionality: string[];
}

interface ModuleManage {
  _id?: string;
  module: string;
  access: ModuleAccess[];
  module_functionality: string[];
}

interface Role {
  _id: string;
  role: string;
  institution: Institution | null;
  module_manage: ModuleManage[];
  removal_function?: {
    startRemovalTime: string;
    endRemovalTime: string;
    remove_submodules: string[];
    year: number[];
    degree: string[];
    department: string[];
    section: string[];
  }[];
}

interface AccessField {
  id: string;
  module: string;
  submodules: string[];
  submodules_functionality: string[];
  module_functionality: string[];
}
interface AdditionalSubmoduleField {
  id: string;
  submodule: string;
  submodules_functionality: string[];
}

interface Internship {
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  year: string[];
  degree: string[];
  department: string[];
  section: string[];
  selectedStudents: Student[];
}

interface FormData {
  role: string;
  institution: Institution | null;
  moduleFunctionality: string[];
  access: any[];
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  year: string[];
  degree: string[];
  department: string[];
  section: string[];
  status: string;
  remove_submodules: string[];
}

interface Student {
  length: number;
  _id: string;
  name: string;
  email: string;
  year: string;
  degree: string;
  department: string;
  section?: string;
}

const RoleStudentEditForm = () => {
  const dispatch = useDispatch<ThunkDispatch<RootState, void, AnyAction>>();
  const [cookies, removeCookie] = useCookies(["token"]);
  const [removeSubmodules, setRemoveSubmodules] = useState<string[][]>([]); // Initialize as array of arrays
  const { modules, error } = useSelector(
    (state: RootState) => state.userAccess
  );

  const [accessFields, setAccessFields] = useState<AccessField[]>([]);
  const [additionalSubmoduleFields, setAdditionalSubmoduleFields] = useState<Record<string, AdditionalSubmoduleField[]>>({});
  const [token, setToken] = useState<string | undefined>(cookies.token);
  const users = useAppSelector((state) => state.userAccess.users);

  const roles = useSelector(
    (state: RootState) => state.roles.roles as unknown as Role[]
  );
  const { institutions } = useAppSelector((state) => state.institutions);
  const user = useSelector((state: RootState) => state.userSignIn.user);
  const [jobPlacementFunctionalities, setJobPlacementFunctionalities] =
    useState<string[]>([]);
  const [studentRoleId, setStudentRoleId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const roleById = useSelector((state: RootState) => state.roles.roleById);
  const [filteredStudents, setFilteredStudents] = useState<Student[][]>([]);

  const router = useRouter();
  const [selecteddegree, setSelecteddegree] = useState<string[]>([]);
  const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);

  const [selectedsections, setSelectedsections] = useState<string[]>(
    []
  );
  const [selectedyear, setSelectedyear] = useState<string[]>([]);

  const degree = Array.from(new Set(users.map((user: User) => user.degree).filter(Boolean))) as string[];
  const departments = Array.from(new Set(users.map((user: User) => user.department).filter(Boolean))) as string[];
  const sections = Array.from(new Set(users.map((user: User) => user.section).filter(Boolean))) as string[];
  const year = Array.from(new Set(users.map((user: User) => user.year).filter(Boolean))) as string[];

  const [formData, setFormData] = useState<FormData>({
    role: "",
    institution: null,
    moduleFunctionality: [],
    access: [],
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    year: [],
    degree: [], // Make sure this is initialized as an array
    department: [], // Initialize as an array
    section: [], // Initialize as an array
    status: "",
    remove_submodules: [],
  });
  const [internships, setInternships] = useState<Internship[]>([
    {
      startDate: "",
      startTime: "",
      endDate: "",
      endTime: "",
      year: [],
      degree: [], // Make sure this is initialized as an array
      department: [], // Initialize as an array
      section: [], // Initialize as an array
      selectedStudents: [],
    },
  ]);
  const handleInternshipChange = (index: number, key: keyof Internship, value: any) => {
    const updatedInternships = [...internships];
    updatedInternships[index] = {
      ...updatedInternships[index],
      [key]: value,
    };
    setInternships(updatedInternships);
  };


  const handleAddInternship = () => {
    setInternships([
      ...internships,
      {
        startDate: "",
        startTime: "",
        endDate: "",
        endTime: "",
        year: [],
        degree: [],
        department: [],
        section: [],
        selectedStudents: [],
      },
    ]);
  };

  const handleRemoveInternship = (index: number) => {
    const updatedInternships = internships.filter((_, i) => i !== index);
    setInternships(updatedInternships);
  };

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  useEffect(() => {
    // Filter students based on the selected criteria for each internship
    const newFilteredStudents = internships.map((internship) => {
      return users.filter((user: any) => {
        const matchesYear = internship.year.length === 0 || internship.year.includes(user.year);
        const matchesDegree = internship.degree.length === 0 || internship.degree.includes(user.degree);
        const matchesDepartment = internship.department.length === 0 || internship.department.includes(user.department);
        const matchesSection = internship.section.length === 0 || internship.section.includes(user.section);

        return matchesYear && matchesDegree && matchesDepartment && matchesSection;
      }).map((user: any) => ({
        _id: user._id,
        name: user.name,
        email: user.email,
        year: user.year,
        degree: user.degree,
        department: user.department,
        section: user.section,
      }));
    });
    setFilteredStudents(newFilteredStudents);
  }, [internships, users]);

  const handleStudentSelection = (internshipIndex: number, student: Student) => {
    setInternships(prevInternships => {
      const updatedInternships = [...prevInternships];
      const currentInternship = { ...updatedInternships[internshipIndex] };

      // Check if student is already selected
      const studentIndex = currentInternship.selectedStudents.findIndex(s => s._id === student._id);

      if (studentIndex === -1) {
        // Add student if not already selected
        currentInternship.selectedStudents = [...currentInternship.selectedStudents, student];
      } else {
        // Remove student if already selected
        currentInternship.selectedStudents = currentInternship.selectedStudents.filter(s => s._id !== student._id);
      }

      updatedInternships[internshipIndex] = currentInternship;
      return updatedInternships;
    });
  };


  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token: cookies.token })).then((action: any) => {
        if (action.payload?.user) {
          const userData = action.payload.user;
          setFormData((prevData) => ({
            ...prevData,
          }));
        }
      });
    }
  }, [cookies.token, dispatch]);



  useEffect(() => {
    if (!token) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token }))
        .then((response: any) => {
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
    if (studentRoleId) {
      // Instead of id, use the correct studentRoleId if that is your intent
      dispatch(getRoleById(studentRoleId));
    }
  }, [studentRoleId, dispatch]);

  useEffect(() => {
    if (roleById) {
      const initialAccessFields = roleById.module_manage.map((module: any) => ({
        id: module._id, // module._id should exist
        module: module.module,
        submodules: module.access.map((access: any) => access.submodule),
        submodules_functionality: module.access.flatMap(
          (access: any) => access.submodules_functionality
        ),
        module_functionality: module.module_functionality,
      }));

      setAccessFields(initialAccessFields);
      // Set form data
      setFormData({
        ...formData,
        role: roleById.role,
        institution: roleById.institution as Institution | null,
      });
    }
  }, [roleById]);

  useEffect(() => {
    dispatch(getAllModules());
  }, [dispatch]);

  useEffect(() => {
    // Filter for Job Placement System and extract functionalities
    const jobPlacementModule = modules.find(
      (module) => module.module === "Placement Registration"
    );
    if (jobPlacementModule) {
      const placementEnrollmentAccess = jobPlacementModule.access.find(
        (access: any) => access.submodule === "Enrollment Management"
      );
      if (placementEnrollmentAccess) {
        // Filter out "Control" and "Delete" functionalities
        const filteredFunctionalities =
          placementEnrollmentAccess.submodules_functionality.filter(
            (func: any) => func.includes("add") || func.includes("edit")
          );
        setJobPlacementFunctionalities(filteredFunctionalities);
      }
    }
  }, [modules]);


  useEffect(() => {
    dispatch(fetchAllInstitutions());
  }, [dispatch]);

  useEffect(() => {
    dispatch(fetchAllRoles());
  }, [dispatch]);

  const handleSelectChange = (
    type: string,
    value: any,
    index: number, // Add index parameter to identify which internship to update
    id?: string, // Add id parameter to identify which access field to update
    subFieldId?: string
  ) => {
    // Handling the selection for different fields
    switch (type) {
      case "role":
        const selectedRole = roles.find((role) => role._id === value);
        if (selectedRole) {
          setFormData((prevData) => ({
            ...prevData,
            [type]: value,
          }));

          const newAccessFields = selectedRole.module_manage.map(
            (module, index) => ({
              id: (index + 1).toString(),
              module: module.module,
              submodules: module.access.map((sub) => sub.submodule),
              submodules_functionality: module.access.flatMap(
                (sub) => sub.submodules_functionality
              ),
              module_functionality: module.module_functionality,
            })
          );
          setAccessFields(newAccessFields);
        }
        break;

      case "institution":
        const selectedInstitution = institutions.find(
          (inst: any) => inst.inst_name === value
        );
        if (selectedInstitution) {
          setFormData((prevData) => ({
            ...prevData,
            institution: selectedInstitution,
          }));
        }
        break;

      case "startDate":
      case "startTime":
      case "endDate":
      case "endTime":
        setInternships((prevInternships) => {
          const updatedInternships = [...prevInternships];
          updatedInternships[index] = {
            ...updatedInternships[index],
            [type]: value,
          };
          return updatedInternships;
        });
        break;
      case "year":
      case "degree":
      case "department":
      case "section":
        setInternships((prevInternships) => {
          const updatedInternships = [...prevInternships];
          updatedInternships[index] = {
            ...updatedInternships[index],
            [type]: Array.isArray(value) ? value : [value],
          };
          return updatedInternships;
        });
        break;

      case "module":
        if (id !== undefined) {
          const updatedFields = accessFields.map((field) =>
            field.id === id
              ? {
                ...field,
                module: value,
                submodules: [],
                submodules_functionality: [],
                module_functionality: [],
              }
              : field
          );
          setAccessFields(updatedFields);
        }
        break;

      case "submodules":
        if (id !== undefined) {
          // If subFieldId is not provided, handle main submodule selection
          if (subFieldId === undefined) {
            const updatedFields = accessFields.map((field) =>
              field.id === id
                ? {
                  ...field,
                  submodules: Array.isArray(value) ? value : [value],
                }
                : field
            );
            setAccessFields(updatedFields);
          } else {
            // Handle additional submodule selections
            setAdditionalSubmoduleFields((prevFields) => ({
              ...prevFields,
              [id]: prevFields[id]?.map((subField: any) =>
                subField.id === subFieldId
                  ? {
                    ...subField,
                    submodules: Array.isArray(value) ? value : [value],
                  }
                  : subField
              ),
            }));
          }
        }
        break;

      case "moduleFunctionality":
        if (id !== undefined) {
          const updatedFields = accessFields.map((field) =>
            field.id === id
              ? {
                ...field,
                module_functionality: Array.isArray(value) ? value : [value],
              }
              : field
          );
          setAccessFields(updatedFields);
        }
        break;

      default:
        console.warn(`Unhandled type: ${type}`);
    }
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (
        !formData.role ||
        !formData.institution ||
        accessFields.length === 0 ||
        !studentRoleId
      ) {
        console.error("Role, institution ID, or access fields are empty.");
        return;
      }

      // Prepare the module_manage data
      const moduleManageData = accessFields.map((field) => {
        const primarySubmodulesData = field.submodules.map((submodule: string) => ({
          submodule,
          submodules_functionality: field.submodules_functionality.filter(
            (func: string) => func.includes(submodule.split(" ")[0].toLowerCase())
          ),
        }));

        const additionalSubmoduleData =
          additionalSubmoduleFields[field.id]?.map((subField: { submodule: string; submodules_functionality: any[] }) => ({
            submodule: subField.submodule,
            submodules_functionality: subField.submodules_functionality.filter(
              (func) => func.includes(subField.submodule.split(" ")[0].toLowerCase())
            ),
          })) || [];

        return {
          module: field.module,
          access: [...primarySubmodulesData, ...additionalSubmoduleData],
          module_functionality: field.module_functionality,
        };
      });

      // Combine modules to ensure no duplicates
      const uniqueModules = moduleManageData.reduce<Array<{
        module: string;
        access: Array<{ submodule: string; submodules_functionality: string[] }>;
        module_functionality: string[];
      }>>((acc, data) => {
        const existing = acc.find((mod) => mod.module === data.module);
        if (existing) {
          existing.access = [...existing.access, ...data.access];
          existing.module_functionality = [
            ...Array.from(new Set([...existing.module_functionality, ...data.module_functionality])),
          ];
        } else {
          acc.push(data);
        }
        return acc;
      }, []);

      // Create the final roleData object with required fields
      const roleData: TimeBasedRoleData = {
        role: formData.role,
        institution: formData.institution._id,
        module_manage: uniqueModules,
        removal_function: internships.map((internship) => ({
          startDate: internship.startDate,
          startTime: internship.startTime,
          endDate: internship.endDate,
          endTime: internship.endTime,
          remove_submodules: jobPlacementFunctionalities,
          year: internship.year.map((yr) => parseInt(yr, 10)),
          degree: internship.degree,
          department: internship.department,
          section: internship.section,
          _id: internship.selectedStudents.map(student => student._id),
        })),
        startDate: "",
        startTime: "",
        endDate: "",
        endTime: "",
        remove_submodules: []
      };

      // Dispatch the API call to update the role
      await dispatch(
        updateRoleTimeBased({
          roleId: studentRoleId,
          roleData,
          token: cookies.token,
        })
      ).unwrap();

      console.log("Role updated successfully");
    } catch (error) {
      console.error("Error updating role:", error);
    }
  };

  const isSelectedAll = (options: any[], selectedItems: any[]): boolean =>
    options?.length > 0 && selectedItems.length === options.length &&
    options.every(option => 
      typeof option === 'string' 
        ? selectedItems.includes(option)
        : selectedItems.some(item => item._id === option._id)
    );
//  another option for specific declaration 
    // const isSelectedAllStrings = (options: string[], selectedItems: string[]): boolean =>
    //   options?.length > 0 && selectedItems.length === options.length &&
    //   options.every(option => selectedItems.includes(option));
    
    // const isSelectedAllStudents = (options: Student[], selectedItems: Student[]): boolean =>
    //   options?.length > 0 && selectedItems.length === options.length &&
    //   options.every(option => selectedItems.some(item => item._id === option._id));

  const renderSelectedItems = (selectedItems: string[], allItems: string[], dropdownName: string): string => {
    if (selectedItems.length === 0) {
      switch (dropdownName) {
        case "degree":
          return "Select degree";
        case "departments":
          return "Select Departments";
        case "sections":
          return "Select sections";
        case "year":
          return "Select year";
        case "students":
          return "Select students";
        default:
          return "Select options";
      }
    }
    if (selectedItems.length === 1) return selectedItems[0];
    if (selectedItems.length === allItems.length) return "All selected";
    return `${selectedItems.length} selected`;
  };
  const handleCheckboxChange = (
    selectedItems: string[],
    setSelectedItems: (items: string[]) => void,
    value: string
  ) => {
    if (selectedItems.includes(value)) {
      setSelectedItems(selectedItems.filter((item) => item !== value));
    } else {
      setSelectedItems([...selectedItems, value]);
    }
  };
  const handleSelectAll = (
    options: string[],
    selectedItems: string[],
    setSelectedItems: (items: string[]) => void
  ) => {
    if (selectedItems.length === options.length) {
      setSelectedItems([]); // Deselect all
    } else {
      setSelectedItems([...options]); // Select all
    }
  };

  return (
    <div className="relative flex flex-col overflow-y-auto">
      <div className="flex-1 flex flex-col justify-center p-6 z-10">
        <h2 className="scroll-m-20 text-3xl font-semibold tracking-tight text-center mb-5">
          Student Access Form
        </h2>

        <Card
          className="shadow-xl mx-auto rounded-lg w-full p-6"
          style={{ boxShadow: "0px 4px 8px grey" }}
        >
          {/* <h2 className="text-2xl text-center mb-4">Edit Role Form</h2> */}
          <div className="  text-sm text-justify mb-2">
            <h2 className="font-bold text-xl">Instructions:</h2>

            <ul className="list-disc ml-4 mb-4 mt-2">
              <li>
                Would you like me to explain any part of these changes in more
                detail or make any further adjustments
              </li>
              <li>
                These changes should make your sidebar responsive and behave
                differently on smaller screens. The content won't shift on
                smaller screens, and the sidebar will overlay instead.
              </li>
              <li>
                Hover Effects for Unchecked State: Change the background color
                slightly and enlarge the toggle knob for better interaction
                feedback.
              </li>
            </ul>
          </div>
          <hr className="h-px my-8 bg-gray-200 border-0 dark:bg-gray-800"></hr>

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* </div> */}
            {internships.map((internship, index) => (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                {/* Degree Filter */}
                <div className="flex flex-col space-y-1.5">
                  <div className="flex items-center mb-1">
                    <div className="flex items-center">
                      <label className="block">Start Date:</label>
                      <div className="text-red-500 ml-2">
                        <RequiredTooltip content="Required" />
                      </div>
                    </div>
                    <div className="ml-2">
                      <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                    </div>
                  </div>
                  <Input
                    type="date"
                    value={internship.startDate}
                    onChange={(e) =>
                      handleSelectChange("startDate", e.target.value, index)
                    }
                    className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white"
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <div className="flex items-center mb-1">
                    <div className="flex items-center">
                      <label className="block">End Date:</label>
                      <div className="text-red-500 ml-2">
                        <RequiredTooltip content="Required" />
                      </div>
                    </div>
                    <div className="ml-2">
                      <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                    </div>
                  </div>
                  <Input
                    type="date"
                    value={internship.endDate}
                    onChange={(e) =>
                      handleSelectChange("endDate", e.target.value, index)
                    }
                    className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white"
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <div className="flex items-center mb-1">
                    <div className="flex items-center">
                      <label className="block">Start Time:</label>
                      <div className="text-red-500 ml-2">
                        <RequiredTooltip content="Required" />
                      </div>
                    </div>
                    <div className="ml-2">
                      <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                    </div>
                  </div>
                  <Input
                    type="time"
                    value={internship.startTime}
                    onChange={(e) =>
                      handleSelectChange("startTime", e.target.value, index)
                    }
                    className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white"
                  />
                </div>

                <div className="flex flex-col space-y-1.5">
                  <div className="flex items-center mb-1">
                    <div className="flex items-center">
                      <label className="block">End Time:</label>
                      <div className="text-red-500 ml-2">
                        <RequiredTooltip content="Required" />
                      </div>
                    </div>
                    <div className="ml-2">
                      <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                    </div>
                  </div>
                  <Input
                    type="time"
                    value={internship.endTime}
                    onChange={(e) =>
                      handleSelectChange("endTime", e.target.value, index)
                    }
                    className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white"
                  />
                </div>

                {/* year Filter */}
                <div className="flex flex-col items-start">
                  {/* Label and Required Tooltip */}
                  <div className="flex items-center mb-2">
                    <label className="block">year:</label>
                    <div className="text-red-500 ml-2">
                      <RequiredTooltip content="Required" />
                    </div>
                    {/* Help Tooltip */}
                    <div className="ml-2">
                      <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex items-center justify-between w-full"
                      >
                        {renderSelectedItems(internship.year, year, "year")}{" "}
                        <ChevronDownIcon className="w-5 h-5 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                      <DropdownMenuCheckboxItem
                        checked={isSelectedAll(year, internship.year)}
                        onCheckedChange={() =>
                          handleSelectAll(
                            year,
                            internship.year,
                            (newDegrees) => handleInternshipChange(index, "year", newDegrees)
                          )
                        }
                        className="flex items-center"
                      >
                        <Checkbox checked={isSelectedAll(year, internship.year)}>
                          {isSelectedAll(year, internship.year) && <CheckIcon />}
                        </Checkbox>
                        <span className="ml-2">Select All</span>
                      </DropdownMenuCheckboxItem>
                      {year.map((year) => (
                        <DropdownMenuCheckboxItem
                          key={year}
                          checked={internship.year.includes(year)}
                          onCheckedChange={() =>
                            handleCheckboxChange(
                              internship.year,
                              (newDegrees) => handleInternshipChange(index, "year", newDegrees),
                              year
                            )
                          }
                          className="flex items-center"
                        >
                          <Checkbox checked={internship.year.includes(year)}>
                            {internship.year.includes(year) && <CheckIcon />}
                          </Checkbox>
                          <span className="ml-2">{year}</span>
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex flex-col items-start">
                  {/* Label and Required Tooltip */}
                  <div className="flex items-center mb-2">
                    <label className="block">Degree:</label>
                    <div className="text-red-500 ml-2">
                      <RequiredTooltip content="Required" />
                    </div>
                    {/* Help Tooltip */}
                    <div className="ml-2">
                      <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                    </div>
                  </div>

                  {/* Dropdown Menu */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex items-center justify-between w-full"
                      >
                        {renderSelectedItems(internship.degree, degree, "degree")}
                        <ChevronDownIcon className="w-5 h-5 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                      <DropdownMenuCheckboxItem
                        checked={isSelectedAll(degree, internship.degree)}
                        onCheckedChange={() =>
                          handleSelectAll(
                            degree,
                            internship.degree,
                            (newDegrees) => handleInternshipChange(index, "degree", newDegrees)
                          )
                        }
                        className="flex items-center"
                      >
                        <Checkbox checked={isSelectedAll(degree, internship.degree)}>
                          {isSelectedAll(degree, internship.degree) && <CheckIcon />}
                        </Checkbox>
                        <span className="ml-2">Select All</span>
                      </DropdownMenuCheckboxItem>
                      {degree.map((degree) => (
                        <DropdownMenuCheckboxItem
                          key={degree}
                          checked={internship.degree.includes(degree)}
                          onCheckedChange={() =>
                            handleCheckboxChange(
                              internship.degree,
                              (newDegrees) => handleInternshipChange(index, "degree", newDegrees),
                              degree
                            )
                          }

                        >
                          <Checkbox checked={internship.degree.includes(degree)}>
                            {internship.degree.includes(degree) && <CheckIcon />}
                          </Checkbox>
                          <span className="ml-2">{degree}</span>
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                {/* Department Filter */}
                <div className="flex flex-col items-start">
                  {/* Label and Required Tooltip */}
                  <div className="flex items-center mb-2">
                    <label className="block">Department:</label>
                    <div className="text-red-500 ml-2">
                      <RequiredTooltip content="Required" />
                    </div>
                    {/* Help Tooltip */}
                    <div className="ml-2">
                      <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex items-center justify-between w-full"
                      >
                        {renderSelectedItems(
                          internship.department,
                          departments,
                          "department"
                        )}{" "}
                        <ChevronDownIcon className="w-5 h-5 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                      <DropdownMenuCheckboxItem
                        checked={isSelectedAll(departments, internship.department)}
                        onCheckedChange={() =>
                          handleSelectAll(
                            departments,
                            internship.department,
                            (newDegrees) => handleInternshipChange(index, "department", newDegrees)
                          )
                        }
                        className="flex items-center"
                      >
                        <Checkbox
                          checked={isSelectedAll(departments, internship.department)}
                        >
                          {isSelectedAll(departments, internship.department) && (
                            <CheckIcon />
                          )}
                        </Checkbox>
                        <span className="ml-2">Select All</span>
                      </DropdownMenuCheckboxItem>
                      {departments.map((department) => (
                        <DropdownMenuCheckboxItem
                          key={department}
                          checked={internship.department.includes(department)}
                          onCheckedChange={() =>
                            handleCheckboxChange(
                              internship.department,
                              (newDegrees) => handleInternshipChange(index, "department", newDegrees),
                              department
                            )
                          }
                          className="flex items-center"
                        >
                          <Checkbox
                            checked={internship.department.includes(department)}
                          >
                            {internship.department.includes(department) && (
                              <CheckIcon />
                            )}
                          </Checkbox>
                          <span className="ml-2">{department}</span>
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                {/* section Filter */}
                <div className="flex flex-col items-start">
                  {/* Label and Required Tooltip */}
                  <div className="flex items-center mb-2">
                    <label className="block">section:</label>

                    {/* Help Tooltip */}
                    <div className="ml-2">
                      <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex items-center justify-between w-full"

                      >

                        {renderSelectedItems(
                          internship.section,
                          sections,
                          "section"
                        )}{" "}
                        <ChevronDownIcon className="w-5 h-5 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                      <DropdownMenuCheckboxItem
                        checked={isSelectedAll(sections, internship.section)}

                        onCheckedChange={() =>
                          handleSelectAll(
                            sections,
                            internship.section,
                            (newDegrees) => handleInternshipChange(index, "section", newDegrees)
                          )
                        }
                        className="flex items-center"
                      >
                        <Checkbox

                          checked={isSelectedAll(
                            sections,
                            internship.section
                          )}
                        >
                          {isSelectedAll(sections, internship.section) && (
                            <CheckIcon />
                          )}
                        </Checkbox>
                        <span className="ml-2">Select All</span>
                      </DropdownMenuCheckboxItem>
                      {sections.map((section) => (

                        <DropdownMenuCheckboxItem
                          key={section}
                          checked={internship.section.includes(section)}

                          onCheckedChange={() =>
                            handleCheckboxChange(
                              internship.section,
                              (newDegrees) => handleInternshipChange(index, "section", newDegrees),
                              section
                            )
                          }

                          className="flex items-center"
                        >
                          <Checkbox

                            checked={internship.section.includes(section)}
                          >
                            {internship.section.includes(section) && (

                              <CheckIcon />

                            )}
                          </Checkbox>
                          <span className="ml-2">{section}</span>
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="flex flex-col items-start col-span-2">
                  <div className="flex items-center mb-2">
                    <label className="block">Select Students:</label>
                    <div className="ml-2">
                      <HelpTooltip content="Select specific students based on your filters" />
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        className="flex items-center justify-between w-full"
                      >
                        {internship.selectedStudents.length === 0
                          ? "Select students"
                          : internship.selectedStudents.length === filteredStudents[index]?.length
                            ? "All students selected"
                            : `${internship.selectedStudents.length} students selected`}
                        <ChevronDownIcon className="w-5 h-5 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-[400px] max-h-[300px] overflow-y-auto">
                      {filteredStudents[index]?.length === 0 ? (
                        <div className="p-2 text-center text-gray-500">
                          No students match the selected filters
                        </div>
                      ) : (
                        <>
                          <DropdownMenuCheckboxItem
                            checked={isSelectedAll(filteredStudents[index], internship.selectedStudents)}
                            onCheckedChange={() => {
                              if (internship.selectedStudents.length === filteredStudents[index].length) {
                                // Deselect all
                                const updatedInternships = [...internships];
                                updatedInternships[index].selectedStudents = [];
                                setInternships(updatedInternships);
                              } else {
                                // Select all
                                const updatedInternships = [...internships];
                                updatedInternships[index].selectedStudents = [...filteredStudents[index]];
                                setInternships(updatedInternships);
                              }
                            }}
                            className="flex items-center"
                          >
                            <Checkbox
                              checked={isSelectedAll(filteredStudents[index], internship.selectedStudents)}
                            >
                              {isSelectedAll(filteredStudents[index], internship.selectedStudents) && <CheckIcon />}
                            </Checkbox>
                            <span className="ml-2">Select All</span>
                          </DropdownMenuCheckboxItem>
                          {filteredStudents[index]?.map((student) => (
                            <DropdownMenuCheckboxItem
                              key={student._id}
                              checked={internship.selectedStudents.some(s => s._id === student._id)}
                              onCheckedChange={() => handleStudentSelection(index, student)}
                              className="flex items-center"
                            >
                              <Checkbox
                                checked={internship.selectedStudents.some(s => s._id === student._id)}
                              >
                                {internship.selectedStudents.some(s => s._id === student._id) && <CheckIcon />}
                              </Checkbox>
                              <div className="ml-2">
                                <div>{student.name}</div>
                                <div className="text-sm text-gray-500">{student.email}</div>
                              </div>
                            </DropdownMenuCheckboxItem>
                          ))}
                        </>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                {internships.length > 1 && (
                  <Button
                    type="button"
                    onClick={() => handleRemoveInternship(index)}
                  >
                    <Minus className="h-4 w-4" /> Remove User Access
                  </Button>
                )}
              </div>

            ))}
            <Button type="button" onClick={handleAddInternship}>
              <Plus className="h-4 w-4" /> Add User Access
            </Button>

            <div className="flex justify-center mt-2">
              <SubmitButton loading={loading} handleSubmit={handleSubmit} />
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default RoleStudentEditForm;