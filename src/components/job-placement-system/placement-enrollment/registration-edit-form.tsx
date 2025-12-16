"use client";

import { ChangeEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import FormData from "form-data";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useCookies } from "react-cookie";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
  TooltipProvider,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CircleChevronDownIcon,
  CircleChevronUpIcon,
  CircleHelp,
  Eye,
  Loader2,
  Minus,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "date-fns";
import HelpTooltip from "@/components/common/helpTooltip";
import NextButton from "@/components/common/nextButton";
import PreviousButton from "@/components/common/previousButton";

function ImageCard({ imageSrc, selected, onImageClick, onSelect }) {
  return (
    <div className="relative flex flex-col items-center">
      <div
        className={`relative shadow-lg rounded-md overflow-visible  ${
          selected
            ? "bg-blue-100 border border-blue-100 shadow-xl shadow-blue-200"
            : ""
        }`}
        style={{ width: "15rem", height: "18rem" }}
        onClick={() => onImageClick(imageSrc)}
      >
        {/* Image Container */}
        <div
          className="w-full h-full"
          style={{ height: "calc(100% - 2.5rem)" }}
        >
          <img
            src={imageSrc}
            className="w-full h-full object-cover transition-all duration-300 ease-in-out transform hover:scale-95 hover:opacity-80"
            alt=""
          />
          {/* Black Overlay with "+" Icon */}
        </div>
      </div>

      {/* "Select" Option Centered Below the Card */}
      <div className="flex justify-center mt-2 w-full">
        <input
          type="radio"
          name="resume"
          className="mr-1"
          checked={selected}
          onChange={onSelect}
        />
        <label>Select</label>
      </div>
    </div>
  );
}

const PlacementEnrollmentEditForm = () => {
  const { id } = useParams();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState(null);
  const [phase, setPhase] = useState(2);
  const [cookies, removeCookie] = useCookies(["token"]);
  const user = useAppSelector((state) => state.userSignIn.user);
  const [placementRegister, setPlacementRegister] = useState(null);

  //dropdown usestate
  const [pgOpen, setPgOpen] = useState(false);
  const [ugOpen, setUgOpen] = useState(false);
  const [diplomaOpen, setDiplomaOpen] = useState(false);
  const [hslcOpen, setHslcOpen] = useState(false);
  const [sslcOpen, setSslcOpen] = useState(false);
  const [academicProjectOpen, setAcademicProjectOpen] = useState(false);
  const [otherProjectOpen, setOtherProjectOpen] = useState(false);
  const [certificationsOpen, setCertificationsOpen] = useState(false);
  const [onlineCourseOpen, setOnlineCourseOpen] = useState(false);
  const [internshipOpen, setInternshipOpen] = useState(false);
  const [skillsetOpen, setSkillsetOpen] = useState(false);
  const [achivementsOpen, setAchivementsOpen] = useState(false);
  const [socialMediaOpen, setSocialMediaOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [isChecked, setIsChecked] = useState();

  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const [selectedResume, setSelectedResume] = useState("");
  const [modalImage, setModalImage] = useState(null);

  const handleSelect = (resume) => {
    setSelectedResume((prevSelected) => {
      if (prevSelected === resume) {
        console.log(`Deselecting resume: ${resume}`);
        setSelectedTemplate(null);
        return ""; // Deselect if the same resume is clicked again
      } else {
        console.log(`Selecting new resume: ${resume}`);
        if (resume === "resume1") {
          setSelectedTemplate("basic");
        } else if (resume === "resume2") {
          setSelectedTemplate("premium");
        } else if (resume === "resume3") {
          setSelectedTemplate("premiumplus");
        }
        return resume;
      }
    });
  };

  const handleClearSelection = () => {
    console.log(`Clearing selection`);
    setSelectedResume(""); // Clear the selection
  };

  const handleImageClick = (imageSrc) => {
    setModalImage(imageSrc); // Set the clicked image for modal display
  };

  const handleCloseModal = () => {
    setModalImage(null); // Close the modal
  };

  const togglePg = () => setPgOpen(!pgOpen);
  const toggleUg = () => setUgOpen(!ugOpen);
  const toggleDiploma = () => setDiplomaOpen(!diplomaOpen);
  const toggleHslc = () => setHslcOpen(!hslcOpen);
  const toggleSslc = () => setSslcOpen(!sslcOpen);

  const toggleCertifications = (e: React.FormEvent) => {
    e.preventDefault();
    setCertificationsOpen(!certificationsOpen);
  };

  const toggleOnlineCourse = (e: React.FormEvent) => {
    e.preventDefault();
    setOnlineCourseOpen(!onlineCourseOpen);
  };
  const toggleInternship = (e: React.FormEvent) => {
    e.preventDefault();
    setInternshipOpen(!internshipOpen);
  };
  const toggleSkillset = (e: React.FormEvent) => {
    e.preventDefault();
    setSkillsetOpen(!skillsetOpen);
  };
  const toggleOtherProject = (e: React.FormEvent) => {
    e.preventDefault();
    setOtherProjectOpen(!otherProjectOpen);
  };
  const toggleAcademicProject = (e: React.FormEvent) => {
    e.preventDefault();
    setAcademicProjectOpen(!academicProjectOpen);
  };
  const toggleAchivements = (e: React.FormEvent) => {
    e.preventDefault();
    setAchivementsOpen(!achivementsOpen);
  };
  const toggleSocialMedia = (e: React.FormEvent) => {
    e.preventDefault();
    setSocialMediaOpen(!socialMediaOpen);
  };
  const toggleResume = (e: React.FormEvent) => {
    e.preventDefault();
    setResumeOpen(!resumeOpen);
  };

  // const user = useAppSelector((state) => state.userSignIn.user);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [resume, setResume] = useState<File | null>(null);
  const handleResumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setResume(file);
      // Further processing of the file can be done here
    }
  };
  const handleRemoveResume = () => {
    setResume(null);
    // If you're using a ref for the input, you can also reset its value
    if (fileInputRef.current) fileInputRef.current.value = "";
  };
  const [formData, setFormData] = useState({
    rollno: "",
    email: "",
    alternateEmail: "",
    summary: "",
    firstName: "",
    lastName: "",
    phone: "",
    gender: "male",
    dob: "",
    degree: "",
    department: "",
    address: "",
    year: "",
    tenthmarksheet: null,
    twelfthmarksheet: null,
    institution: "",
    semmarksheets: [],
    ugSemMarksheets: [],
    pgSemMarksheets: [],
    diplomaMarksheets: [],
    certificationsCourses: {
      certifications: [
        {
          certificationName: "",
          issuingOrganization: "",
          startDate: "",
          endDate: "",
        },
      ],
      onlineCourses: [],
    },
  });
  const [errors, setErrors] = useState({
    alternateEmail: "",
    address: "",
    dob: "",
    pgCollegeName: "",
    pgGraduationYear: "",
    pgDegree: "",
    pgDepartment: "",
    pgSemMarksheets: [],

    ugCollegeName: "",
    ugGraduationYear: "",
    ugDegree: "",
    ugDepartment: "",
    ugSemMarksheets: [],

    hslcschoolName: "",
    hslcYearOfPassing: "",
    hslctenthmarksheet: null,

    sslcschoolName: "",
    sslcYearOfPassing: "",
    sslctenthmarksheet: null,

    jobTitle: "",
    companyName: "",
    location: "",
    startDate: "",
    endDate: "",
    responsibilitiesAchievements: "",
    projectsWorkedOn: "",

    programmingLanguages: [],
    toolsTechnologies: [],
    others: [],
    softSkills: [],

    // projectExecutionSchema

    // academic project
    academicProjectTitle: "",
    academicDescription: "",
    academicDuration: "",

    //Other Project
    otherProjectTitle: "",
    otherDescription: "",
    otherDuration: "",

    // certification
    certificationName: "",
    issuingOrganization: "",
    certificationsStartDate: "",
    certificationsEndDate: "",
    //onlince Course
    courseName: "",
    platform: "",
    onlineStartDate: "",
    onlineEndDate: "",

    // Achivements
    achivementsName: "",
    achivementsType: "",
    achivementsHeldOn: "",

    // social Media
    linkedInProfileUrl: "",
    personalWebsiteUrl: "",
    gitHubUrl: "",
  });

  const [internships, setInternships] = useState<Internship[]>([
    {
      jobTitle: "",
      companyName: "",
      location: "",
      startDate: "",
      endDate: "",
      responsibilitiesAchievements: "",
      projectsWorkedOn: "",
      internCertificationFile: null,
    },
  ]);
  const [programmingLanguages, setProgrammingLanguages] = useState([""]);
  const [others, setOthers] = useState([""]);
  const [toolsTechnologies, setToolsTechnologies] = useState([""]);
  const [softSkills, setSoftSkills] = useState<string[]>([]);
  const [softSkillsDropdownOpen, setSoftSkillsDropdownOpen] = useState(false);
  const [areaOfInterest, setAreaOfInterest] = useState([""]);

  const convertDateFormat = (dateString) => {
    return dateString ? dateString.split("T")[0] : "";
  };
  // const [achievements, setAchievements] = useState([
  //   {
  //     name: "",
  //     type: "",
  //     heldOn: "",
  //   },
  // ]);

  const [socialMedias, setSocialMedias] = useState({
    linkedInProfileUrl: "",
    personalWebsiteUrl: "",
    gitHubUrl: "",
  });

  useEffect(() => {
    if (id) {
      axios
        .get(`http://localhost:5335/getById/placementregister/${id}`)
        .then((response) => {
          setPlacementRegister(response.data.placementRegisterById);

          if (
            response.data.placementRegisterById.educationalBackground
              .postgraduate
          ) {
            setPgDetails(
              response.data.placementRegisterById.educationalBackground
                .postgraduate
            );
          }
          if (
            response.data.placementRegisterById.educationalBackground
              .undergraduate
          ) {
            setUgDetails(
              response.data.placementRegisterById.educationalBackground
                .undergraduate
            );
          }
          if (
            response.data.placementRegisterById.educationalBackground.diploma
          ) {
            setDiplomaDetails(
              response.data.placementRegisterById.educationalBackground.diploma
            );
          }
          if (
            response.data.placementRegisterById.educationalBackground.diploma
          ) {
            setInternships(
              response.data.placementRegisterById.professionalExperience
                .internships
            );
          }
          const placementData = response.data.placementRegisterById;

          // Set default values from fetched data
          setInternships(
            placementData.professionalExperience.internships || []
          );
          setProgrammingLanguages(
            placementData.professionalExperience.skillset
              .programmingLanguages || [""]
          );
          setOthers(
            placementData.professionalExperience.skillset.others || [""]
          );
          setToolsTechnologies(
            placementData.professionalExperience.skillset.toolsTechnologies || [
              "",
            ]
          );
          setSoftSkills(
            placementData.professionalExperience.skillset.softSkills || []
          );

          // Set default values for academic and personal projects
          setAcademicProjects(
            placementData.projectExecution.academicProjects || [
              {
                projectTitle: "",
                description: "",
                technologiesUsed: ["Technology 1"],
                roleInProject: "",
                duration: "",
                gitHubUrl: "",
              },
            ]
          );
          setPersonalProjects(
            placementData.projectExecution.personalProjects || [
              {
                projectTitle: "",
                description: "",
                technologiesUsed: ["Technology 1"],
                duration: "",
                gitHubUrl: "",
              },
            ]
          );

          setCertifications(
            placementData.certificationsCourses.certifications.map(
              (certification) => ({
                ...certification,
                startDate: convertDateFormat(certification.startDate),
                endDate: convertDateFormat(certification.endDate),
              })
            ) || [
              {
                certificationName: "",
                issuingOrganization: "",
                startDate: "",
                endDate: "",
              },
            ]
          );

          setOnlineCourses(
            placementData.certificationsCourses.onlineCourses.map((course) => ({
              ...course,
              startDate: convertDateFormat(course.startDate),
              endDate: convertDateFormat(course.endDate),
            })) || [
              {
                courseName: "",
                platform: "",
                startDate: "",
                endDate: "",
              },
            ]
          );

          setAchievements(
            placementData.achievements.map((achievement) => ({
              ...achievement,
              heldOn: convertDateFormat(achievement.heldOn),
            })) || [
              {
                name: "",
                type: "",
                heldOn: "",
              },
            ]
          );

          setSocialMedias({
            linkedInProfileUrl:
              placementData.socialMedias.linkedInProfileUrl || "",
            personalWebsiteUrl:
              placementData.socialMedias.personalWebsiteUrl || "",
            gitHubUrl: placementData.socialMedias.gitHubUrl || "",
          });

          setLoading(false);
        })
        .catch((error) => {
          console.error("Error fetching placement register:", error);
          setError(
            error.response?.data?.message[0]?.value || "An error occurred"
          );
          setLoading(false);
        });
    }
  }, [id]);

  //   useEffect(() => {
  //     const fetchPlacementRegister = async () => {
  //         try {
  //             const response = await axios.get(`http://localhost:5335/getById/placementregister/${id}`);
  //             setPlacementRegister(response.data.placementRegisterById);

  //             if (response.data.placementRegisterById.educationalBackground.postgraduate) {
  //                 setPgDetails(response.data.placementRegisterById.educationalBackground.postgraduate);
  //             }
  //             if (response.data.placementRegisterById.educationalBackground.undergraduate) {
  //                 setUgDetails(response.data.placementRegisterById.educationalBackground.undergraduate);
  //             }
  //             if (response.data.placementRegisterById.educationalBackground.diploma) {
  //                 setDiplomaDetails(response.data.placementRegisterById.educationalBackground.diploma);
  //             }
  //             if (response.data.placementRegisterById.educationalBackground.diploma) {
  //                 setInternships(response.data.placementRegisterById.professionalExperience.internships);
  //             }
  //         } catch (error) {
  //             console.error('Error fetching placement register:', error);
  //         }
  //     };

  //     fetchPlacementRegister();
  // }, [id]);

  const validateAlternateEmail = (value: string | any[]) => {
    const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        alternateEmail: "Invalid Email Address...",
      }));
    } else {
      setErrors((prev) => ({ ...prev, alternateEmail: "" }));
    }
  };

  const validateAddress = (value: string | any[]) => {
    const regex = /^[A-Za-z]+(?: [A-Za-z]+)*$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        address: "Invalid Address.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, address: "" }));
    }
  };

  const validateDob = (value: string | any[]) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        dob: "Invalid department name. Only alphabets and single spaces allowed.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, dob: "" }));
    }
  };
  const validateUgCollegeName = (value: string) => {
    const regex = /^[A-Za-z0-9\s',.-]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        ugCollegeName: "Invalid College Name. Only letters and spaces allowed.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, ugCollegeName: "" }));
    }
  };
  const validateUgGraduationYear = (value: string) => {
    const year = parseInt(value, 10);
    if (isNaN(year) || year < 2010 || year > 2050) {
      setErrors((prev) => ({
        ...prev,
        ugGraduationYear: "Invalid Graduation Year",
      }));
    } else {
      setErrors((prev) => ({ ...prev, ugGraduationYear: "" }));
    }
  };

  const validateUgDegree = (value: string) => {
    if (!value) {
      setErrors((prev) => ({
        ...prev,
        ugDegree: "Please select a PG Degree.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, ugDegree: "" }));
    }
  };

  const validateUgDepartment = (value: string) => {
    if (!value) {
      setErrors((prev) => ({
        ...prev,
        ugDepartment: "Please select a Department.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, ugDepartment: "" }));
    }
  };

  const validatePgCollegeName = (value: string) => {
    const regex = /^[A-Za-z0-9\s',.-]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        pgCollegeName: "Invalid College Name",
      }));
    } else {
      setErrors((prev) => ({ ...prev, pgCollegeName: "" }));
    }
  };

  const validatePgGraduationYear = (value: string) => {
    const year = parseInt(value, 10);
    if (isNaN(year) || year < 2010 || year > 2050) {
      setErrors((prev) => ({
        ...prev,
        pgGraduationYear: "Invalid Graduation Year",
      }));
    } else {
      setErrors((prev) => ({ ...prev, pgGraduationYear: "" }));
    }
  };

  const validatePgDegree = (value: string) => {
    if (!value) {
      setErrors((prev) => ({
        ...prev,
        pgDegree: "Please select a PG Degree.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, pgDegree: "" }));
    }
  };

  const validatePgDepartment = (value: string) => {
    if (!value) {
      setErrors((prev) => ({
        ...prev,
        pgDepartment: "Please select a Department.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, pgDepartment: "" }));
    }
  };

  const validateHslcSchoolName = (value: string) => {
    const regex = /^[A-Za-z0-9\s'-]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        hslcschoolName: "Invalid School Name.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, hslcschoolName: "" }));
    }
  };
  const validateHslcYearOfPassing = (value: string) => {
    const year = parseInt(value, 10);
    if (isNaN(year) || year < 2010 || year > 2050) {
      setErrors((prev) => ({
        ...prev,
        hslcYearOfPassing: "Invalid Graduation Year",
      }));
    } else {
      setErrors((prev) => ({ ...prev, hslcYearOfPassing: "" }));
    }
  };

  const validateSslcSchoolName = (value: string) => {
    const regex = /^[A-Za-z0-9\s'-]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        sslcschoolName: "Invalid School Name",
      }));
    } else {
      setErrors((prev) => ({ ...prev, sslcschoolName: "" }));
    }
  };

  const validateSslcYearOfPassing = (value: string) => {
    const year = parseInt(value, 10);
    if (isNaN(year) || year < 2010 || year > 2050) {
      setErrors((prev) => ({
        ...prev,
        sslcYearOfPassing: "Invalid Graduation Year",
      }));
    } else {
      setErrors((prev) => ({ ...prev, sslcYearOfPassing: "" }));
    }
  };

  // InternShip
  const validateJobTitle = (value: string) => {
    const regex = /^[A-Za-z\s]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        jobTitle: "Invalid JobTitle",
      }));
    } else {
      setErrors((prev) => ({ ...prev, jobTitle: "" }));
    }
  };

  const validateCompanyName = (value: string) => {
    const regex = /^[A-Za-z\s'-\.]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        companyName: "Invalid Company Name",
      }));
    } else {
      setErrors((prev) => ({ ...prev, companyName: "" }));
    }
  };

  const validateStartDate = (value: string | any[]) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        startDate: "fill the start Date",
      }));
    } else {
      setErrors((prev) => ({ ...prev, startDate: "" }));
    }
  };

  const validateEndDate = (value: string | any[]) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        endDate: "fill the end Date",
      }));
    } else {
      setErrors((prev) => ({ ...prev, endDate: "" }));
    }
  };

  const validateLocation = (value: string) => {
    const regex = /^[A-Za-z\s'-]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        location: "Invalid location",
      }));
    } else {
      setErrors((prev) => ({ ...prev, location: "" }));
    }
  };

  const validateResponsibilitiesAchievements = (value: string) => {
    const regex = /^[A-Za-z\s'-]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        responsibilitiesAchievements: "Invalid Responsibilities Achievements",
      }));
    } else {
      setErrors((prev) => ({ ...prev, responsibilitiesAchievements: "" }));
    }
  };

  const validateProjectsWorkedOn = (value: string) => {
    const regex = /^[A-Za-z\s'-]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        projectsWorkedOn: "Invalid projectsWorkedOn",
      }));
    } else {
      setErrors((prev) => ({ ...prev, projectsWorkedOn: "" }));
    }
  };

  // academic project

  const validateAcademicProjectTitle = (value: string) => {
    const regex = /^[A-Za-z\s'-]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        academicProjectTitle: "Invalid Project Title",
      }));
    } else {
      setErrors((prev) => ({ ...prev, academicProjectTitle: "" }));
    }
  };

  const validateAcademicDescription = (value: string) => {
    const regex = /^[A-Za-z0-9\s.,;:'"!@#$%^&*()_+=-]*$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        academicDescription: "Invalid Description",
      }));
    } else {
      setErrors((prev) => ({ ...prev, academicDescription: "" }));
    }
  };

  const validateAcademicDuration = (value: string) => {
    const regex = /^[A-Za-z0-9\s]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        academicDuration: "invalid duraion",
      }));
    } else {
      setErrors((prev) => ({ ...prev, academicDuration: "" }));
    }
  };

  // other Project

  const validateOtherProjectTitle = (value: string) => {
    const regex = /^[A-Za-z\s'-]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        otherProjectTitle: "Invalid Project Title",
      }));
    } else {
      setErrors((prev) => ({ ...prev, otherProjectTitle: "" }));
    }
  };

  const validateOtherDescription = (value: string) => {
    const regex = /^[A-Za-z0-9\s.,;:'"!@#$%^&*()_+=-]*$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        otherDescription: "Invalid Description",
      }));
    } else {
      setErrors((prev) => ({ ...prev, otherDescription: "" }));
    }
  };

  const validateOtherDuration = (value: string) => {
    const regex = /^[A-Za-z0-9\s]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        otherDuration: "invalid duraion",
      }));
    } else {
      setErrors((prev) => ({ ...prev, otherDuration: "" }));
    }
  };

  // certification
  const validateCertificationName = (value: string) => {
    const regex = /^[A-Za-z\s'-]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        certificationName: "Invalid Certification Name",
      }));
    } else {
      setErrors((prev) => ({ ...prev, certificationName: "" }));
    }
  };

  const validateIssuingOrganization = (value: string) => {
    const regex = /^[A-Za-z\s'-\.]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        issuingOrganization: "Invalid Issuing Organization",
      }));
    } else {
      setErrors((prev) => ({ ...prev, issuingOrganization: "" }));
    }
  };

  const validateCertificationsStartDate = (value: string | any[]) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        certificationsStartDate: "fill the start Date",
      }));
    } else {
      setErrors((prev) => ({ ...prev, certificationsStartDate: "" }));
    }
  };

  const validateCertificationsEndDate = (value: string | any[]) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        certificationsEndDate: "fill the End Date",
      }));
    } else {
      setErrors((prev) => ({ ...prev, certificationsEndDate: "" }));
    }
  };

  // onlince course

  const validateCourseName = (value: string) => {
    const regex = /^[A-Za-z\s]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        courseName: "Invalid Course Name",
      }));
    } else {
      setErrors((prev) => ({ ...prev, courseName: "" }));
    }
  };

  const validatePlatform = (value: string) => {
    const regex = /^[A-Za-z0-9\s-_]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        platform: "Invalid platform",
      }));
    } else {
      setErrors((prev) => ({ ...prev, platform: "" }));
    }
  };

  const validateOnlineStartDate = (value: string | any[]) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        onlineStartDate: "fill the start Date",
      }));
    } else {
      setErrors((prev) => ({ ...prev, onlineStartDate: "" }));
    }
  };

  const validateOnlineEndDate = (value: string | any[]) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        onlineEndDate: "fill the End Date",
      }));
    } else {
      setErrors((prev) => ({ ...prev, onlineEndDate: "" }));
    }
  };

  // Achivements
  const validateAchivementsName = (value: string) => {
    const regex = /^[A-Za-zÀ-ÖØ-öø-ÿ\s'-]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        achievementsName: "Invalid Achievements Name",
      }));
    } else {
      setErrors((prev) => ({ ...prev, achievementsName: "" }));
    }
  };

  const validateAchivementsType = (value: string) => {
    const regex = /^[A-Za-z\s]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        achivementsType: "Invalid Achivements Type",
      }));
    } else {
      setErrors((prev) => ({ ...prev, achivementsType: "" }));
    }
  };

  const validateAchivementsHeldOn = (value: string | any[]) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        achivementsHeldOn: "fill the achivements HeldOn",
      }));
    } else {
      setErrors((prev) => ({ ...prev, achivementsHeldOn: "" }));
    }
  };

  // social media
  const validateLinkedInProfileUrl = (value: string) => {
    const regex =
      /^(https?:\/\/)?(www\.)?linkedin\.com\/(in|pub|profile)\/[a-zA-Z0-9_-]+\/?$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        linkedInProfileUrl: "Invalid LinkedIn Profile URL",
      }));
    } else {
      setErrors((prev) => ({ ...prev, linkedInProfileUrl: "" }));
    }
  };

  const validatePersonalWebsiteUrl = (value: string) => {
    const regex =
      /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[a-zA-Z0-9-._~:?#@!$&'()*+,;=%]*)?$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        personalWebsiteUrl: "Invalid personal Website URL",
      }));
    } else {
      setErrors((prev) => ({ ...prev, personalWebsiteUrl: "" }));
    }
  };

  const validateGitHubUrl = (value: string) => {
    const regex =
      /^(https?:\/\/)?(www\.)?github\.com\/[A-Za-z0-9_-]+(\/[A-Za-z0-9_-]+)*\/?$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        gitHubUrl: "Invalid GitHub URL",
      }));
    } else {
      setErrors((prev) => ({ ...prev, gitHubUrl: "" }));
    }
  };


  const isLastInternshipValid = (internship: any) => {
    return (
      internship.jobTitle &&
      internship.companyName &&
      internship.location &&
      internship.startDate &&
      internship.endDate &&
      internship.responsibilitiesAchievements &&
      internship.projectsWorkedOn
    );
  };
  const isLastAcademicProjectValid = (project: any) => {
    return (
      project.projectTitle &&
      project.description &&
      
      project.duration
    );
  };

  const isLastPersonalProjectValid = (project: any) => {
    return project.projectTitle && project.description && project.duration;
  };
  const isLastCertificationsValid = (certification: any) => {
    return (
      certification.certificationName &&
      certification.issuingOrganization &&
      certification.startDate &&
      certification.endDate
    );
  };
  const isLastOnlineCoursesValid = (course: any) => {
    return (
      course.courseName && course.platform && course.startDate && course.endDate
    );
  };
  const isLastAchivementsValid = (achivement: any) => {
    return achivement.name && achivement.type && achivement.heldOn;
  };

  const [pg, setPg] = useState(false);
  const [ug, setUg] = useState(true);
  const [degrees, setDegrees] = useState([]);
  const [pgDegrees, setPgDegrees] = useState([]);
  const [ugDegrees, setUgDegrees] = useState([]);
  const [diplomaDegrees, setDiplomaDegrees] = useState([]);
  const [pgDetails, setPgDetails] = useState({
    collegeName: "",
    degree: "",
    department: "",
    graduationYear: "",
    pgSemMarksheets: [],
    hasHistoryOfArrears: "", // Default value
    currentArrears: "",
    clearedArrears: "",
    totalArrears: "",
    marksheet: [
      {
        pgSemMarksheets: [],
        gpa: "",
      },
    ],
  });
  const [ugDetails, setUgDetails] = useState({
    collegeName: "",
    degree: "",
    department: "",
    graduationYear: "",
    ugSemMarksheets: [],
    hasHistoryOfArrears: "", // Add this line
    totalArrears: "",
    currentArrears: "",
    clearedArrears: "",
    marksheet: [
      {
        ugSemMarksheets: [],
        gpa: "",
      },
    ],
  });
  const [hslc, setHslc] = useState({
    schoolName: "",
    YearOfPassing: "",
    tenthmarksheet: null,
  });
  const [sslc, setSslc] = useState({
    schoolName: "",
    YearOfPassing: "",
    twelfthmarksheet: null,
  });

  const [diploma, setDiploma] = useState(false);

  const [diplomaDetails, setDiplomaDetails] = useState({
    collegeName: "",
    degree: "",
    department: "",
    graduationYear: "",
    diplomaMarksheets: [],
    hasHistoryOfArrears: "", // Add this line
    totalArrears: "",
    currentArrears: "",
    clearedArrears: "",
    marksheet: [
      {
        diplomaMarksheets: [],
        gpa: "",
      },
    ],
  });
  useEffect(() => {
    const fetchDegrees = async () => {
      try {
        const response = await axios.get(
          "http://localhost:5335/getAll/educationinfo"
        );
        setDegrees(response.data.getAllEducationInfo);

        response.data.getAllEducationInfo.forEach(
          (getAllEducationInfo: { graduate: any }) => {
            console.log("getAllEducationInfo", getAllEducationInfo.graduate);
          }
        );

        const pgDegrees = response.data.getAllEducationInfo.filter(
          (info: { graduate: string }) => info.graduate === "pg"
        );
        setPgDegrees(pgDegrees);

        pgDegrees.forEach((pgDegree: { graduate: any }) => {
          console.log("pgDegree", pgDegree.graduate);
        });

        const ugDegrees = response.data.getAllEducationInfo.filter(
          (info: { graduate: string }) => info.graduate === "ug"
        );
        setUgDegrees(ugDegrees);

        ugDegrees.forEach((ugDegree: { graduate: any }) => {
          console.log("ugDegree:", ugDegree.graduate);
        });

        const diplomaDegrees = response.data.getAllEducationInfo.filter(
          (info: { graduate: string }) => info.graduate === "diploma"
        );
        setDiplomaDegrees(diplomaDegrees);

        diplomaDegrees.forEach((diplomaDegree: { graduate: any }) => {
          console.log("diplomaDegree:", diplomaDegree.graduate);
        });
      } catch (error) {
        console.error("Error fetching education info:", error);
      }
    };
    fetchDegrees();
  }, []);
  // const handleCheckboxChange = (field) => {
  //   setPgDetails((prevState) => ({
  //     ...prevState,
  //     [field]: !prevState[field],
  //   }));
  // };

  const handleInputChange = (field, value) => {
    setPgDetails((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };
  const handleDiplomaInputChange = (field, value) => {
    setDiplomaDetails((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };

  const handleUgInputChange = (field, value) => {
    setUgDetails((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };
  const handleArrearsChange = (value) => {
    setPgDetails((prev) => ({
      ...prev,
      hasHistoryOfArrears: value ? "yes" : "no", // Update based on selection
    }));
  };
  const handleUGArrearsChange = (value, type) => {
    setUgDetails((prev) => ({
      ...prev,
      hasHistoryOfArrears: value ? "yes" : "no", // Update based on selection
    }));
  };
  const handleDiplomaArrearsChange = (value, type) => {
    setDiplomaDetails((prev) => ({
      ...prev,
      hasHistoryOfArrears: value ? "yes" : "no", // Update based on selection
    }));
  };

  const handleToggle = (type: string) => {
    switch (type) {
      case "pg":
        setPg(!pg);
        break;
      case "diploma":
        setDiploma(!diploma);
        break;
      case "hslc":
        setHslc(!hslc);
        break;
      default:
        break;
    }
  };
  const handleImageChange = (e: { target: { name: any; files: any } }) => {
    const { name, files } = e.target;
    if (name === "ugSemMarksheets" || name === "pgSemMarksheets") {
      setFormData((prevFormData) => ({
        ...prevFormData,
        [name]: files ? Array.from(files) : [],
      }));
    } else {
      setFormData((prevFormData) => ({
        ...prevFormData,
        [name]: files ? files[0] : null,
      }));
    }
  };

  const handleChange = (event: string | ChangeEvent<HTMLInputElement>) => {
    const { target } = event || {};
    if (target) {
      const { name, value, type, checked } = target;
      if (type === "radio" || type === "checkbox") {
        setFormData((prev) => ({
          ...prev,
          [name]: type === "checkbox" ? checked : value,
        }));
      } else if (target.dataset.level) {
        const { level, field } = target.dataset;
        let details;
        let setDetails;
        let emptySemMarksheets;

        if (level === "pg") {
          details = pgDetails;
          setDetails = setPgDetails;
          emptySemMarksheets = { pgSemMarksheets: [] };
        } else if (level === "ug") {
          details = ugDetails;
          setDetails = setUgDetails;
          emptySemMarksheets = { ugSemMarksheets: [] };
        } else if (level === "diploma") {
          details = diplomaDetails;
          setDetails = setDiplomaDetails;
          emptySemMarksheets = { diplomaMarksheets: [] };
        }

        const updatedDetails = {
          ...details,
          [field]: value,
          ...(field === "degree" || field === "department"
            ? emptySemMarksheets
            : {}),
        };
        setDetails(updatedDetails);
      } else {
        setFormData((prev) => ({
          ...prev,
          [name]: value,
        }));
      }
    }
  };

  // Separate handler for Select component value changes
  const handleSelectChange = (level: string, field: string, value: string) => {
    if (level === "pg") {
      setPgDetails((prev) => ({
        ...prev,
        [field]: value,
        ...(field === "degree" || field === "department"
          ? { pgSemMarksheets: [] }
          : {}),
      }));
      if (field === "numberOfArrears" && value === "no") {
        setPgDetails((prevState) => ({
          ...prevState,
          arrearCount: "",
        }));
      }
      if (field === "collegeName") {
        validatePgCollegeName(value);
      }
      if (field === "graduationYear") {
        validatePgGraduationYear(value);
      }
      if (field === "degree") {
        validatePgDegree(value);
      }
      if (field === "department") {
        validatePgDepartment(value);
      }
    } else if (level === "ug") {
      setUgDetails((prev) => ({
        ...prev,
        [field]: value,
        ...(field === "degree" || field === "department"
          ? { ugSemMarksheets: [] }
          : {}),
      }));
      if (field === "collegeName") {
        validateUgCollegeName(value);
      }
      if (field === "graduationYear") {
        validateUgGraduationYear(value);
      }

      if (field === "degree") {
        validateUgDegree(value);
      }
      if (field === "department") {
        validateUgDepartment(value);
      }
    } else if (level === "diploma") {
      setDiplomaDetails((prev) => ({
        ...prev,
        [field]: value,
        ...(field === "degree" || field === "department"
          ? { diplomaMarksheets: [] }
          : {}),
      }));
    }
  };
  const handleUgSemesterChange = (index, field, value) => {
    const newMarksheet = [...ugDetails.marksheet];
    if (field === "marksheet") {
      newMarksheet[index] = { ...newMarksheet[index], [field]: value };
    } else {
      newMarksheet[index] = { ...newMarksheet[index], [field]: value };
    }
    setUgDetails((prev) => ({ ...prev, marksheet: newMarksheet }));
  };

  const handleSemesterChange = (
    level: string,
    index: number,
    field: string,
    value: string | File
  ) => {
    if (level === "pg") {
      const newSemesters = [...pgDetails.pgSemMarksheets];
      newSemesters[index] = { ...newSemesters[index], [field]: value };
      setPgDetails((prev) => ({ ...prev, pgSemMarksheets: newSemesters }));
    } else if (level === "ug") {
      const newSemesters = [...ugDetails.marksheet.ugSemMarksheets];
      newSemesters[index] = { ...newSemesters[index], [field]: value };
      setUgDetails((prev) => ({ ...prev, ugSemMarksheets: newSemesters }));
    } else if (level === "diploma") {
      const newSemesters = [...diplomaDetails.diplomaMarksheets];
      newSemesters[index] = { ...newSemesters[index], [field]: value };
      setDiplomaDetails((prev) => ({
        ...prev,
        diplomaMarksheets: newSemesters,
      }));
    }
  };

  const addSemester = (level: string) => {
    const degreeDetails = degrees.find((deg) => {
      if (level === "pg") {
        return (
          pgDetails.degree === deg.degree &&
          pgDetails.department === deg.department
        );
      } else if (level === "ug") {
        return (
          ugDetails.degree === deg.degree &&
          ugDetails.department === deg.department
        );
      } else if (level === "diploma") {
        return (
          diplomaDetails.degree === deg.degree &&
          diplomaDetails.department === deg.department
        );
      }
    });

    if (degreeDetails) {
      if (
        level === "pg" &&
        pgDetails.pgSemMarksheets.length < degreeDetails.semester
      ) {
        setPgDetails((prev) => ({
          ...prev,
          pgSemMarksheets: [
            ...prev.pgSemMarksheets,
            {
              semester: prev.pgSemMarksheets.length + 1,
              gpa: "",
              marksheet: null,
            },
          ],
        }));
      } else if (
        level === "ug" &&
        ugDetails.ugSemMarksheets.length < degreeDetails.semester
      ) {
        setUgDetails((prev) => ({
          ...prev,
          ugSemMarksheets: [
            ...prev.ugSemMarksheets,
            {
              semester: prev.ugSemMarksheets.length + 1,
              gpa: "",
              marksheet: null,
            },
          ],
        }));
      } else if (
        level === "diploma" &&
        diplomaDetails.diplomaMarksheets.length < degreeDetails.semester
      ) {
        setDiplomaDetails((prev) => ({
          ...prev,
          diplomaMarksheets: [
            ...prev.diplomaMarksheets,
            {
              semester: prev.diplomaMarksheets.length + 1,
              gpa: "",
              marksheet: null,
            },
          ],
        }));
      }
    }
  };

  const removeSemester = (level: string, index: number) => {
    if (level === "pg") {
      const newSemesters = [...pgDetails.pgSemMarksheets];
      newSemesters.splice(index, 1);
      setPgDetails((prev) => ({ ...prev, pgSemMarksheets: newSemesters }));
    } else if (level === "ug") {
      const newSemesters = [...ugDetails.ugSemMarksheets];
      newSemesters.splice(index, 1);
      setUgDetails((prev) => ({ ...prev, ugSemMarksheets: newSemesters }));
    } else if (level === "diploma") {
      const newSemesters = [...diplomaDetails.diplomaMarksheets];
      newSemesters.splice(index, 1);
      setDiplomaDetails((prev) => ({
        ...prev,
        diplomaMarksheets: newSemesters,
      }));
    }
  };

  const calculateCgpa = (marksheet) => {
    if (!marksheet || marksheet.length === 0) return 0;
    const totalGpa = marksheet.reduce(
      (acc, sem) => acc + parseFloat(sem.gpa || 0),
      0
    );
    return (totalGpa / marksheet.length).toFixed(2);
  };
  type Internship = {
    jobTitle: string;
    companyName: string;
    location: string;
    startDate: string;
    endDate: string;
    responsibilitiesAchievements: string;
    projectsWorkedOn: string;
    internCertificationFile: File | null;  // Add this line
  };

  interface InternshipMetadata {
    jobTitle: string;
    companyName: string;
    location: string;
    startDate: string;
    endDate: string;
    responsibilitiesAchievements: string;
    projectsWorkedOn: string;
    fileName: string | undefined;
    index: number;
  }

  const InternshipFileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    InternshipFileInputRefs.current = InternshipFileInputRefs.current.slice(0, internships.length);
  }, [internships]);
  const handleInternshipChange = (
    index: number,
    key: keyof Internship,
    value: string
  ) => {
    const updatedInternships = internships.map((internship, i) =>
      i === index ? { ...internship, [key]: value } : internship
    );
    setInternships(updatedInternships);
  };
  const handleInternShipFileChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const newInternships = internships.map((internship, i) =>
        i === index ? { ...internship, internCertificationFile: file } : internship
      );
      setInternships(newInternships);
    }
  };

  const removeInternshipFile = (index: number) => {
    const newInternships = internships.map((internship, i) =>
      i === index ? { ...internship, internCertificationFile: null } : internship
    );
    setInternships(newInternships);
    if (InternshipFileInputRefs.current[index]) {
      InternshipFileInputRefs.current[index]!.value = '';
    }
  };

  const handleAddInternship = () => {
    setInternships([
      ...internships,
      {
        jobTitle: "",
        companyName: "",
        location: "",
        startDate: "",
        endDate: "",
        responsibilitiesAchievements: "",
        projectsWorkedOn: "",
        internCertificationFile: null,
      },
    ]);
  };

  const handleRemoveInternship = (index: number) => {
    const updatedInternships = internships.filter((_, i) => i !== index);
    setInternships(updatedInternships);
  };

  const handleProgrammingLanguagesChange = (index: number, value: string) => {
    const updatedLanguages = [...programmingLanguages];
    updatedLanguages[index] = value;
    setProgrammingLanguages(updatedLanguages);
  };

  const handleAddProgrammingLanguage = () => {
    setProgrammingLanguages([...programmingLanguages, ""]);
  };

  const handleRemoveProgrammingLanguage = (index: number) => {
    const updatedLanguages = programmingLanguages.filter((_, i) => i !== index);
    setProgrammingLanguages(updatedLanguages);
  };

  const handleAreaOfInterest = (index: number, value: string) => {
    const updatedArea = [...areaOfInterest];
    updatedArea[index] = value;
    setAreaOfInterest(updatedArea);
  };

  const handleAddAreaOfInterest = () => {
    setAreaOfInterest([...areaOfInterest, ""]);
  };

  const handleRemoveAreaOfInterest = (index: number) => {
    const updatedArea = areaOfInterest.filter((_, i) => i !== index);
    setAreaOfInterest(updatedArea);
  };

  const handleOthersChange = (index: number, value: string) => {
    const updatedOthers = [...others];
    updatedOthers[index] = value;
    setOthers(updatedOthers);
  };

  const handleAddOther = () => {
    setOthers([...others, ""]);
  };

  const handleRemoveOther = (index: number) => {
    const updatedOthers = others.filter((_, i) => i !== index);
    setOthers(updatedOthers);
  };

  const handleToolsTechnologiesChange = (index: number, value: string) => {
    const updatedTools = [...toolsTechnologies];
    updatedTools[index] = value;
    setToolsTechnologies(updatedTools);
  };

  const handleAddToolTechnology = () => {
    setToolsTechnologies([...toolsTechnologies, ""]);
  };

  const handleRemoveToolTechnology = (index: number) => {
    const updatedTools = toolsTechnologies.filter((_, i) => i !== index);
    setToolsTechnologies(updatedTools);
  };

  const handleSoftSkillsChange = (value: string) => {
    if (softSkills.includes(value)) {
      setSoftSkills(softSkills.filter((skill) => skill !== value));
    } else {
      setSoftSkills([...softSkills, value]);
    }
  };

  const toggleSoftSkillsDropdown = () => {
    setSoftSkillsDropdownOpen(!softSkillsDropdownOpen);
  };

  const closeSoftSkillsDropdown = () => {
    setSoftSkillsDropdownOpen(false);
  };

  const [academicProjects, setAcademicProjects] = useState([
    {
      projectTitle: "",
      description: "",
      technologiesUsed: ["Technology 1"],
      singleOrGroup: "single",
      duration: "",
      gitHubUrl: "",
    },
  ]);
  const [personalProjects, setPersonalProjects] = useState([
    {
      projectTitle: "",
      description: "",
      technologiesUsed: ["Technology 1"],
      singleOrGroup: "single",
      duration: "",
      gitHubUrl: "",
    },
  ]);

  const handleProjectChange = (
    type: string,
    index: number,
    field: string,
    value: string
  ) => {
    const projects =
      type === "academic" ? [...academicProjects] : [...personalProjects];
    projects[index] = {
      ...projects[index],
      [field]: value,
    };

    if (type === "academic") {
      setAcademicProjects(projects);
    } else {
      setPersonalProjects(projects);
    }
  };

  const addProject = (type: string) => {
    const newProject = {
      projectTitle: "",
      description: "",
      technologiesUsed: [],
      singleOrGroup: "single",
      duration: "",
      gitHubUrl: "",
    };
    if (type === "academic") {
      setAcademicProjects([...academicProjects, newProject]);
    } else {
      setPersonalProjects([...personalProjects, newProject]);
    }
  };

  const removeProject = (type: string, index: number) => {
    const projects =
      type === "academic" ? [...academicProjects] : [...personalProjects];
    projects.splice(index, 1);
    if (type === "academic") {
      setAcademicProjects(projects);
    } else {
      setPersonalProjects(projects);
    }
  };

  const handleKeyPress = (
    type: string,
    index: string | number,
    e: KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const value = e.target.value.trim();
      if (value) {
        const projects =
          type === "academic" ? [...academicProjects] : [...personalProjects];
        const technologiesUsed = [...projects[index].technologiesUsed, value];
        projects[index] = {
          ...projects[index],
          technologiesUsed,
        };

        if (type === "academic") {
          setAcademicProjects(projects);
        } else {
          setPersonalProjects(projects);
        }
        e.target.value = "";
      }
    }
  };

  const handleBadgeRemove = (
    type: string,
    projectIndex: string | number,
    techIndex: number
  ) => {
    const projects =
      type === "academic" ? [...academicProjects] : [...personalProjects];
    projects[projectIndex].technologiesUsed.splice(techIndex, 1);
    if (type === "academic") {
      setAcademicProjects(projects);
    } else {
      setPersonalProjects(projects);
    }
  };

  const renderTechnologiesInput = (type: string, index: number) => {
    const projects = type === "academic" ? academicProjects : personalProjects;
    return (
      <div className="relative flex items-center flex-wrap border p-2 rounded overflow-x-auto">
        {projects[index].technologiesUsed.map((tech, techIndex) => (
          <Badge key={techIndex} className="mr-2 mb-2 flex items-center">
            {tech}
            <button
              type="button"
              className="ml-1 text-white-500"
              onClick={() => handleBadgeRemove(type, index, techIndex)}
            >
              ×
            </button>
          </Badge>
        ))}
        <input
          type="text"
          placeholder="Enter technology and press Enter"
          onKeyDown={(e) => handleKeyPress(type, index, e)}
          className="flex-grow p-2 outline-none"
          style={{ flex: "1 0 auto", minWidth: "200px" }}
        />
      </div>
    );
  };


  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const onlinecourseFileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const achivementFileInputRefs = useRef<(HTMLInputElement | null)[]>([]);


  type Certification = {
    certificationName: string;
    issuingOrganization: string;
    startDate: string;
    endDate: string;
    certificationFile: File | null;
  };
  interface CertificationMetadata {
    certificationName: string;
    issuingOrganization: string;
    startDate: string;
    endDate: string;
    fileName: string | undefined;
    index: number;
  }

  type CertificationKey = keyof Certification;

  const [certifications, setCertifications] = useState<Certification[]>([
    {
      certificationName: "",
      issuingOrganization: "",
      startDate: "",
      endDate: "",
      certificationFile: null,
    },
  ]);
  useEffect(() => {
    fileInputRefs.current = fileInputRefs.current.slice(0, certifications.length);
  }, [certifications]);

  type OnlineCourse = {
    courseName: string;
    platform: string;
    startDate: string;
    endDate: string;
    onlinecourseFile: File | null;
  };

  interface OnlineCourseMetadata {
    courseName: string;
    platform: string;
    startDate: string;
    endDate: string;
    fileName: string | undefined;
    index: number;
  }
  const [onlineCourses, setOnlineCourses] = useState<OnlineCourse[]>([
    {
      courseName: "",
      platform: "",
      startDate: "",
      endDate: "",
      onlinecourseFile: null,
    },
  ]);
  useEffect(() => {
    onlinecourseFileInputRefs.current = onlinecourseFileInputRefs.current.slice(0, onlineCourses.length);
  }, [onlineCourses]);



  const handleCertificationChange = (
    index: number,
    key: CertificationKey,
    value: string | File | null
  ) => {
    setCertifications(prevCertifications =>
      prevCertifications.map((cert, i) =>
        i === index
          ? {
            ...cert,
            [key]: key === 'certificationFile'
              ? (value as File | null)
              : (value as string)
          }
          : cert
      )
    );
  };
  const handleFileChange = (index: any, e: any) => {
    const file = e.target.files[0];
    if (file) {
      const newCertifications = [...certifications];
      newCertifications[index].certificationFile = file;
      setCertifications(newCertifications);
    }
  };

  const removeCertificationFile = (index: any) => {
    const newCertifications = [...certifications];
    newCertifications[index].certificationFile = null;
    setCertifications(newCertifications);
    if (fileInputRefs.current[index]) {
      fileInputRefs.current[index].value = '';
    }
  };



  type OnlinecourseKey = keyof OnlineCourse;

  const handleOnlineCourseChange = (
    index: number,
    key: OnlinecourseKey,
    value: string | File | null
  ) => {
    setOnlineCourses(prevCourses =>
      prevCourses.map((course, i) =>
        i === index
          ? {
            ...course,
            [key]: key === 'onlinecourseFile'
              ? (value as File | null)
              : (value as string)
          }
          : course
      )
    );
  };

  const handleAddCertification = () => {
    setCertifications([
      ...certifications,
      {
        certificationName: "",
        issuingOrganization: "",
        startDate: "",
        endDate: "",
        certificationFile: null,

      },
    ]);
  };

  const handleRemoveCertification = (index: number) => {
    const updatedCertifications = certifications.filter((_, i) => i !== index);
    setCertifications(updatedCertifications);
  };

  const handleAddOnlineCourse = () => {
    setOnlineCourses([
      ...onlineCourses,
      {
        courseName: "",
        platform: "",
        startDate: "",
        endDate: "",
        onlinecourseFile: null,
      },
    ]);
  };

  const handleRemoveOnlineCourse = (index: number) => {
    const updatedOnlineCourses = onlineCourses.filter((_, i) => i !== index);
    setOnlineCourses(updatedOnlineCourses);
  };

  const handleOnlinecourseFileChange = (index: any, e: any) => {
    const file = e.target.files[0];
    if (file) {
      const newOnlineCourses = [...onlineCourses];
      newOnlineCourses[index].onlinecourseFile = file;
      setOnlineCourses(newOnlineCourses);
    }
  };

  const removeOnlinecourseFile = (index: any) => {
    const newOnlineCourses = [...onlineCourses];
    newOnlineCourses[index].onlinecourseFile = null;
    setOnlineCourses(newOnlineCourses);
    if (onlinecourseFileInputRefs.current[index]) {
      onlinecourseFileInputRefs.current[index].value = '';
    }
  };

  const [achivements, setAchivements] = useState<Achivements[]>([
    {
      name: "",
      type: "",
      heldOn: "",
      achievementsCertifiction: null,
    },
  ]);

  useEffect(() => {
    achivementFileInputRefs.current = achivementFileInputRefs.current.slice(0, achivements.length);
  }, [achivements]);

  type Achivements = {
    name: string;
    type: string;
    heldOn: string;
    achievementsCertifiction: File | null;
  };

  interface AchievementMetadata {
    name: string;
    type: string;
    heldOn: string;
    fileName: string | undefined;
    index: number;
  }

  type AchivementsKey = keyof Achivements;

  const handleAchivementsChange = (
    index: number,
    key: AchivementsKey,
    value: string | File | null
  ) => {
    const updatedAchivements = achivements.map((achievement, i) => {
      if (i === index) {
        if (key === 'achievementsCertifiction') {
          // Handle File type separately
          return { ...achievement, [key]: value as File | null };
        } else {
          // Handle string types
          return { ...achievement, [key]: value as string };
        }
      }
      return achievement;
    });
    setAchivements(updatedAchivements);
  };

  const handleAchivementsFileChange = (index: any, e: any) => {
    const file = e.target.files[0];
    if (file) {
      const newAchivements = [...achivements];
      newAchivements[index].achievementsCertifiction = file;
      setAchivements(newAchivements);
    }
  };

  const removeAchivementsFile = (index: any) => {
    const newAchivements = [...achivements];
    newAchivements[index].achievementsCertifiction = null;
    setAchivements(newAchivements);
    if (achivementFileInputRefs.current[index]) {
      achivementFileInputRefs.current[index].value = '';
    }
  };

  const handleAddAchivements = () => {
    setAchivements([
      ...achivements,
      {
        name: "",
        type: "",
        heldOn: "",
        achievementsCertifiction: null,
      },
    ]);
  };

  const handleRemoveAchivements = (index: number) => {
    const updatedAchivements = achivements.filter((_, i) => i !== index);
    setAchivements(updatedAchivements);
  };


  const handleSocialMediaChange = (key, value) => {
    setSocialMedias({
      ...socialMedias,
      [key]: value,
    });
  };

  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token: cookies.token })).then(
        (action: { payload: { user: any } }) => {
          if (action.payload?.user) {
            const userData: User = action.payload.user;
            setFormData((prevData) => ({
              ...prevData,
              institution: userData?.institution?._id,
              role: userData?.role?._id,
            }));
          }
        }
      );
    }
  }, [cookies.token, dispatch]);

  useEffect(() => {
    if (user && user.user) {
      setFormData({
        ...formData,
        email: user.user.email || "",
        alternateEmail: user.user.alternateEmail || "",
        firstName: user.user.firstName || "",
        lastName: user.user.lastName || "",
        phone: user.user.phone || "",
        address: user.user.address || "",
        rollno: user.user.rollno || "",
        degree: user.user.degree || "",
        department: user.user.department || "",
        year: user.user.year || "",
        startYear: user.user.startYear || "",
      });
    } else {
      console.log("User data is not available.");
    }
  }, [user]);

  type FormDataType = {
    rollno: string;
    email: string;
    alternateEmail: string;
    firstName: string;
    lastName: string;
    phone: string;
    gender: string;
    dob: string;
    summary: string;
    degree: string;
    department: string;
    address: string;
    year: string;
    startYear: string;
    resume: null | string;
    twelfthmarksheet?: string | null;
  } & Object;

  type ErrorType = {
    rollno: string;
    email: string;
    alternateEmail: string;
    firstName: string;
    lastName: string;
    phone: string;
    gender: string;
    dob: string;
    degree: string;
    department: string;
    address: string;
    year: string;
    startYear: string;
    resume: null | string;
    twelfthmarksheet?: string | null;
  } & Object;

  // Use a type assertion with unknown first, then to FormDataType
  const typedFormData = formData as unknown as FormDataType;
  const typedError = errors as unknown as ErrorType;

  function handleNext() {
    const tabTriggers = Array.from(document.querySelectorAll('[role="tab"]'));
    const currentTab = tabTriggers.find(
      (tab) => tab.getAttribute("aria-selected") === "true"
    );
    if (!currentTab) return;
    const currentIndex = tabTriggers.indexOf(currentTab);

    const missingFields: string[] = [];
    const errorFields: string[] = [];

    // Step 1 validation
    if (currentIndex === 0) {
      const step1Fields = [
        "rollno",
        "firstName",
        "lastName",
        "email",
        "phone",
        "gender",
        "degree",
        "department",
        "year",
        "startYear",
        "alternateEmail",
        "address",
        "dob",
        "summary",
      ];

      step1Fields.forEach((field) => {
        if (!typedFormData[field]) missingFields.push(getFieldLabel(field));
        if (typedError[field]) errorFields.push(getFieldLabel(field));
      });
    }

    // Step 2 validation
    if (currentIndex === 1) {
      // UG details
      if (!ugDetails.collegeName) missingFields.push("College Name");
      if (!ugDetails.degree) missingFields.push("Degree");
      if (!ugDetails.department) missingFields.push("Department");
      if (!ugDetails.graduationYear) missingFields.push("Graduation Year");

      // 10th details
      if (!sslc.twelfthmarksheet) {
        missingFields.push("10th Marksheet");
      }
      if (!sslc.schoolName) missingFields.push("School Name");
      if (!sslc.YearOfPassing) missingFields.push("Year of Passing (10th)");
      if (!sslc.percentage) missingFields.push("Percentage (10th)");

      // Check for errors
      if (errors.ugCollegeName) errorFields.push("College Name");
      if (errors.ugGraduationYear) errorFields.push("Graduation Year");
      if (errors.sslcschoolName) errorFields.push("School Name");
      if (errors.sslcYearOfPassing) errorFields.push("Year of Passing (10th)");
      if (errors.sslcPercentage) errorFields.push("Percentage (10th)");
    }

    // Display toast for missing fields
    if (missingFields.length > 0) {
      toast({
        title: "Missing Fields",
        description: `Please fill in the following fields: ${missingFields.join(
          ", "
        )}`,
        variant: "destructive",
      });
      return;
    }

    // Display toast for error fields
    if (errorFields.length > 0) {
      toast({
        title: "Validation Error",
        description: `Please correct errors in: ${errorFields.join(", ")}`,
        variant: "destructive",
      });
      return;
    }

    // If no missing fields or errors, proceed to next tab
    if (currentIndex < tabTriggers.length - 1) {
      const nextTabId = tabTriggers[currentIndex + 1].id;
      const nextTab = document.getElementById(nextTabId);
      if (nextTab) {
        nextTab.focus(); // Focusing on the next tab
        nextTab.dispatchEvent(new Event("click", { bubbles: true })); // Simulating a click event
      }
    }
  }

  // Helper function to get field labels
  function getFieldLabel(field: string): string {
    const labels: { [key: string]: string } = {
      rollno: "Roll No",
      firstName: "First Name",
      lastName: "Last Name",
      email: "Email",
      phone: "Phone Number",
      gender: "Gender",
      degree: "Degree",
      department: "Department",
      year: "Graduation Year",
      startYear: "Admission Year",
      alternateEmail: "Alternate Email",
      address: "Address",
      dob: "Date of Birth",
      summary: "summary",
    };
    return labels[field] || field;
  }

  function handlePrevious() {
    const tabTriggers = Array.from(document.querySelectorAll('[role="tab"]'));
    const currentTab = tabTriggers.find(
      (tab) => tab.getAttribute("aria-selected") === "true"
    );
    if (!currentTab) return;
    const currentIndex = tabTriggers.indexOf(currentTab);

    if (currentIndex > 0) {
      const previousTabId = tabTriggers[currentIndex - 1].id;
      const previousTab = document.getElementById(previousTabId);
      if (previousTab) {
        previousTab.focus(); // Focusing on the previous tab
        previousTab.dispatchEvent(new Event("click", { bubbles: true })); // Simulating a click event
      }
    }
  }

  const handleSubmit = async () => {
    setLoading(true);

    const filterEmptyFields = (obj) => {
      return Object.fromEntries(
        Object.entries(obj).filter(
          ([_, v]) => v !== "" && v !== null && v !== undefined && v !== "NaN"
        )
      );
    };

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("firstName", formData.firstName);
      formDataToSend.append("lastName", formData.lastName);
      formDataToSend.append("dob", placementRegister.dob);
      formDataToSend.append("gender", formData.gender);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("alternateEmail", placementRegister.alternateEmail);
      formDataToSend.append("summary", placementRegister.summary);
      formDataToSend.append("institution", formData.institution);
      formDataToSend.append("phone", formData.phone);
      formDataToSend.append("address", placementRegister.address);
      formDataToSend.append("degree", formData.degree);
      formDataToSend.append("department", formData.department);
      formDataToSend.append("year", formData.year);

      const educationalBackground = {
        hslc: filterEmptyFields({
          schoolName: hslc.schoolName,
          yearOfPassing: hslc.YearOfPassing,
        }),
        sslc: filterEmptyFields({
          schoolName: sslc.schoolName,
          yearOfPassing: sslc.YearOfPassing,
        }),
        diploma: filterEmptyFields({
          collegeName: diplomaDetails.collegeName,
          degree: diplomaDetails.degree,
          department: diplomaDetails.department,
          graduationYear: diplomaDetails.graduationYear,
          currentGpaPercentage: calculateCgpa(
            diplomaDetails.diplomaMarksheets || []
          ),
          hasHistoryOfArrears: diplomaDetails.hasHistoryOfArrears,
          currentArrears: diplomaDetails.currentArrears,
          clearedArrears: diplomaDetails.clearedArrears,
          totalArrears: diplomaDetails.totalArrears,
          marksheet: (diplomaDetails.diplomaMarksheets || []).map(
            (marksheet) => ({
              diplomaMarksheets: marksheet.diplomaMarksheets,
              gpa: marksheet.gpa,
            })
          ),
        }),
        undergraduate: filterEmptyFields({
          collegeName: ugDetails.collegeName,
          degree: ugDetails.degree,
          department: ugDetails.department,
          graduationYear: ugDetails.graduationYear,
          currentGpaPercentage: calculateCgpa(ugDetails.ugSemMarksheets || []),
          hasHistoryOfArrears: ugDetails.hasHistoryOfArrears,
          currentArrears: ugDetails.currentArrears,
          clearedArrears: ugDetails.clearedArrears,
          totalArrears: ugDetails.totalArrears,
          marksheet: (ugDetails.marksheet || []).map((marksheet) => ({
            ugSemMarksheets: marksheet.ugSemMarksheets,
            gpa: marksheet.gpa,
          })),
        }),
        postgraduate: filterEmptyFields({
          collegeName: pgDetails.collegeName,
          degree: pgDetails.degree,
          department: pgDetails.department,
          graduationYear: pgDetails.graduationYear,
          hasHistoryOfArrears: pgDetails.hasHistoryOfArrears,
          currentArrears: pgDetails.currentArrears,
          clearedArrears: pgDetails.clearedArrears,
          totalArrears: pgDetails.totalArrears,
          currentGpaPercentage: calculateCgpa(pgDetails.pgSemMarksheets || []),
          marksheet: (pgDetails.marksheet || []).map((marksheet) => ({
            pgSemMarksheets: marksheet.pgSemMarksheets
              ? marksheet.pgSemMarksheets.file
              : undefined,
            gpa: marksheet.gpa,
          })),
        }),
      };

      formDataToSend.append(
        "educationalBackground",
        JSON.stringify(educationalBackground)
      );
      console.log("educationalBackground", educationalBackground);

      // Append files
      if (formData.tenthmarksheet) {
        formDataToSend.append("tenthmarksheet", formData.tenthmarksheet);
      }
      if (formData.twelfthmarksheet) {
        formDataToSend.append("twelfthmarksheet", formData.twelfthmarksheet);
      }

      const pgSemMarksheetsMetadata = [];
      (pgDetails.marksheet || []).forEach((file) => {
        formDataToSend.append("pgSemMarksheets", file.pgSemMarksheets);
        pgSemMarksheetsMetadata.push({
          semester: file.semester,
          gpa: file.gpa,
          // fileName: file.marksheet.name,
        });
      });

      const ugSemMarksheetsMetadata = [];
      (ugDetails.marksheet || []).forEach((file) => {
        formDataToSend.append("ugSemMarksheets", file.ugSemMarksheets);
        ugSemMarksheetsMetadata.push({
          semester: file.ugSemMarksheets,
          // gpa: file.gpa,
          fileName: file.ugSemMarksheets,
        });
      });

      const diplomaSemMarksheetsMetadata = [];
      (diplomaDetails.diplomaMarksheets || []).forEach((file) => {
        formDataToSend.append("diplomaMarksheets", file.marksheet);
        diplomaSemMarksheetsMetadata.push({
          semester: file.semester,
          gpa: file.gpa,
          fileName: file.marksheet.name,
        });
      });

      const professionalExperience = {
        internships: internships,
        skillset: {
          programmingLanguages: programmingLanguages.filter(
            (lang) => lang !== ""
          ),
          toolsTechnologies: toolsTechnologies.filter((tool) => tool !== ""),
          others: others.filter((other) => other !== ""),
          softSkills: softSkills,
        },
      };
      formDataToSend.append(
        "professionalExperience",
        JSON.stringify(professionalExperience)
      );

      const projectExecution = {
        academicProjects: academicProjects,
        personalProjects: personalProjects,
      };
      formDataToSend.append(
        "projectExecution",
        JSON.stringify(projectExecution)
      );

      const certificationsCourses = {
        certifications: certifications,
        onlineCourses: onlineCourses,
      };
      formDataToSend.append(
        "certificationsCourses",
        JSON.stringify(certificationsCourses)
      );

      formDataToSend.append("achievements", JSON.stringify(achievements));
      formDataToSend.append("socialMedias", JSON.stringify(socialMedias));

      const response = await axios.put(
        `http://localhost:5335/update/placementregister/${id}`,
        formDataToSend
      );
    } catch (error) {
      console.error("Error submitting form", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative flex flex-col overflow-y-auto"
      style={{ minHeight: "86vh", overflow: "hidden" }}
    >
      <div className="flex-1 flex flex-col justify-center p-4 z-10">
        <Card
          className="shadow-xl mx-auto bg-white rounded-lg w-full md:w-5/5 p-6"
          style={{ boxShadow: "0px 4px 8px grey" }}
        >
          <div className="flex-grow flex justify-center mb-8">
            <h2
              className="scroll-m-20 text-2xl font-semibold tracking-tight text-center px-4 py-4 relative"
              style={{
                color: "#6482AD",
                borderBottom: "3px solid #405189", // Underline with a bold border
                letterSpacing: "0.1em", // Increased letter spacing for a modern look
                // textTransform: "uppercase", // Make the text uppercase for emphasis
              }}
            >
              <span className="rounded-md tracking-tight text-center flex items-center justify-center">
                <div className="mr-2 ">
                  <TooltipProvider delayDuration={0} skipDelayDuration={0}>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <CircleHelp
                          className="w-4 h-4 text-gray-500 cursor-help"
                          style={{
                            backgroundColor: "white",
                            borderRadius: "20px",
                            width: "20px",
                            height: "20px",
                          }}
                        />
                      </TooltipTrigger>
                      <TooltipContent>
                        <div className="text-left">
                          <h2 className="text-center text-xl mt-2 tracking-wider">
                            Instructions :
                          </h2>
                          <br />
                          <div className="ml-4 mb-4 space-y-1 text-sm">
                            <p className=" "> - STEP 1 - Basic Details </p>
                            <p className=" "> - STEP 2 - Education Details </p>
                            <p className=" ">
                              {" "}
                              - STEP 3 - Professional And Project Details{" "}
                            </p>
                            <p className=" ">
                              {" "}
                              - STEP 4 - Certifications, Achivements, And
                              Professional Links{" "}
                            </p>
                            <p className=" ">
                              {" "}
                              - STEP 5 - Conformation And Submit{" "}
                            </p>
                          </div>
                        </div>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                <span style={{ textTransform: "uppercase" }}>
                  Placement Edit Form
                </span>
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
              </span>
            </h2>
          </div>
          <Tabs defaultValue="step1">
            <TabsList className="grid grid-cols-6 w-full mb-4 max-[400px]:grid-cols-1">
              <TabsTrigger value="step1" className="max-[400px]:mb-2">
                <span
                  className="bg-white text-black w-20 max-[400px]:w-full"
                  style={{ borderRadius: "5px" }}
                >
                  Step 1
                </span>
              </TabsTrigger>
              <TabsTrigger value="step2" className="max-[400px]:mb-2">
                <span
                  className="bg-white text-black w-20 max-[400px]:w-full"
                  style={{ borderRadius: "5px" }}
                >
                  Step 2
                </span>
              </TabsTrigger>
              <TabsTrigger value="step3" className="max-[400px]:mb-2">
                <span
                  className="bg-white text-black w-20 max-[400px]:w-full"
                  style={{ borderRadius: "5px" }}
                >
                  Step 3
                </span>
              </TabsTrigger>
              <TabsTrigger value="step4" className="max-[400px]:mb-2">
                <span
                  className="bg-white text-black w-20 max-[400px]:w-full"
                  style={{ borderRadius: "5px" }}
                >
                  Step 4
                </span>
              </TabsTrigger>
              <TabsTrigger value="step5" className="max-[400px]:mb-2">
                <span
                  className="bg-white text-black w-20 max-[400px]:w-full"
                  style={{ borderRadius: "5px" }}
                >
                  Step 5
                </span>
              </TabsTrigger>
              <TabsTrigger value="step6" className="max-[400px]:mb-2">
                <span
                  className="bg-white text-black w-20 max-[400px]:w-full"
                  style={{ borderRadius: "5px" }}
                >
                  Step 6
                </span>
              </TabsTrigger>
            </TabsList>
            <CardContent>
              <TabsContent value="step1">
                <>
                  <h2 className="text-xl font-bold mt-4">
                    STEP 1 - BASIC DETAILS
                  </h2>
                  <h2 className="text-sm mb-2 text-justify mt-4">
                    <i>
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit,
                      sed do eiusmod tempor incididunt ut labore et dolore magna
                      aliqua.
                    </i>
                  </h2>
                  <div className="mb-4">
                    <Label
                      htmlFor="name"
                      className="text-right"
                      style={{ color: "#A8A8A8" }}
                    >
                      Roll No:
                    </Label>
                    <Input
                      type="text"
                      name="rollno"
                      placeholder="Roll no"
                      disabled
                      value={formData.rollno}
                      onChange={handleChange}
                      className="w-full border px-2 py-1 rounded"
                    />
                  </div>
                  <div className="mb-4">
                    <Label
                      htmlFor="name"
                      className="text-right"
                      style={{ color: "#A8A8A8" }}
                    >
                      First Name:
                    </Label>
                    <Input
                      type="text"
                      name="firstName"
                      placeholder="First Name"
                      disabled
                      value={formData.firstName}
                      onChange={handleChange}
                      className="w-full border px-2 py-1 rounded"
                    />
                  </div>
                  <div className="mb-4">
                    <Label
                      htmlFor="name"
                      className="text-right"
                      style={{ color: "#A8A8A8" }}
                    >
                      Last Name:
                    </Label>
                    <Input
                      type="text"
                      name="lastName"
                      placeholder="Last Name"
                      disabled
                      value={formData.lastName}
                      onChange={handleChange}
                      className="w-full border px-2 py-1 rounded"
                    />
                  </div>
                  <div className="mb-4">
                    <Label
                      htmlFor="email"
                      className="text-right"
                      style={{ color: "#A8A8A8" }}
                    >
                      Email:
                    </Label>
                    <Input
                      name="email"
                      disabled
                      value={formData.email}
                      onChange={handleChange}
                      type="email"
                      placeholder="Email"
                    />
                  </div>

                  <div className="mb-4">
                    <Label
                      htmlFor="phone"
                      className="text-right"
                      style={{ color: "#A8A8A8" }}
                    >
                      Phone Number:
                    </Label>
                    <Input
                      type="text"
                      name="phone"
                      disabled
                      placeholder="Phone Number"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full border px-2 py-1 rounded"
                    />
                  </div>
                  <Label className="block mb-1" style={{ color: "#A8A8A8" }}>
                    Gender:
                  </Label>
                  <div className="flex space-x-4 mb-4">
                    <label style={{ color: "#A8A8A8" }}>
                      <input
                        type="radio"
                        name="gender"
                        disabled
                        value="male"
                        checked={formData.gender === "male"}
                        onChange={handleChange}
                        className="mr-2"
                      />
                      Male
                    </label>
                    <label style={{ color: "#A8A8A8" }}>
                      <input
                        type="radio"
                        name="gender"
                        value="female"
                        disabled
                        checked={formData.gender === "female"}
                        onChange={handleChange}
                        className="mr-2"
                      />
                      Female
                    </label>
                  </div>
                  <div className="mb-4">
                    <Label
                      htmlFor="Degree"
                      className="text-right"
                      style={{ color: "#A8A8A8" }}
                    >
                      Degree:
                    </Label>
                    <Input
                      name="degree"
                      value={formData.degree}
                      onChange={handleChange}
                      type="text"
                      placeholder="degree"
                      disabled
                    />
                  </div>
                  <div>
                    <Label
                      htmlFor="Department"
                      className="text-right"
                      style={{ color: "#A8A8A8" }}
                    >
                      Department:
                    </Label>
                    <Input
                      name="department"
                      value={formData.department}
                      onChange={handleChange}
                      type="text"
                      placeholder="department"
                      disabled
                    />
                  </div>
                  <div className="mb-4">
                    <Label
                      htmlFor="email"
                      className="text-right"
                      style={{ color: "#A8A8A8" }}
                    >
                      Admission Year:
                    </Label>
                    <Input
                      name="startYear"
                      disabled
                      value={formData.startYear}
                      onChange={handleChange}
                      type="number"
                      placeholder="startYear"
                    />
                  </div>
                  <div className="mb-4">
                    <Label
                      htmlFor="email"
                      className="text-right"
                      style={{ color: "#A8A8A8" }}
                    >
                      Graduation Year:
                    </Label>
                    <Input
                      name="year"
                      disabled
                      value={formData.year}
                      onChange={handleChange}
                      type="number"
                      placeholder="Year"
                    />
                  </div>

                  <div className="mb-4 mt-4 font-bold">
                    <h2>Additional Information</h2>
                  </div>
                  <div className="mb-4">
                    <div className="flex items-center mb-1">
                      <Label htmlFor="alternateEmail" className="block">
                        Alternate Email <span style={{ color: "red" }}>**</span>
                      </Label>
                      <div className="ml-2">
                        <HelpTooltip
                          content="Enter an alternate email address for backup purposes. Lorem ipsum
                                dolor sit amet consectetur adipisicing elit. Possimus facilis
                                perferendis libero velit quas, ducimus officia ratione"
                        />
                      </div>
                    </div>
                    <div className="flex-grow">
                      <Input
                        name="alternateEmail"
                        value={placementRegister?.alternateEmail}
                        onChange={(e) => {
                          handleChange(e);
                          validateAlternateEmail(e.target.value);
                        }}
                        type="email"
                        placeholder="Alternate Email"
                        required
                      />
                      {errors.alternateEmail && (
                        <span className="text-red-500">
                          {errors.alternateEmail}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="mb-4">
                    <div className="flex items-center mb-1">
                      <Label htmlFor="address" className="text-right">
                        Address <span style={{ color: "red" }}>**</span>
                      </Label>
                      <div className="ml-2">
                        <HelpTooltip
                          content="Enter an alternate email address for backup purposes. Lorem ipsum
                                dolor sit amet consectetur adipisicing elit. Possimus facilis
                                perferendis libero velit quas, ducimus officia ratione"
                        />
                      </div>
                    </div>
                    <Input
                      name="address"
                      value={placementRegister?.address}
                      onChange={(e) => {
                        handleChange(e);
                        validateAddress(e.target.value);
                      }}
                      // disabled
                      type="text"
                      placeholder="Address"
                      required
                    />
                    {errors.address && (
                      <span className="text-red-500">{errors.address}</span>
                    )}
                  </div>
                  <div className="mb-4">
                    <Label htmlFor="dob" className="text-right">
                      Date Of Birth <span style={{ color: "red" }}>**</span>
                    </Label>
                    <Input
                      type="date"
                      name="dob"
                      value={placementRegister?.dob}
                      onChange={(e) => {
                        handleChange(e);
                        validateDob(e.target.value);
                      }}
                      className="w-full border px-2 py-1 rounded dark:bg-[#020817] dark:text-white"
                      required
                    />
                    {errors.dob && (
                      <span className="text-red-500">{errors.dob}</span>
                    )}
                  </div>
                  <div className="mb-4">
                    <div className="flex items-center mb-1">
                      <Label htmlFor="summary" className="text-right">
                        Summary <span style={{ color: "red" }}>**</span>
                      </Label>
                      <div className="ml-2">
                        <HelpTooltip
                          content="Enter an alternate email address for backup purposes. Lorem ipsum
                                dolor sit amet consectetur adipisicing elit. Possimus facilis
                                perferendis libero velit quas, ducimus officia ratione"
                        />
                      </div>
                    </div>
                    <Textarea
                      name="summary"
                      value={placementRegister?.summary}
                      onChange={(e) => {
                        handleChange(e);
                      }}
                      className="w-full mt-1 py-1"
                    />
                  </div>

                  <div className="flex justify-end ">
                    <NextButton onClick={handleNext} text="Next" />
                  </div>
                </>
              </TabsContent>

              <TabsContent value="step2">
                <>
                  <h2 className="text-xl font-bold mt-4">
                    STEP 2 - EDUCATION DETAILS
                  </h2>
                  <br />
                  <div>
                    <button
                      onClick={togglePg}
                      className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                    >
                      <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                        {pgOpen ? (
                          <CircleChevronUpIcon />
                        ) : (
                          <CircleChevronDownIcon />
                        )}
                      </div>
                      <span className="ml-2">PG Details</span>
                      <div className="ml-2 flex items-center">
                        <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                      </div>
                    </button>
                  </div>
                  {pgOpen && (
                    <div className="mt-4">
                      <h3 className="mb-2">
                        <b>Enter PG Details</b>
                      </h3>
                      <h2 className="text-sm mb-2 text-justify">
                        <i>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit, sed do eiusmod tempor incididunt ut labore et
                          dolore magna aliqua. Ut enim ad minim veniam, quis
                          nostrud exercitation ullamco laboris nisi ut aliquip
                          ex ea commodo consequat. Duis aute irure dolor in
                          reprehenderit in voluptate velit esse cillum dolore eu
                          fugiat nulla pariatur.
                        </i>
                      </h2>

                      <Label htmlFor="collegName" className="text-right">
                        College Name:
                      </Label>
                      <Input
                        type="text"
                        placeholder="College Name"
                        value={pgDetails.collegeName}
                        onChange={(e) =>
                          handleSelectChange(
                            "pg",
                            "collegeName",
                            e.target.value
                          )
                        }
                        className="mb-2"
                      />
                      {errors.pgCollegeName && (
                        <p style={{ color: "red" }}>{errors.pgCollegeName}</p>
                      )}
                      <Label htmlFor="degree" className="text-right">
                        Degree:
                      </Label>
                      <Select
                        onValueChange={(value) =>
                          handleSelectChange("pg", "degree", value)
                        }
                        value={pgDetails.degree || ""}
                      >
                        <SelectTrigger className="w-full border px-2 py-1 rounded mb-2">
                          <SelectValue placeholder="Select Degree" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>PG Degree</SelectLabel>
                            {pgDegrees
                              .filter(
                                (deg, index, self) =>
                                  index ===
                                  self.findIndex((d) => d.degree === deg.degree)
                              )

                              .map((deg) => (
                                <SelectItem key={deg._id} value={deg.degree}>
                                  {deg.degree}
                                </SelectItem>
                              ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>

                      <Label htmlFor="department" className="text-right">
                        Department:
                      </Label>
                      <Select
                        onValueChange={(value) =>
                          handleSelectChange("pg", "department", value)
                        }
                        disabled={
                          !placementRegister.educationalBackground.postgraduate
                            ?.degree
                        }
                        value={pgDetails?.department || ""}
                      >
                        <SelectTrigger className="w-full border px-2 py-1 rounded mb-2">
                          <SelectValue placeholder="Select Department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Department</SelectLabel>
                            {degrees
                              .filter((deg) => deg.degree === pgDetails.degree)
                              .map((deg) => (
                                <SelectItem
                                  key={deg.department}
                                  value={deg.department}
                                >
                                  {deg.department}
                                </SelectItem>
                              ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>

                      <div className="mt-2">
                        <Select
                          onValueChange={(value) =>
                            handleChange("pg", "department", value)
                          }
                          disabled={!pgDetails.degree}
                        >
                          {/* <SelectTrigger className="w-full border px-2 py-1 rounded">
          <SelectValue placeholder="Select Department" />
        </SelectTrigger> */}
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Department</SelectLabel>
                              {degrees
                                .filter(
                                  (deg) => deg.degree === pgDetails.degree
                                )
                                .map((deg) => (
                                  <SelectItem
                                    key={deg.department}
                                    value={deg.department}
                                  >
                                    {deg.department}
                                  </SelectItem>
                                ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>

                      {errors.pgDegree && (
                        <p style={{ color: "red" }}>{errors.pgDegree}</p>
                      )}
                      {errors.pgDepartment && (
                        <p style={{ color: "red" }}>{errors.pgDepartment}</p>
                      )}

                      <Label htmlFor="graduationYear" className="text-right">
                        Graduation Year:
                      </Label>
                      <Input
                        type="text"
                        placeholder="Graduation Year"
                        value={pgDetails.graduationYear}
                        onChange={(e) =>
                          handleSelectChange(
                            "pg",
                            "graduationYear",
                            e.target.value
                          )
                        }
                        className="mt-2"
                      />
                      {errors.pgGraduationYear && (
                        <p style={{ color: "red" }}>
                          {errors.pgGraduationYear}
                        </p>
                      )}
                      <br />
                      <input
                        type="checkbox"
                        checked={pgDetails.hasHistoryOfArrears === "yes"}
                        onChange={(e) => handleArrearsChange(e.target.checked)}
                        className="mr-2"
                      />
                      <label>History Of Arrears</label>

                      <br />
                      {pgDetails?.hasHistoryOfArrears === "yes" && (
                        <>
                          <Label htmlFor="totalArrears" className="text-right">
                            Total Arrears:
                          </Label>
                          <Input
                            type="number"
                            placeholder="Total Arrears"
                            value={pgDetails.totalArrears}
                            onChange={(e) =>
                              handleInputChange("totalArrears", e.target.value)
                            }
                            className="mb-2"
                          />
                          <Label
                            htmlFor="currentArrears"
                            className="text-right"
                          >
                            Current Arrears:
                          </Label>
                          <Input
                            type="number"
                            placeholder="Current Arrears"
                            value={pgDetails.currentArrears}
                            onChange={(e) =>
                              handleInputChange(
                                "currentArrears",
                                e.target.value
                              )
                            }
                            className="mb-2"
                          />
                          <Label
                            htmlFor="clearedArrears"
                            className="text-right"
                          >
                            Cleared Arrears:
                          </Label>
                          <Input
                            type="number"
                            placeholder="Cleared Arrears"
                            value={pgDetails.clearedArrears}
                            onChange={(e) =>
                              handleInputChange(
                                "clearedArrears",
                                e.target.value
                              )
                            }
                            className="mb-2"
                          />
                        </>
                      )}
                      <h4 className="mt-4 mb-2">Semesters:</h4>
                      {pgDetails?.marksheet?.map((sem, index) => (
                        <div key={index}>
                          <Input
                            type="number"
                            placeholder={`GPA for Semester ${index + 1}`}
                            value={sem.gpa || ""}
                            onChange={(e) =>
                              handleSemesterChange(index, "gpa", e.target.value)
                            }
                          />
                          {sem.semesterMarksheet && (
                            <a
                              href={sem.semesterMarksheet}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              View Marksheet
                            </a>
                          )}
                          <Input
                            type="file"
                            onChange={(e) =>
                              handleSemesterChange(
                                index,
                                "semesterMarksheet",
                                e.target.files[0]
                              )
                            }
                          />
                          <Button onClick={() => removeSemester(index)}>
                            Remove
                          </Button>
                        </div>
                      ))}
                      <Button
                        onClick={() => addSemester("pg")}
                        disabled={
                          !pgDetails.department ||
                          pgDetails.marksheet.length >=
                            degrees.find(
                              (deg) =>
                                deg.degree === pgDetails.degree &&
                                deg.department === pgDetails.department
                            )?.semester
                        }
                        className="mt-2"
                      >
                        Add Semester
                      </Button>
                      <div className="mt-4">
                        Overall CGPA: {calculateCgpa(pgDetails.pgSemMarksheets)}
                      </div>
                    </div>
                  )}
                  <hr
                    className="mt-4 mb-6"
                    style={{
                      border: "0",
                      height: "0.5px",
                      backgroundColor: "black",
                    }}
                  />
                  <button
                    onClick={toggleUg}
                    className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                  >
                    <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                      {ugOpen ? (
                        <CircleChevronUpIcon />
                      ) : (
                        <CircleChevronDownIcon />
                      )}
                    </div>
                    <span className="ml-2">UG Details</span>
                    <div className="ml-2 flex items-center">
                      <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                    </div>
                  </button>
                  {ugOpen && (
                    <div className="mt-4">
                      <h3 className="mb-2">
                        <b>Enter UG Details</b>
                      </h3>
                      <h2 className="text-sm mb-2 text-justify">
                        <i>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit, sed do eiusmod tempor incididunt ut labore et
                          dolore magna aliqua. Ut enim ad minim veniam, quis
                          nostrud exercitation ullamco laboris nisi ut aliquip
                          ex ea commodo consequat. Duis aute irure dolor in
                          reprehenderit in voluptate velit esse cillum dolore eu
                          fugiat nulla pariatur.
                        </i>
                      </h2>

                      <Label htmlFor="CollegeName" className="text-right">
                        College Name:
                      </Label>
                      <Input
                        type="text"
                        placeholder="College Name"
                        value={ugDetails.collegeName}
                        onChange={(e) =>
                          handleSelectChange(
                            "ug",
                            "collegeName",
                            e.target.value
                          )
                        }
                        className="mb-2"
                      />
                      {errors.ugCollegeName && (
                        <p style={{ color: "red" }}>{errors.ugCollegeName}</p>
                      )}
                      <Label htmlFor="degree" className="text-right">
                        Degree:
                      </Label>
                      <Select
                        onValueChange={(value) =>
                          handleSelectChange("ug", "degree", value)
                        }
                        value={ugDetails?.degree || ""}
                      >
                        <SelectTrigger className="w-full border px-2 py-1 rounded mb-2">
                          <SelectValue placeholder="Select Degree" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>UG Degree</SelectLabel>
                            {ugDegrees
                              .filter(
                                (deg, index, self) =>
                                  index ===
                                  self.findIndex((d) => d.degree === deg.degree)
                              )
                              .map((deg) => (
                                <SelectItem key={deg._id} value={deg.degree}>
                                  {deg.degree}
                                </SelectItem>
                              ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <Label htmlFor="department" className="text-right">
                        Department:
                      </Label>
                      <Select
                        onValueChange={(value) =>
                          handleSelectChange("ug", "department", value)
                        }
                        disabled={
                          !placementRegister?.educationalBackground
                            ?.undergraduate?.degree
                        }
                        value={ugDetails?.department || ""}
                      >
                        <SelectTrigger className="w-full border px-2 py-1 rounded mb-2">
                          <SelectValue placeholder="Select Department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Department</SelectLabel>
                            {degrees
                              .filter((deg) => deg.degree === ugDetails.degree)
                              .map((deg) => (
                                <SelectItem
                                  key={deg.department}
                                  value={deg.department}
                                >
                                  {deg.department}
                                </SelectItem>
                              ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <div className="mt-2">
                        <Select
                          onValueChange={(value) =>
                            handleChange("ug", "department", value)
                          }
                          disabled={!ugDetails.degree}
                          className="mt-2"
                        >
                          {/* <SelectTrigger className="w-full border px-2 py-1 rounded">
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger> */}
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Department</SelectLabel>
                              {degrees
                                .filter(
                                  (deg) => deg.degree === ugDetails.degree
                                )
                                .map((deg) => (
                                  <SelectItem
                                    key={deg.department}
                                    value={deg.department}
                                  >
                                    {deg.department}
                                  </SelectItem>
                                ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>
                      <Label htmlFor="graduationYear" className="text-right">
                        Graduation Year:
                      </Label>
                      <Input
                        type="text"
                        placeholder="Graduation Year"
                        value={ugDetails.graduationYear}
                        onChange={(e) =>
                          handleSelectChange(
                            "ug",
                            "graduationYear",
                            e.target.value
                          )
                        }
                        className="mt-2"
                      />
                      {errors.ugGraduationYear && (
                        <p style={{ color: "red" }}>
                          {errors.ugGraduationYear}
                        </p>
                      )}

                      <div className="mt-2">
                        <input
                          type="checkbox"
                          checked={ugDetails.hasHistoryOfArrears === "yes"}
                          onChange={(e) =>
                            handleUGArrearsChange(e.target.checked, "ug")
                          }
                          className="mr-2"
                        />
                        <label>History Of Arrears</label>
                      </div>

                      {ugDetails?.hasHistoryOfArrears === "yes" && (
                        <>
                          <Label htmlFor="totalArrears" className="text-right">
                            Total Arrears:
                          </Label>
                          <Input
                            type="number"
                            placeholder="Total Arrears"
                            value={ugDetails.totalArrears}
                            onChange={(e) =>
                              handleUgInputChange(
                                "totalArrears",
                                e.target.value
                              )
                            }
                            className="mb-2"
                          />
                          <Label
                            htmlFor="currentArrears"
                            className="text-right"
                          >
                            Current Arrears:
                          </Label>
                          <Input
                            type="number"
                            placeholder="Current Arrears"
                            value={ugDetails.currentArrears}
                            onChange={(e) =>
                              handleUgInputChange(
                                "currentArrears",
                                e.target.value
                              )
                            }
                            className="mb-2"
                          />
                          <Label
                            htmlFor="clearedArrears"
                            className="text-right"
                          >
                            Cleared Arrears:
                          </Label>
                          <Input
                            type="number"
                            placeholder="Cleared Arrears"
                            value={ugDetails.clearedArrears}
                            onChange={(e) =>
                              handleUgInputChange(
                                "clearedArrears",
                                e.target.value
                              )
                            }
                            className="mb-2"
                          />
                        </>
                      )}
                      <h4 className="mt-4 mb-2">Semesters</h4>
                      {ugDetails?.marksheet?.map((sem, index) => (
                        <div key={index} className="flex items-center mt-2">
                          <Input
                            type="number"
                            placeholder={`GPA for Semester ${index + 1}`}
                            value={sem.gpa || ""}
                            onChange={(e) =>
                              handleUgSemesterChange(
                                index,
                                "gpa",
                                e.target.value
                              )
                            }
                          />
                          <Input
                            type="file"
                            onChange={(e) =>
                              handleUgSemesterChange(
                                "ug",
                                index,
                                "marksheet",
                                e.target.files[0]
                              )
                            }
                            className="ml-2"
                          />
                          {sem.semesterMarksheet && (
                            <a
                              href={sem.semesterMarksheet}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ml-2"
                            >
                              View Marksheet
                            </a>
                          )}
                          <Button
                            onClick={() => removeSemester("ug", index)}
                            className="ml-2"
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                      <Button
                        onClick={() => addSemester("ug")}
                        disabled={
                          !ugDetails.department ||
                          ugDetails.marksheet.length >=
                            degrees.find(
                              (deg) =>
                                deg.degree === ugDetails.degree &&
                                deg.department === ugDetails.department
                            )?.semester
                        }
                        className="mt-2"
                      >
                        Add Semester
                      </Button>
                      <div className="mt-4">
                        Overall CGPA: {calculateCgpa(ugDetails.ugSemMarksheets)}
                      </div>
                    </div>
                  )}
                  <hr
                    className="mt-4 mb-6"
                    style={{
                      border: "0",
                      height: "0.5px",
                      backgroundColor: "black",
                    }}
                  />
                  <div>
                    <button
                      onClick={toggleDiploma}
                      className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                    >
                      <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                        {diplomaOpen ? (
                          <CircleChevronUpIcon />
                        ) : (
                          <CircleChevronDownIcon />
                        )}
                      </div>
                      <span className="ml-2">Diploma Details</span>
                      <div className="ml-2 flex items-center">
                        <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                      </div>
                    </button>
                  </div>
                  {diplomaOpen && (
                    <div className="mt-4">
                      <h3 className="mb-2">
                        <b>Enter diploma Details</b>
                      </h3>
                      <h2 className="text-sm mb-2 text-justify">
                        <i>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit, sed do eiusmod tempor incididunt ut labore et
                          dolore magna aliqua. Ut enim ad minim veniam, quis
                          nostrud exercitation ullamco laboris nisi ut aliquip
                          ex ea commodo consequat. Duis aute irure dolor in
                          reprehenderit in voluptate velit esse cillum dolore eu
                          fugiat nulla pariatur.
                        </i>
                      </h2>
                      <Select
                        onValueChange={(value) =>
                          handleSelectChange("diploma", "degree", value)
                        }
                      >
                        <Label htmlFor="collegName" className="text-right">
                          College Name:
                        </Label>
                        <Input
                          type="text"
                          placeholder="College Name"
                          value={diplomaDetails.collegeName}
                          onChange={(e) =>
                            handleSelectChange(
                              "diploma",
                              "collegeName",
                              e.target.value
                            )
                          }
                          className="mb-2"
                        />
                        <Label htmlFor="degree" className="text-right">
                          Degree:
                        </Label>
                        <SelectTrigger className="w-full border px-2 py-1 rounded mb-2">
                          <SelectValue placeholder="Select Degree" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Diploma Degree</SelectLabel>
                            {diplomaDegrees
                              .filter(
                                (deg, index, self) =>
                                  index ===
                                  self.findIndex((d) => d.degree === deg.degree)
                              )
                              .map((deg) => (
                                <SelectItem key={deg._id} value={deg.degree}>
                                  {deg.degree}
                                </SelectItem>
                              ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                      <Label htmlFor="department" className="text-right">
                        Department:
                      </Label>
                      <Select
                        onValueChange={(value) =>
                          handleSelectChange("diploma", "department", value)
                        }
                        disabled={!diplomaDetails.degree}
                      >
                        <SelectTrigger className="w-full border px-2 py-1 rounded mb-2">
                          <SelectValue placeholder="Select Department" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            <SelectLabel>Department</SelectLabel>
                            {degrees
                              .filter(
                                (deg) => deg.degree === diplomaDetails.degree
                              )
                              .map((deg) => (
                                <SelectItem
                                  key={deg.department}
                                  value={deg.department}
                                >
                                  {deg.department}
                                </SelectItem>
                              ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>

                      <div className="mt-2">
                        <Select
                          onValueChange={(value) =>
                            handleChange("diploma", "department", value)
                          }
                          disabled={!diplomaDetails.degree}
                        >
                          <SelectContent>
                            <SelectGroup>
                              <SelectLabel>Department</SelectLabel>
                              {degrees
                                .filter(
                                  (deg) => deg.degree === diplomaDetails.degree
                                )
                                .map((deg) => (
                                  <SelectItem
                                    key={deg.department}
                                    value={deg.department}
                                  >
                                    {deg.department}
                                  </SelectItem>
                                ))}
                            </SelectGroup>
                          </SelectContent>
                        </Select>
                      </div>
                      <Label htmlFor="graduationYear" className="text-right">
                        Graduation Year:
                      </Label>
                      <Input
                        type="text"
                        placeholder="Graduation Year"
                        value={diplomaDetails.graduationYear}
                        onChange={(e) =>
                          handleSelectChange(
                            "diploma",
                            "graduationYear",
                            e.target.value
                          )
                        }
                        className="mt-2"
                      />
                      <div className="mt-2">
                        <input
                          type="checkbox"
                          checked={diplomaDetails.hasHistoryOfArrears === "yes"}
                          onChange={(e) =>
                            handleDiplomaArrearsChange(
                              e.target.checked,
                              "diploma"
                            )
                          }
                          className="mr-2"
                        />
                        <label>History Of Arrears</label>
                      </div>

                      {diplomaDetails.hasHistoryOfArrears === "yes" && (
                        <>
                          <Label htmlFor="totalArrears" className="text-right">
                            Total Arrears:
                          </Label>
                          <Input
                            type="number"
                            placeholder="Total Arrears"
                            value={diplomaDetails.totalArrears}
                            onChange={(e) =>
                              handleDiplomaInputChange(
                                "totalArrears",
                                e.target.value
                              )
                            }
                            className="mb-2"
                          />
                          <Label
                            htmlFor="currentArrears"
                            className="text-right"
                          >
                            Current Arrears:
                          </Label>
                          <Input
                            type="number"
                            placeholder="Current Arrears"
                            value={diplomaDetails.currentArrears}
                            onChange={(e) =>
                              handleDiplomaInputChange(
                                "currentArrears",
                                e.target.value
                              )
                            }
                            className="mb-2"
                          />
                          <Label
                            htmlFor="clearedArrears"
                            className="text-right"
                          >
                            Cleared Arrears:
                          </Label>
                          <Input
                            type="number"
                            placeholder="Cleared Arrears"
                            value={diplomaDetails.clearedArrears}
                            onChange={(e) =>
                              handleDiplomaInputChange(
                                "clearedArrears",
                                e.target.value
                              )
                            }
                            className="mb-2"
                          />
                        </>
                      )}
                      <h4 className="mt-4 mb-2">Semesters:</h4>
                      {diplomaDetails?.diplomaMarksheets?.map((sem, index) => (
                        <div key={index} className="flex items-center mt-2">
                          <Input
                            type="number"
                            placeholder={`GPA for Semester ${sem.semester}`}
                            value={sem.gpa}
                            onChange={(e) =>
                              handleSemesterChange(
                                "diploma",
                                index,
                                "gpa",
                                e.target.value
                              )
                            }
                          />
                          <Input
                            type="file"
                            onChange={(e) =>
                              handleSemesterChange(
                                "diploma",
                                index,
                                "marksheet",
                                e.target.files[0]
                              )
                            }
                            className="ml-2"
                          />
                          <Button
                            onClick={() => removeSemester("diploma", index)}
                            className="ml-2"
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                      <Button
                        onClick={() => addSemester("diploma")}
                        disabled={
                          !diplomaDetails.department ||
                          diplomaDetails?.diplomaMarksheets?.length >=
                            degrees.find(
                              (deg) =>
                                deg.degree === diplomaDetails.degree &&
                                deg.department === diplomaDetails.department
                            )?.semester
                        }
                        className="mt-2"
                      >
                        Add Semester
                      </Button>
                      <div className="mt-4">
                        Overall CGPA:{" "}
                        {calculateCgpa(diplomaDetails.diplomaMarksheets)}
                      </div>
                    </div>
                  )}
                  <hr
                    className="mt-4 mb-6"
                    style={{
                      border: "0",
                      height: "0.5px",
                      backgroundColor: "black",
                    }}
                  />

                  <div>
                    <button
                      onClick={toggleHslc}
                      className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                    >
                      <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                        {hslcOpen ? (
                          <CircleChevronUpIcon />
                        ) : (
                          <CircleChevronDownIcon />
                        )}
                      </div>
                      <span className="ml-2">HSLC Details</span>
                      <div className="ml-2 flex items-center">
                        <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                      </div>
                    </button>
                  </div>
                  {hslcOpen && (
                    <div className="mt-4">
                      <h3 className="mb-2">
                        <b>Enter HSLC Details</b>
                      </h3>
                      <h2 className="text-sm mb-2 text-justify">
                        <i>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit, sed do eiusmod tempor incididunt ut labore et
                          dolore magna aliqua. Ut enim ad minim veniam, quis
                          nostrud exercitation ullamco laboris nisi ut aliquip
                          ex ea commodo consequat. Duis aute irure dolor in
                          reprehenderit in voluptate velit esse cillum dolore eu
                          fugiat nulla pariatur.
                        </i>
                      </h2>
                      <Label htmlFor="name" className="text-right">
                        Upload 12th Marksheet:
                      </Label>
                      <Input
                        type="file"
                        placeholder="12th marksheet"
                        name="twelfthmarksheet"
                        onChange={handleImageChange}
                        className="mb-2"
                      />
                      <Label htmlFor="schoolname" className="text-right">
                        School Name:
                      </Label>
                      <Input
                        type="text"
                        placeholder="School Name"
                        value={hslc.schoolName}
                        onChange={(e) => {
                          setHslc((prev) => ({
                            ...prev,
                            schoolName: e.target.value,
                          }));
                          validateHslcSchoolName(e.target.value); // Validate on change
                        }}
                        className="mb-2"
                      />
                      {errors.hslcschoolName && (
                        <span className="text-red-500">
                          {errors.hslcschoolName}
                        </span>
                      )}
                      <br />
                      <Label htmlFor="yearOfPassing" className="text-right">
                        Year Of Passing:
                      </Label>
                      <Input
                        type="text"
                        placeholder="Year Of Passing"
                        value={hslc.YearOfPassing}
                        onChange={(e) => {
                          setHslc((prev) => ({
                            ...prev,
                            YearOfPassing: e.target.value,
                          }));
                          validateHslcYearOfPassing(e.target.value); // Validate on change
                        }}
                        className="mb-2"
                      />
                      {errors.hslcYearOfPassing && (
                        <span className="text-red-500">
                          {errors.hslcYearOfPassing}
                        </span>
                      )}
                    </div>
                  )}
                  <hr
                    className="mt-4 mb-6"
                    style={{
                      border: "0",
                      height: "0.5px",
                      backgroundColor: "black",
                    }}
                  />
                  <button
                    onClick={toggleSslc}
                    className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                  >
                    <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                      {sslcOpen ? (
                        <CircleChevronUpIcon />
                      ) : (
                        <CircleChevronDownIcon />
                      )}
                    </div>
                    <span className="ml-2">SSLC Details</span>
                    <div className="ml-2 flex items-center">
                      <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                    </div>
                  </button>
                  {sslcOpen && (
                    <div className="mt-4">
                      <h3 className="mb-2">
                        <b>Enter SSLC Details</b>
                      </h3>
                      <h2 className="text-sm mb-2 text-justify">
                        <i>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit, sed do eiusmod tempor incididunt ut labore et
                          dolore magna aliqua. Ut enim ad minim veniam, quis
                          nostrud exercitation ullamco laboris nisi ut aliquip
                          ex ea commodo consequat. Duis aute irure dolor in
                          reprehenderit in voluptate velit esse cillum dolore eu
                          fugiat nulla pariatur.
                        </i>
                      </h2>
                      <Label htmlFor="name" className="text-right">
                        10th Marksheet:
                      </Label>
                      <Input
                        type="file"
                        placeholder="10th marksheet"
                        name="tenthmarksheet"
                        onChange={handleImageChange}
                        className="mb-2"
                      />
                      <Label htmlFor="schoolname" className="text-right">
                        School Name:
                      </Label>
                      <Input
                        type="text"
                        placeholder="School Name"
                        value={sslc.schoolName}
                        onChange={(e) => {
                          setSslc((prev) => ({
                            ...prev,
                            schoolName: e.target.value,
                          }));
                          validateSslcSchoolName(e.target.value); // Validate on change
                        }}
                        className="mb-2"
                      />
                      {errors.sslcschoolName && (
                        <span className="text-red-500">
                          {errors.sslcschoolName}
                        </span>
                      )}
                      <br />
                      <Label htmlFor="name" className="text-right">
                        Year Of Passing:
                      </Label>
                      <Input
                        type="text"
                        placeholder="Year Of Passing"
                        value={sslc.YearOfPassing}
                        onChange={(e) => {
                          setSslc((prev) => ({
                            ...prev,
                            YearOfPassing: e.target.value,
                          }));
                          validateSslcYearOfPassing(e.target.value); // Validate on change
                        }}
                        className="mb-2"
                      />{" "}
                      {errors.sslcYearOfPassing && (
                        <span className="text-red-500">
                          {errors.sslcYearOfPassing}
                        </span>
                      )}
                    </div>
                  )}
                  <br />
                  <div className="flex justify-between flex-col sm:flex-row sm:justify-between items-center space-y-4 sm:space-y-0">
                    <PreviousButton onClick={handlePrevious} text="Previous" />

                    <NextButton onClick={handleNext} text="Next" />
                  </div>
                </>
              </TabsContent>

              <TabsContent value="step3">
                <>
                  <form>
                    <h2 className="text-xl font-bold mt-4 mb-4">
                      STEP 3 - PROFESSIONAL AND PROJECT DETAILS
                    </h2>

                    <button
                      onClick={toggleInternship}
                      className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                      type="button"
                    >
                      <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                        {internshipOpen ? (
                          <CircleChevronUpIcon />
                        ) : (
                          <CircleChevronDownIcon />
                        )}
                      </div>
                      <span className="ml-2">Internship Details</span>
                      <div className="ml-2 flex items-center">
                        <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                      </div>
                    </button>
                    {internshipOpen && (
                      <div className="mt-4">
                        <h2 className="text-sm mb-1 text-justify">
                          <h2 className="text-sm mb-1">
                            <b>Instructions to fill the internship section:</b>
                          </h2>
                          <i>
                            Lorem ipsum dolor sit amet, consectetur adipiscing
                            elit, sed do eiusmod tempor incididunt ut labore et
                            dolore magna aliqua.
                            <ul className="list-disc ml-4 mt-1">
                              <li>
                                Sed ut perspiciatis unde omnis iste natus error
                                sit voluptatem accusantium doloremque
                                laudantium, totam rem aperiam, eaque ipsa quae
                                ab illo inventore veritatis et quasi architecto
                                beatae vitae dicta sunt explicabo.
                              </li>
                              <li>
                                Nemo enim ipsam voluptatem quia voluptas sit
                                aspernatur aut odit aut fugit, sed quia
                                consequuntur magni dolores eos qui ratione
                              </li>
                              <li>
                                Ut enim ad minima veniam, quis nostrum
                                exercitationem ullam corporis suscipit
                                laboriosam, nisi ut aliquid ex ea commodi
                                consequatur
                              </li>
                            </ul>
                          </i>
                        </h2>
                        {internships.map((internship, index) => (
                          <div key={index} className="border p-4 mb-4">
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label htmlFor={`jobTitle-${index}`}>
                                Job Title:
                              </Label>
                              <Input
                                id={`jobTitle-${index}`}
                                placeholder="Job Title"
                                value={internship.jobTitle}
                                onChange={(e) =>
                                  handleInternshipChange(
                                    index,
                                    "jobTitle",
                                    e.target.value
                                  )
                                }
                                required
                              />
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label htmlFor={`companyName-${index}`}>
                                Company Name:
                              </Label>
                              <Input
                                id={`companyName-${index}`}
                                placeholder="Company Name"
                                value={internship.companyName}
                                onChange={(e) =>
                                  handleInternshipChange(
                                    index,
                                    "companyName",
                                    e.target.value
                                  )
                                }
                                required
                              />
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label htmlFor={`location-${index}`}>
                                Location:
                              </Label>
                              <Input
                                id={`location-${index}`}
                                placeholder="Location"
                                value={internship.location}
                                onChange={(e) =>
                                  handleInternshipChange(
                                    index,
                                    "location",
                                    e.target.value
                                  )
                                }
                                required
                              />
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label htmlFor={`startDate-${index}`}>
                                Start Date:
                              </Label>
                              <Input
                                id={`startDate-${index}`}
                                type="date"
                                value={internship?.startDate?.split("T")[0]} // Ensure the date format is YYYY-MM-DD
                                onChange={(e) =>
                                  handleInternshipChange(
                                    index,
                                    "startDate",
                                    e.target.value
                                  )
                                }
                                required
                              />
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label htmlFor={`endDate-${index}`}>
                                End Date:
                              </Label>
                              <Input
                                id={`endDate-${index}`}
                                type="date"
                                value={internship?.endDate?.split("T")[0]} // Ensure the date format is YYYY-MM-DD
                                onChange={(e) =>
                                  handleInternshipChange(
                                    index,
                                    "endDate",
                                    e.target.value
                                  )
                                }
                                required
                              />
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label
                                htmlFor={`responsibilitiesAchievements-${index}`}
                              >
                                Responsibilities and Achievements:
                              </Label>
                              <Textarea
                                id={`responsibilitiesAchievements-${index}`}
                                placeholder="Responsibilities and Achievements"
                                value={internship.responsibilitiesAchievements}
                                onChange={(e) =>
                                  handleInternshipChange(
                                    index,
                                    "responsibilitiesAchievements",
                                    e.target.value
                                  )
                                }
                                required
                              />
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label htmlFor={`projectsWorkedOn-${index}`}>
                                Projects Worked On:
                              </Label>
                              <Textarea
                                id={`projectsWorkedOn-${index}`}
                                placeholder="Projects Worked On"
                                value={internship.projectsWorkedOn}
                                onChange={(e) =>
                                  handleInternshipChange(
                                    index,
                                    "projectsWorkedOn",
                                    e.target.value
                                  )
                                }
                                required
                              />
                            </div>

                            <div className="mb-4">
                              <div className="flex flex-col sm:flex-row items-start sm:items-center mb-1">
                                <Label
                                  htmlFor={`internCertificationFile-${index}`}
                                  className="text-left sm:text-right"
                                >
                                  Upload Certificate: <span style={{ color: "red" }}>**</span>
                                </Label>
                                <div className="mt-1 sm:mt-0 sm:ml-2">
                                  <HelpTooltip content="Upload your certification document (PDF or image)" />
                                </div>
                              </div>
                              <Input
                                type="file"
                                id={`internCertificationFile-${index}`}
                                accept=".pdf,image/*"
                                onChange={(e) => handleInternShipFileChange(index, e)}
                                className="mb-2"
                               
                                ref={(el) => {
                                  InternshipFileInputRefs.current[index] = el;
                                }}
                              />
                              {internship.internCertificationFile && (
                                <div className="mt-2 flex flex-col sm:flex-row items-center">
                                  <span className="mb-2 sm:mb-0 sm:mr-2">
                                    Selected file: {internship?.internCertificationFile?.name}
                                  </span>
                                  <a
                                    href={URL.createObjectURL(internship?.internCertificationFile)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-500 underline mb-2 sm:mb-0 sm:mr-2"
                                  >
                                    <div className="flex items-center space-x-1 ml-2">
                                      <Eye style={{ width: "20px", height: "20px" }} />
                                      <span>View File</span>
                                    </div>
                                  </a>
                                  <button
                                    onClick={() => removeInternshipFile(index)}
                                    className="text-red-500 underline"
                                  >
                                    <div className="flex items-center space-x-1 ml-4">
                                      <Trash2 style={{ width: "18px", height: "18px" }} />
                                      <span>Remove File</span>
                                    </div>
                                  </button>
                                </div>
                              )}
                            </div>

                            <Button
                              type="button"
                              onClick={() => handleRemoveInternship(index)}
                              disabled={internships.length === 1}
                              className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                            >
                              <Minus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />{" "}
                              Remove Internship
                            </Button>
                          </div>
                        ))}
                        <Button
                          type="button"
                          onClick={handleAddInternship}
                          disabled={
                            !isLastInternshipValid(
                              internships[internships.length - 1]
                            )
                          }
                          className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                        >
                          <Plus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />{" "}
                          Add Internship
                        </Button>
                      </div>
                    )}
                    <hr
                      className="mt-4 mb-6"
                      style={{
                        border: "0",
                        height: "0.5px",
                        backgroundColor: "black",
                      }}
                    />

                    <button
                      onClick={toggleSkillset}
                      className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                      type="button"
                    >
                      <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                        {skillsetOpen ? (
                          <CircleChevronUpIcon />
                        ) : (
                          <CircleChevronDownIcon />
                        )}
                      </div>
                      <span className="ml-2">Skillset Details</span>
                      <div className="ml-2 flex items-center">
                        <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                      </div>
                    </button>
                    {skillsetOpen && (
                      <div className="mt-4">
                        {/* <h2 className="text-xl font-bold mt-4">Skillset</h2> */}
                        <h2 className="text-sm mb-1 text-justify">
                          <h2 className="text-base mb-1">
                            <b>Instructions to fill the skillset section:</b>
                          </h2>
                          <i>
                            Lorem ipsum dolor sit amet, consectetur adipiscing
                            elit, sed do eiusmod tempor incididunt ut labore et
                            dolore magna aliqua.
                            <ul className="list-disc ml-4 mt-1">
                              <li>
                                Sed ut perspiciatis unde omnis iste natus error
                                sit voluptatem accusantium doloremque
                                laudantium, totam rem aperiam, eaque ipsa quae
                                ab illo inventore veritatis et quasi architecto
                                beatae vitae dicta sunt explicabo.
                              </li>
                              <li>
                                Nemo enim ipsam voluptatem quia voluptas sit
                                aspernatur aut odit aut fugit, sed quia
                                consequuntur magni dolores eos qui ratione{" "}
                              </li>
                              <li>
                                {" "}
                                Ut enim ad minima veniam, quis nostrum
                                exercitationem ullam corporis suscipit
                                laboriosam, nisi ut aliquid ex ea commodi
                                consequatur
                              </li>
                            </ul>
                          </i>
                        </h2>

                        <div className="flex flex-col space-y-1.5 mb-4">
                          <div className="flex items-center mb-1">
                            <Label>Programming Languages:</Label>
                            <div className="ml-2">
                              <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                            </div>
                          </div>
                          {programmingLanguages.map((language, index) => (
                            <div
                              key={index}
                              className="flex space-x-2 mb-2 items-center"
                            >
                              <Input
                                placeholder="Programming Language"
                                value={language}
                                onChange={(e) =>
                                  handleProgrammingLanguagesChange(
                                    index,
                                    e.target.value
                                  )
                                }
                              />
                              <Button
                                type="button"
                                onClick={() =>
                                  handleRemoveProgrammingLanguage(index)
                                }
                                disabled={programmingLanguages.length === 1}
                              >
                                <Minus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            type="button"
                            onClick={handleAddProgrammingLanguage}
                            disabled={
                              programmingLanguages[
                              programmingLanguages.length - 1
                              ] === ""
                            }
                            className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                          >
                            <Plus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />{" "}
                            Add Programming Language
                          </Button>
                        </div>

                        <div className="flex flex-col space-y-1.5 mb-4">
                          <div className="flex items-center mb-1">
                            <Label>Others:</Label>
                            <div className="ml-2">
                              <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                            </div>
                          </div>
                          {others.map((other, index) => (
                            <div
                              key={index}
                              className="flex space-x-2 mb-2 items-center"
                            >
                              <Input
                                placeholder="Other Skill"
                                value={other}
                                onChange={(e) =>
                                  handleOthersChange(index, e.target.value)
                                }
                              />
                              <Button
                                type="button"
                                onClick={() => handleRemoveOther(index)}
                                disabled={others.length === 1}
                              >
                                <Minus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            type="button"
                            onClick={handleAddOther}
                            disabled={others[others.length - 1] === ""}
                            className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                          >
                            <Plus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />{" "}
                            Add Other Skill
                          </Button>
                        </div>

                        <div className="flex flex-col space-y-1.5 mb-4">
                          <div className="flex items-center mb-1">
                            <Label>Tools and Technologies:</Label>
                            <div className="ml-2">
                              <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                            </div>
                          </div>
                          {toolsTechnologies.map((tool, index) => (
                            <div
                              key={index}
                              className="flex space-x-2 mb-2 items-center"
                            >
                              <Input
                                placeholder="Tool or Technology"
                                value={tool}
                                onChange={(e) =>
                                  handleToolsTechnologiesChange(
                                    index,
                                    e.target.value
                                  )
                                }
                              />
                              <Button
                                type="button"
                                onClick={() =>
                                  handleRemoveToolTechnology(index)
                                }
                                disabled={toolsTechnologies.length === 1}
                              >
                                <Minus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            type="button"
                            onClick={handleAddToolTechnology}
                            disabled={
                              toolsTechnologies[
                              toolsTechnologies.length - 1
                              ] === ""
                            }
                            className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                          >
                            <Plus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />{" "}
                            Add Tool or Technology
                          </Button>
                        </div>

                        <div className="flex flex-col space-y-1.5 mb-4">
                          <div className="flex items-center mb-1">
                            <Label>Area Of Interest:</Label>
                            <div className="ml-2">
                              <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                            </div>
                          </div>
                          {areaOfInterest.map((language, index) => (
                            <div
                              key={index}
                              className="flex space-x-2 mb-2 items-center"
                            >
                              <Input
                                placeholder="Area Of Interest"
                                value={language}
                                onChange={(e) =>
                                  handleAreaOfInterest(index, e.target.value)
                                }
                              />
                              <Button
                                type="button"
                                onClick={() =>
                                  handleRemoveAreaOfInterest(index)
                                }
                                disabled={areaOfInterest.length === 1}
                              >
                                <Minus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />
                              </Button>
                            </div>
                          ))}
                          <Button
                            type="button"
                            onClick={handleAddAreaOfInterest}
                            disabled={
                              areaOfInterest[areaOfInterest.length - 1] === ""
                            }
                            className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                          >
                            <Plus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />{" "}
                            Add Area Of Interest
                          </Button>
                        </div>

                        <div className="flex flex-col space-y-1.5 mb-2">
                          <div className="flex items-center mb-1">
                            <Label>Soft Skills:</Label>
                            <div className="ml-2">
                              <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                            </div>
                          </div>
                          <div className="relative inline-block w-full">
                            <div
                              className="border rounded px-3 py-2 cursor-pointer"
                              onClick={toggleSoftSkillsDropdown}
                            >
                              {softSkills.length > 0
                                ? softSkills.join(", ")
                                : "Select Soft Skills"}
                            </div>
                            {softSkillsDropdownOpen && (
                              <div
                                className="absolute z-10 bg-white border rounded mt-1 w-full max-h-60 overflow-y-auto"
                                onClick={closeSoftSkillsDropdown}
                              >
                                {[
                                  "Communication",
                                  "Leadership",
                                  "Teamwork",
                                  "Problem-Solving",
                                ].map((skill) => (
                                  <div key={skill} className="p-2">
                                    <label className="flex items-center space-x-2">
                                      <input
                                        type="checkbox"
                                        checked={softSkills.includes(skill)}
                                        onChange={() =>
                                          handleSoftSkillsChange(skill)
                                        }
                                      />
                                      <span>{skill}</span>
                                    </label>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                    <hr
                      className="mt-4 mb-6"
                      style={{
                        border: "0",
                        height: "0.5px",
                        backgroundColor: "black",
                      }}
                    />

                    <button
                      onClick={toggleAcademicProject}
                      className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                    >
                      <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                        {academicProjectOpen ? (
                          <CircleChevronUpIcon />
                        ) : (
                          <CircleChevronDownIcon />
                        )}
                      </div>
                      <span className="ml-2">Academic Project Details</span>
                      <div className="ml-2 flex items-center">
                        <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                      </div>
                    </button>
                    {academicProjectOpen && (
                      <div className="mt-4">
                        {/* <h3 className="text-2xl font-bold mb-4">
                          Academic Projects
                        </h3> */}
                        <h2 className="text-sm mb-1 text-justify mb-2">
                          <h2 className="text-base mb-1">
                            <b>
                              Instructions to fill the the Academic projects
                              section:
                            </b>
                          </h2>
                          <i>
                            Lorem ipsum dolor sit amet, consectetur adipiscing
                            elit, sed do eiusmod tempor incididunt ut labore et
                            dolore magna aliqua.
                            <ul className="list-disc ml-4 mt-1">
                              <li>
                                Sed ut perspiciatis unde omnis iste natus error
                                sit voluptatem accusantium doloremque
                                laudantium, totam rem aperiam, eaque ipsa quae
                                ab illo inventore veritatis et quasi architecto
                                beatae vitae dicta sunt explicabo.
                              </li>
                              <li>
                                Nemo enim ipsam voluptatem quia voluptas sit
                                aspernatur aut odit aut fugit, sed quia
                                consequuntur magni dolores eos qui ratione{" "}
                              </li>
                              <li>
                                {" "}
                                Ut enim ad minima veniam, quis nostrum
                                exercitationem ullam corporis suscipit
                                laboriosam, nisi ut aliquid ex ea commodi
                                consequatur
                              </li>
                            </ul>
                          </i>
                        </h2>

                        {academicProjects.map((project, index) => (
                          <div
                            key={index}
                           className="border p-4 project-container mb-4"
                          >
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label>Project Title:</Label>
                              <Input
                                type="text"
                                placeholder="Project Title"
                                value={project.projectTitle}
                                onChange={(e) => {
                                  handleProjectChange(
                                    "academic",
                                    index,
                                    "projectTitle",
                                    e.target.value
                                  );
                                  validateAcademicProjectTitle(e.target.value);
                                }}
                                className="mb-2"
                              />
                              {errors.academicProjectTitle && (
                                <span className="text-red-500">
                                  {errors.academicProjectTitle}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label>Description:</Label>
                              <Textarea
                                className="mb-2"
                                placeholder="Description"
                                value={project.description}
                                onChange={(e) => {
                                  handleProjectChange(
                                    "academic",
                                    index,
                                    "description",
                                    e.target.value
                                  );
                                  validateAcademicDescription(e.target.value);
                                }}
                              />
                              {errors.academicDescription && (
                                <span className="text-red-500">
                                  {errors.academicDescription}
                                </span>
                              )}
                            </div>
                            <div className="mb-2">
                              <div className="flex flex-col space-y-1.5 mb-3">
                                <div className="flex items-center mb-1">
                                  <Label>Technologies:</Label>
                                  <div className="ml-2">
                                    <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                  </div>
                                </div>
                                {renderTechnologiesInput("academic", index)}
                              </div>
                            </div>
                            <div className="mb-2">
                              <div className="flex flex-col space-y-1.5 mb-2">
                                <div className="mb-2">Group or Single:</div>
                                <RadioGroup
                                  defaultValue={project.singleOrGroup}
                                  onValueChange={(value) =>
                                    handleProjectChange(
                                      "academic",
                                      index,
                                      "roleInProject",
                                      value
                                    )
                                  }
                                >
                                  <div className="flex items-center space-x-2">
                                    <RadioGroupItem
                                      value="single"
                                      id={`single-${index}`}
                                    />
                                    <Label htmlFor={`single-${index}`}>
                                      Single
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <RadioGroupItem
                                      value="group"
                                      id={`group-${index}`}
                                    />
                                    <Label htmlFor={`group-${index}`}>
                                      Group
                                    </Label>
                                  </div>
                                </RadioGroup>
                              </div>
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label>Duration:</Label>
                              <Input
                                className="mb-2"
                                type="text"
                                placeholder="Duration"
                                value={project.duration}
                                onChange={(e) => {
                                  handleProjectChange(
                                    "academic",
                                    index,
                                    "duration",
                                    e.target.value
                                  );
                                  validateAcademicDuration(e.target.value);
                                }}
                              />
                              {errors.academicDuration && (
                                <span className="text-red-500">
                                  {errors.academicDuration}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label>GitHub URL {"(Optional)"}</Label>
                              <Input
                                type="text"
                                className="mb-2"
                                placeholder="GitHub URL (Optional)"
                                value={project.gitHubUrl}
                                onChange={(e) =>
                                  handleProjectChange(
                                    "academic",
                                    index,
                                    "gitHubUrl",
                                    e.target.value
                                  )
                                }
                              />
                            </div>
                            <Button
                              onClick={() => removeProject("academic", index)}
                              disabled={academicProjects.length === 1}
                              className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                            >
                              <Minus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />
                              Remove Project
                            </Button>
                          </div>
                        ))}
                        <Button
                          onClick={() => addProject("academic")}
                          disabled={
                            !isLastAcademicProjectValid(
                              academicProjects[academicProjects.length - 1]
                            )
                          }
                          className="mb-3 flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                        >
                          <Plus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />{" "}
                          Add Academic Project
                        </Button>
                      </div>
                    )}

                    <hr
                      className="mt-4 mb-6"
                      style={{
                        border: "0",
                        height: "0.5px",
                        backgroundColor: "black",
                      }}
                    />
                    <button
                      onClick={toggleOtherProject}
                      className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                    >
                      <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                        {otherProjectOpen ? (
                          <CircleChevronUpIcon />
                        ) : (
                          <CircleChevronDownIcon />
                        )}
                      </div>
                      <span className="ml-2">Other Project Details</span>
                      <div className="ml-2 flex items-center">
                        <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                      </div>
                    </button>
                    {otherProjectOpen && (
                      <div className="mt-4">
                        {/* <h1 className="text-2xl font-bold mb-4 mt-2">
                          Other Projects
                        </h1> */}
                        <h2 className="text-sm mb-1 text-justify mb-2">
                          <h2 className="text-base mb-1 ">
                            <b>
                              Instructions to fill the Personel projects
                              section:
                            </b>
                          </h2>
                          <i>
                            Lorem ipsum dolor sit amet, consectetur adipiscing
                            elit, sed do eiusmod tempor incididunt ut labore et
                            dolore magna aliqua.
                            <ul className="list-disc ml-4 mt-1">
                              <li>
                                Sed ut perspiciatis unde omnis iste natus error
                                sit voluptatem accusantium doloremque
                                laudantium, totam rem aperiam, eaque ipsa quae
                                ab illo inventore veritatis et quasi architecto
                                beatae vitae dicta sunt explicabo.
                              </li>
                              <li>
                                Nemo enim ipsam voluptatem quia voluptas sit
                                aspernatur aut odit aut fugit, sed quia
                                consequuntur magni dolores eos qui ratione{" "}
                              </li>
                              <li>
                                {" "}
                                Ut enim ad minima veniam, quis nostrum
                                exercitationem ullam corporis suscipit
                                laboriosam, nisi ut aliquid ex ea commodi
                                consequatur
                              </li>
                            </ul>
                          </i>
                        </h2>
                        {personalProjects.map((project, index) => (
                          <div
                            key={index}
                             className="border p-4 project-container mb-4"
                          >
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label>Project Title:</Label>
                              <Input
                                className="mb-2"
                                type="text"
                                placeholder="Project Title"
                                value={project.projectTitle}
                                onChange={(e) => {
                                  handleProjectChange(
                                    "personal",
                                    index,
                                    "projectTitle",
                                    e.target.value
                                  );
                                  validateOtherProjectTitle(e.target.value);
                                }}
                              />
                              {errors.otherProjectTitle && (
                                <span className="text-red-500">
                                  {errors.otherProjectTitle}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label>Description:</Label>
                              <Textarea
                                className="mb-2"
                                placeholder="Description"
                                value={project.description}
                                onChange={(e) => {
                                  handleProjectChange(
                                    "personal",
                                    index,
                                    "description",
                                    e.target.value
                                  );
                                  validateOtherDescription(e.target.value);
                                }}
                              />
                              {errors.otherDescription && (
                                <span className="text-red-500">
                                  {errors.otherDescription}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label>Technologies:</Label>
                              <div className="mb-2">
                                {renderTechnologiesInput("personal", index)}
                              </div>
                              <Label>Duration:</Label>
                              <Input
                                className="mb-2"
                                type="text"
                                placeholder="Duration"
                                value={project.duration}
                                onChange={(e) => {
                                  handleProjectChange(
                                    "personal",
                                    index,
                                    "duration",
                                    e.target.value
                                  );
                                  validateOtherDuration(e.target.value);
                                }}
                              />
                              {errors.otherDuration && (
                                <span className="text-red-500">
                                  {errors.otherDuration}
                                </span>
                              )}
                            </div>

                            <div className="mb-2">
                              <div className="flex flex-col space-y-1.5 mb-4">
                                <div className="flex items-center mb-1">
                                  <Label>Group or Single:</Label>
                                  <div className="ml-2">
                                    <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                  </div>
                                </div>
                                <RadioGroup
                                  defaultValue={project.singleOrGroup}
                                  onValueChange={(value) =>
                                    handleProjectChange(
                                      "personal",
                                      index,
                                      "singleOrGroup",
                                      value
                                    )
                                  }
                                >
                                  <div className="flex items-center space-x-2">
                                    <RadioGroupItem
                                      value="single"
                                      id={`single-${index}`}
                                    />
                                    <Label htmlFor={`single-${index}`}>
                                      Single
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <RadioGroupItem
                                      value="group"
                                      id={`group-${index}`}
                                    />
                                    <Label htmlFor={`group-${index}`}>
                                      Group
                                    </Label>
                                  </div>
                                </RadioGroup>
                              </div>
                            </div>

                            <div className="flex flex-col space-y-1.5 mb-2">
                              <Label>GitHub URL {"(Optional)"}</Label>
                              <Input
                                className="mb-2"
                                type="text"
                                placeholder="GitHub URL Optional"
                                value={project.gitHubUrl}
                                onChange={(e) =>
                                  handleProjectChange(
                                    "personal",
                                    index,
                                    "gitHubUrl",
                                    e.target.value
                                  )
                                }
                              />
                            </div>
                            <Button
                              onClick={() => removeProject("personal", index)}
                              disabled={personalProjects.length === 1}
                              className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                            >
                              <Minus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />{" "}
                              Remove Project
                            </Button>
                          </div>
                        ))}
                        <Button
                          onClick={() => addProject("personal")}
                          disabled={
                            !isLastPersonalProjectValid(
                              personalProjects[personalProjects.length - 1]
                            )
                          }
                          className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                        >
                          <Plus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />{" "}
                          Add Other Project
                        </Button>
                      </div>
                    )}

                    <br />
                    {message && (
                      <div className="mt-4 text-center">{message}</div>
                    )}
                    <div className="flex justify-between flex-col sm:flex-row sm:justify-between items-center space-y-4 sm:space-y-0">
                      <PreviousButton
                        onClick={handlePrevious}
                        text="Previous"
                      />

                      <NextButton onClick={handleNext} text="Next" />
                    </div>
                  </form>
                </>
              </TabsContent>

              <TabsContent value="step4">
                <form onSubmit={handleSubmit}>
                  <h2 className="text-xl font-bold mt-4 mb-4">
                    STEP 4 - CERTIFICATIONS, ACHIEVEMENTS, AND PROFESSIONAL
                    LINKS
                  </h2>
                  {/* <div className="grid w-full items-center gap-4"> */}
                  <button
                    onClick={toggleCertifications}
                    className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                    type="button"
                  >
                    <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                      {certificationsOpen ? (
                        <CircleChevronUpIcon />
                      ) : (
                        <CircleChevronDownIcon />
                      )}{" "}
                    </div>
                    <span className="ml-2">Certifications Details</span>
                    <div className="ml-2 flex items-center">
                      <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                    </div>
                  </button>
                  {certificationsOpen && (
                    <div className="mt-4">
                      {/* <h2 className="text-xl font-bold text-2xl">
                        Certifications
                      </h2> */}
                      <h2 className="text-sm mb-1 text-justify mb-2">
                        <h2 className="text-base mb-1">
                          <b>Instructions to fill the Certificate section:</b>
                        </h2>
                        <i>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit, sed do eiusmod tempor incididunt ut labore et
                          dolore magna aliqua. Sed ut perspiciatis unde omnis
                          iste natus error sit voluptatem accusantium doloremque
                          laudantium, totam rem aperiam, eaque ipsa quae ab illo
                          inventore veritatis et quasi architecto beatae vitae
                          dicta sunt explicabo.
                        </i>
                      </h2>
                      {certifications.map((certification, index) => (
                        <div key={index} className="border p-4 mb-4">
                          <div className="flex flex-col space-y-1.5 mb-2">
                            <Label htmlFor={`certificationName-${index}`}>
                              Certification Name:
                            </Label>
                            <Input
                              id={`certificationName-${index}`}
                              placeholder="Certification Name"
                              value={certification.certificationName}
                              onChange={(e) => {
                                handleCertificationChange(
                                  index,
                                  "certificationName",
                                  e.target.value
                                );
                                validateCertificationName(e.target.value);
                              }}
                              required
                            />
                            {errors.certificationName && (
                              <span className="text-red-500">
                                {errors.certificationName}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col space-y-1.5 mb-2">
                            <Label htmlFor={`issuingOrganization-${index}`}>
                              Issuing Organization:
                            </Label>
                            <Input
                              id={`issuingOrganization-${index}`}
                              placeholder="Issuing Organization"
                              value={certification.issuingOrganization}
                              onChange={(e) => {
                                handleCertificationChange(
                                  index,
                                  "issuingOrganization",
                                  e.target.value
                                );
                                validateIssuingOrganization(e.target.value);
                              }}
                              required
                            />
                            {errors.issuingOrganization && (
                              <span className="text-red-500">
                                {errors.issuingOrganization}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-4 mb-2">
                            <div className="flex flex-col space-y-1.5">
                              <Label htmlFor={`startDate-${index}`}>
                                Start Date:
                              </Label>
                              <Input
                                id={`startDate-${index}`}
                                type="date"
                                value={certification.startDate}
                                onChange={(e) => {
                                  handleCertificationChange(
                                    index,
                                    "startDate",
                                    e.target.value
                                  );
                                  validateCertificationsStartDate(
                                    e.target.value
                                  );
                                }}
                                required
                              />
                              {errors.certificationsStartDate && (
                                <span className="text-red-500">
                                  {errors.certificationsStartDate}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col space-y-1.5">
                              <Label htmlFor={`endDate-${index}`}>
                                End Date:
                              </Label>
                              <Input
                                id={`endDate-${index}`}
                                type="date"
                                value={certification.endDate}
                                onChange={(e) => {
                                  handleCertificationChange(
                                    index,
                                    "endDate",
                                    e.target.value
                                  );
                                  validateCertificationsEndDate(e.target.value);
                                }}
                                required
                              />
                              {errors.certificationsEndDate && (
                                <span className="text-red-500">
                                  {errors.certificationsEndDate}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mb-4">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center mb-1">
                              <Label
                                htmlFor={`certificationFile-${index}`}
                                className="text-left sm:text-right"
                              >
                                Upload Certificate: <span style={{ color: "red" }}>**</span>
                              </Label>
                              <div className="mt-1 sm:mt-0 sm:ml-2">
                                <HelpTooltip content="Upload your certification document (PDF or image)" />
                              </div>
                            </div>
                            <Input
                              type="file"
                              id={`certificationFile-${index}`}
                              accept=".pdf,image/*"
                              onChange={(e) => handleFileChange(index, e)}
                              className="mb-2"
                              
                              ref={(el) => {
                                fileInputRefs.current[index] = el;
                              }}
                            />
                            {certification.certificationFile && (
                              <div className="mt-2 flex flex-col sm:flex-row items-center">
                                <span className="mb-2 sm:mb-0 sm:mr-2">
                                  Selected file: {certification?.certificationFile?.name}
                                </span>
                                <a
                                  href={URL.createObjectURL(certification?.certificationFile)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-500 underline mb-2 sm:mb-0 sm:mr-2"
                                >
                                  <div className="flex items-center space-x-1 ml-2">
                                    <Eye style={{ width: "20px", height: "20px" }} />
                                    <span>View File</span>
                                  </div>
                                </a>
                                <button
                                  onClick={() => removeCertificationFile(index)}
                                  className="text-red-500 underline"
                                >
                                  <div className="flex items-center space-x-1 ml-4">
                                    <Trash2 style={{ width: "18px", height: "18px" }} />
                                    <span>Remove File</span>
                                  </div>
                                </button>
                              </div>
                            )}
                          </div>

                          <Button
                            type="button"
                            onClick={() => handleRemoveCertification(index)}
                            disabled={certifications.length === 1}
                            className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                          >
                            <Minus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />{" "}
                            Remove Certification
                          </Button>
                        </div>
                      ))}
                      <Button
                        type="button"
                        onClick={handleAddCertification}
                        disabled={
                          !isLastCertificationsValid(
                            certifications[certifications.length - 1]
                          )
                        }
                        className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                      >
                        <Plus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />{" "}
                        Add Certification
                      </Button>
                    </div>
                  )}
                  <hr
                    className="mt-4 mb-6"
                    style={{
                      border: "0",
                      height: "0.5px",
                      backgroundColor: "black",
                    }}
                  />
                  <button
                    onClick={toggleOnlineCourse}
                    className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                    type="button"
                  >
                    <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                      {onlineCourseOpen ? (
                        <CircleChevronUpIcon />
                      ) : (
                        <CircleChevronDownIcon />
                      )}{" "}
                    </div>
                    <span className="ml-2 ">Online Course Details</span>
                    <div className="ml-2 flex items-center">
                      <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                    </div>
                  </button>
                  {onlineCourseOpen && (
                    <div className="mt-4">
                      {/* <h2 className="text-xl font-bold mt-4 text-2xl">
                        Online Courses
                      </h2> */}
                      <h2 className="text-sm mb-1 text-justify mb-2">
                        <h2 className="text-base mb-1">
                          <b>Instructions to fill the Online course section:</b>
                        </h2>
                        <i>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit, sed do eiusmod tempor incididunt ut labore et
                          dolore magna aliqua. Sed ut perspiciatis unde omnis
                          iste natus error sit voluptatem accusantium doloremque
                          laudantium, totam rem aperiam, eaque ipsa quae ab illo
                          inventore veritatis et quasi architecto beatae vitae
                          dicta sunt explicabo.
                        </i>
                      </h2>
                      {onlineCourses.map((course, index) => (
                        <div key={index} className="border p-4 mb-4">
                          <div className="flex flex-col space-y-1.5 mb-2">
                            <Label htmlFor={`courseName-${index}`}>
                              Course Name:
                            </Label>
                            <Input
                              id={`courseName-${index}`}
                              placeholder="Course Name"
                              value={course.courseName}
                              onChange={(e) => {
                                handleOnlineCourseChange(
                                  index,
                                  "courseName",
                                  e.target.value
                                );
                                validateCourseName(e.target.value);
                              }}
                              required
                            />
                            {errors.courseName && (
                              <span className="text-red-500">
                                {errors.courseName}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col space-y-1.5 mb-2">
                            <Label htmlFor={`platform-${index}`}>
                              Platform:
                            </Label>
                            <Input
                              id={`platform-${index}`}
                              placeholder="Platform (e.g., Coursera, Udemy)"
                              value={course.platform}
                              onChange={(e) => {
                                handleOnlineCourseChange(
                                  index,
                                  "platform",
                                  e.target.value
                                );
                                validatePlatform(e.target.value);
                              }}
                              required
                            />
                            {errors.platform && (
                              <span className="text-red-500">
                                {errors.platform}
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-4 mb-2">
                            <div className="flex flex-col space-y-1.5">
                              <Label htmlFor={`startDate-${index}`}>
                                Start Date:
                              </Label>
                              <Input
                                id={`startDate-${index}`}
                                type="date"
                                value={course.startDate}
                                onChange={(e) => {
                                  handleOnlineCourseChange(
                                    index,
                                    "startDate",
                                    e.target.value
                                  );
                                  validateOnlineStartDate(e.target.value);
                                }}
                                required
                              />
                              {errors.onlineStartDate && (
                                <span className="text-red-500">
                                  {errors.onlineStartDate}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col space-y-1.5">
                              <Label htmlFor={`endDate-${index}`}>
                                End Date:
                              </Label>
                              <Input
                                id={`endDate-${index}`}
                                type="date"
                                value={course.endDate}
                                onChange={(e) => {
                                  handleOnlineCourseChange(
                                    index,
                                    "endDate",
                                    e.target.value
                                  );
                                  validateOnlineEndDate(e.target.value);
                                }}
                                required
                              />
                              {errors.onlineEndDate && (
                                <span className="text-red-500">
                                  {errors.onlineEndDate}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mb-4">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center mb-1">
                              <Label
                                htmlFor={`onlinecourseFile-${index}`}
                                className="text-left sm:text-right"
                              >
                                Upload Online Course: <span style={{ color: "red" }}>**</span>
                              </Label>
                              <div className="mt-1 sm:mt-0 sm:ml-2">
                                <HelpTooltip content="Upload your certification document (PDF or image)" />
                              </div>
                            </div>
                            <Input
                              type="file"
                              id={`onlinecourseFile-${index}`}
                              accept=".pdf,image/*"
                              onChange={(e) => handleOnlinecourseFileChange(index, e)}
                              className="mb-2"
                              
                              ref={(el) => {
                                onlinecourseFileInputRefs.current[index] = el;
                              }}
                            />
                            {course.onlinecourseFile && (
                              <div className="mt-2 flex flex-col sm:flex-row items-center">
                                <span className="mb-2 sm:mb-0 sm:mr-2">
                                  Selected file: {course?.onlinecourseFile?.name}
                                </span>
                                <a
                                  href={URL.createObjectURL(course?.onlinecourseFile)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-500 underline mb-2 sm:mb-0 sm:mr-2"
                                >
                                  <div className="flex items-center space-x-1 ml-2">
                                    <Eye style={{ width: "20px", height: "20px" }} />
                                    <span>View File</span>
                                  </div>
                                </a>
                                <button
                                  onClick={() => removeOnlinecourseFile(index)}
                                  className="text-red-500 underline"
                                >
                                  <div className="flex items-center space-x-1 ml-4">
                                    <Trash2 style={{ width: "18px", height: "18px" }} />
                                    <span>Remove File</span>
                                  </div>
                                </button>
                              </div>
                            )}
                          </div>

                           <Button
                            type="button"
                            onClick={() => handleRemoveOnlineCourse(index)}
                            disabled={onlineCourses.length === 1}
                            className="flex items-center px-2 py-1 text-xs max-[400px]:px-1 max-[400px]:py-0.5 max-[400px]:text-xs"
                          >
                            <Minus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-2" />{" "}
                            Remove Online Course
                          </Button>
                        </div>
                      ))}
                      <Button
                        type="button"
                        onClick={handleAddOnlineCourse}
                        disabled={
                          !isLastOnlineCoursesValid(
                            onlineCourses[onlineCourses.length - 1]
                          )
                        }
                        className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                      >
                        <Plus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-3" />{" "}
                        Add Online Course
                      </Button>
                    </div>
                  )}
                  <hr
                    className="mt-4 mb-6"
                    style={{
                      border: "0",
                      height: "0.5px",
                      backgroundColor: "black",
                    }}
                  />
                  <button
                    onClick={toggleAchivements}
                    className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                    type="button"
                  >
                    <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                      {achivementsOpen ? (
                        <CircleChevronUpIcon />
                      ) : (
                        <CircleChevronDownIcon />
                      )}{" "}
                    </div>
                    <span className="ml-2">Achivements Details</span>
                    <div className="ml-2 flex items-center">
                      <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                    </div>
                  </button>
                  {achivementsOpen && (
                    <div className="mt-4">
                      {/* <h2 className="text-2xl">
                        <b>Achivements</b>
                      </h2> */}
                      <h2 className="text-sm mb-1 text-justify mb-2">
                        <h2 className="text-base mb-1">
                          <b>Instructions to fill the Achivements section:</b>
                        </h2>
                        <i>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit, sed do eiusmod tempor incididunt ut labore et
                          dolore magna aliqua. Sed ut perspiciatis unde omnis
                          iste natus error sit voluptatem accusantium doloremque
                          laudantium, totam rem aperiam, eaque ipsa quae ab illo
                          inventore veritatis et quasi architecto beatae vitae
                          dicta sunt explicabo.
                        </i>
                      </h2>
                      {achivements.map((achievement, index) => (
                        <div key={index} className="border p-4 mb-4">
                          <div className="flex flex-col space-y-1.5 mb-2">
                            <Label htmlFor={`name-${index}`}>
                              Achivement Name:
                            </Label>
                            <Input
                              id={`name-${index}`}
                              placeholder="AchiveMent Name "
                              value={achievement.name}
                              onChange={(e) => {
                                handleAchivementsChange(
                                  index,
                                  "name",
                                  e.target.value
                                );
                                validateAchivementsName(e.target.value);
                              }}
                              required
                            />
                            {errors.achivementsName && (
                              <span className="text-red-500">
                                {errors.achivementsName}
                              </span>
                            )}
                          </div>
                          <div className="flex flex-col space-y-1.5 mb-2">
                            <Label htmlFor={`type-${index}`}>
                              Achivement Type:
                            </Label>
                            <Input
                              id={`type-${index}`}
                              placeholder="Achivement Type"
                              value={achievement.type}
                              onChange={(e) => {
                                handleAchivementsChange(
                                  index,
                                  "type",
                                  e.target.value
                                );
                                validateAchivementsType(e.target.value);
                              }}
                              required
                            />
                            {errors.achivementsType && (
                              <span className="text-red-500">
                                {errors.achivementsType}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-col space-y-1.5 mb-2">
                            <Label htmlFor={`heldOn-${index}`}>
                              Held On Date:
                            </Label>
                            <Input
                              id={`heldOn-${index}`}
                              type="date"
                              value={achievement.heldOn}
                              onChange={(e) => {
                                handleAchivementsChange(
                                  index,
                                  "heldOn",
                                  e.target.value
                                );
                                validateAchivementsHeldOn(e.target.value);
                              }}
                              required
                            />
                            {errors.achivementsHeldOn && (
                              <span className="text-red-500">
                                {errors.achivementsHeldOn}
                              </span>
                            )}
                          </div>


                          <div className="mb-4">
                            <div className="flex flex-col sm:flex-row items-start sm:items-center mb-1">
                              <Label
                                htmlFor={`achievementsCertifiction-${index}`}
                                className="text-left sm:text-right"
                              >
                                Upload Certificate: <span style={{ color: "red" }}>**</span>
                              </Label>
                              <div className="mt-1 sm:mt-0 sm:ml-2">
                                <HelpTooltip content="Upload your certification document (PDF or image)" />
                              </div>
                            </div>
                            <Input
                              type="file"
                              id={`achievementsCertifiction-${index}`}
                              accept=".pdf,image/*"
                              onChange={(e) => handleAchivementsFileChange(index, e)}
                              className="mb-2"
                              ref={(el) => {
                                achivementFileInputRefs.current[index] = el;
                              }}
                            />
                            {achievement.achievementsCertifiction && (
                              <div className="mt-2 flex flex-col sm:flex-row items-center">
                                <span className="mb-2 sm:mb-0 sm:mr-2">
                                  Selected file: {achievement?.achievementsCertifiction?.name}
                                </span>
                                <a
                                  href={URL.createObjectURL(achievement?.achievementsCertifiction)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-blue-500 underline mb-2 sm:mb-0 sm:mr-2"
                                >
                                  <div className="flex items-center space-x-1 ml-2">
                                    <Eye style={{ width: "20px", height: "20px" }} />
                                    <span>View File</span>
                                  </div>
                                </a>
                                <button
                                  onClick={() => removeAchivementsFile(index)}
                                  className="text-red-500 underline"
                                >
                                  <div className="flex items-center space-x-1 ml-4">
                                    <Trash2 style={{ width: "18px", height: "18px" }} />
                                    <span>Remove File</span>
                                  </div>
                                </button>
                              </div>
                            )}
                          </div>

                          
                          <Button
                            type="button"
                            onClick={() => handleRemoveAchivements(index)}
                            disabled={achivements.length === 1}
                            className="flex items-center px-2 py-1 text-xs max-[400px]:px-1 max-[400px]:py-0.5 max-[400px]:text-xs"
                          >
                            <Minus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-2" />{" "}
                            Remove Achivements
                          </Button>
                        </div>
                      ))}
                      <Button
                        type="button"
                        onClick={handleAddAchivements}
                        disabled={
                          !isLastAchivementsValid(
                            achivements[achivements.length - 1]
                          )
                        }
                        className="flex items-center px-3 py-2 text-sm max-[400px]:px-2 max-[400px]:py-1 max-[400px]:text-xs"
                      >
                        <Plus className="h-4 w-4 max-[400px]:h-3 max-[400px]:w-2" />{" "}
                        Add Achivements
                      </Button>
                    </div>
                  )}
                  <hr
                    className="mt-4 mb-6"
                    style={{
                      border: "0",
                      height: "0.5px",
                      backgroundColor: "black",
                    }}
                  />
                  <button
                    onClick={toggleSocialMedia}
                    className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                    type="button"
                  >
                    <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                      {socialMediaOpen ? (
                        <CircleChevronUpIcon />
                      ) : (
                        <CircleChevronDownIcon />
                      )}{" "}
                    </div>
                    <span className="ml-2">
                      Professional Digital Links Details
                    </span>
                    <div className="ml-2 flex items-center">
                      <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                    </div>
                  </button>
                  {socialMediaOpen && (
                    <div className="grid w-full items-center gap-4 mt-4">
                      {/* <h2 className="text-2xl">
                        <b>Professional Digital Links</b>
                      </h2> */}
                      <h2 className="text-sm mb-1 text-justify mb-2">
                        <h2 className="text-base mb-1">
                          <b>
                            Instructions to fill the Social Media Link section:
                          </b>
                        </h2>
                        <i>
                          Lorem ipsum dolor sit amet, consectetur adipiscing
                          elit, sed do eiusmod tempor incididunt ut labore et
                          dolore magna aliqua. Sed ut perspiciatis unde omnis
                          iste natus error sit voluptatem accusantium doloremque
                          laudantium, totam rem aperiam, eaque ipsa quae ab illo
                          inventore veritatis et quasi architecto beatae vitae
                          dicta sunt explicabo.
                        </i>
                      </h2>
                      <div className="border p-4 mb-4">
                        <div className="flex flex-col space-y-1.5 mb-2">
                          <Label htmlFor="linkedInProfileUrl">
                            LinkedIn URL *
                          </Label>
                          <Input
                            id="linkedInProfileUrl"
                            placeholder="LinkedIn Profile URL"
                            value={socialMedias.linkedInProfileUrl}
                            onChange={(e) => {
                              handleSocialMediaChange(
                                "linkedInProfileUrl",
                                e.target.value
                              );
                              validateLinkedInProfileUrl(e.target.value);
                            }}
                          />
                          {errors.linkedInProfileUrl && (
                            <span className="text-red-500">
                              {errors.linkedInProfileUrl}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col space-y-1.5 mb-2">
                          <Label htmlFor="personalWebsiteUrl">
                            Personal Website or Portfolio {"(Optional)"}
                          </Label>
                          <Input
                            id="personalWebsiteUrl"
                            placeholder="Personal Website URL"
                            value={socialMedias.personalWebsiteUrl}
                            onChange={(e) => {
                              handleSocialMediaChange(
                                "personalWebsiteUrl",
                                e.target.value
                              );
                              validatePersonalWebsiteUrl(e.target.value);
                            }}
                            required
                          />
                          {errors.personalWebsiteUrl && (
                            <span className="text-red-500">
                              {errors.personalWebsiteUrl}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col space-y-1.5 mb-2">
                          <Label htmlFor="gitHubUrl">GitHub URL*</Label>
                          <Input
                            id="gitHubUrl"
                            placeholder="GitHub URL"
                            value={socialMedias.gitHubUrl}
                            onChange={(e) => {
                              handleSocialMediaChange(
                                "gitHubUrl",
                                e.target.value
                              );
                              validateGitHubUrl(e.target.value);
                            }}
                            required
                          />
                          {errors.gitHubUrl && (
                            <span className="text-red-500">
                              {errors.gitHubUrl}
                            </span>
                          )}
                        </div>
                      </div>
                      <br />
                    </div>
                  )}
                  <hr
                    className="mt-4 mb-6"
                    style={{
                      border: "0",
                      height: "0.5px",
                      backgroundColor: "black",
                    }}
                  />
                  <button
                    onClick={toggleResume}
                    className="flex items-center w-full text-left font-bold py-2 px-4 hover:bg-gray-100"
                  >
                    <div className="flex items-center justify-center h-5 w-5 sm:h-7 sm:w-7">
                      {resumeOpen ? (
                        <CircleChevronUpIcon />
                      ) : (
                        <CircleChevronDownIcon />
                      )}
                    </div>
                    <span className="ml-2">Resume Details</span>
                    <div className="ml-2 flex items-center">
                      <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                    </div>
                  </button>
                  {resumeOpen && (
                    <div className="w-full mb-8">
                      <div className="flex items-center mb-2 mt-4">
                        <Label htmlFor="name" className="text-left">
                          Upload Resume:
                        </Label>
                        <div className="ml-2">
                          <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                        </div>
                      </div>
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handleResumeChange}
                        ref={fileInputRef}
                        className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring hover:ring focus:border-blue-100"
                      />
                      {resume && (
                        <div>
                          <p>Selected file: {resume.name}</p>
                          <div className="flex items-center mt-1">
                            <a
                              href={URL.createObjectURL(resume)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-500 underline"
                            >
                              <div className="flex items-center space-x-1 ml-2">
                                <Eye
                                  style={{ width: "20px", height: "20px" }}
                                />
                                <span>View File</span>
                              </div>
                            </a>
                            <button
                              onClick={handleRemoveResume}
                              className="ml-5 text-red-500 underline"
                            >
                              <div className="flex items-center space-x-1 ml-3">
                                <Trash2
                                  style={{ width: "18px", height: "18px" }}
                                />
                                <span>Remove File</span>
                              </div>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  <div className="flex justify-between mt-6 flex-col sm:flex-row sm:justify-between items-center space-y-4 sm:space-y-0">
                    <PreviousButton onClick={handlePrevious} text="Previous" />

                    <NextButton onClick={handleNext} text="Next" />
                  </div>{" "}
                  {/* </div> */}
                </form>
              </TabsContent>

              <TabsContent value="step5">
                <div className="text-left mb-9">
                  <h2 className="text-xl font-bold mt-4">
                    STEP 5 - RESUME TEMPLATE
                  </h2>
                  <h2 className="text-sm mb-2 text-justify mt-4 mb-10">
                    <i>
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit,
                      sed do eiusmod tempor incididunt ut labore et dolore magna
                      aliqua. Lorem ipsum dolor sit amet, consectetur adipiscing
                      elit, sed do eiusmod tempor incididunt ut labore et dolore
                      magna aliqua. Lorem ipsum dolor sit amet, consectetur
                      adipiscing elit, sed do eiusmod tempor incididunt ut
                      labore et dolore magna aliqua.
                    </i>
                    <div className="flex mt-4">
                      <button
                        className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                        onClick={handleClearSelection}
                      >
                        Clear Selection
                      </button>
                    </div>
                  </h2>
                </div>
                <div className="grid grid-cols-3 gap-4 w-full items-center">
                  <ImageCard
                    imageSrc="/resume1.jpg"
                    selected={selectedResume === "resume1"}
                    onImageClick={handleImageClick}
                    onSelect={() => handleSelect("resume1")}
                  />
                  <ImageCard
                    imageSrc="/resume2.jpg"
                    selected={selectedResume === "resume2"}
                    onImageClick={handleImageClick}
                    onSelect={() => handleSelect("resume2")}
                  />
                  <ImageCard
                    imageSrc="/resume3.jpg"
                    selected={selectedResume === "resume3"}
                    onImageClick={handleImageClick}
                    onSelect={() => handleSelect("resume3")}
                  />
                </div>

                {/* Pop-up Image Modal */}
                {modalImage && (
                  <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-90">
                    <div className="relative bg-white p-4 rounded-lg shadow-lg w-80 h-80 transition-transform duration-300">
                      <button
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600"
                        onClick={handleCloseModal}
                      >
                        &times;
                      </button>
                      <img
                        src={modalImage}
                        className="w-full h-full object-contain"
                        alt=""
                      />
                    </div>
                  </div>
                )}

                <div className="flex justify-between mt-6 flex-col sm:flex-row sm:justify-between items-center space-y-4 sm:space-y-0">
                  <PreviousButton onClick={handlePrevious} text="Previous" />
                  <NextButton onClick={handleNext} text="Next" />
                </div>
              </TabsContent>

              <TabsContent value="step6">
                <>
                  <h2 className="text-xl font-bold mt-4 mb-4">
                    STEP 6 - CONFORMATION AND SUBMIT
                  </h2>
                  <h2 className="text-sm mb-1 text-justify mb-2">
                    <h2 className="text-sm mb-1 ">
                      <b>Confirmatation:</b>
                    </h2>
                    <i>
                      Lorem ipsum dolor sit amet, consectetur adipiscing elit,
                      sed do eiusmod tempor incididunt ut labore et dolore magna
                      aliqua.
                      <ul className="list-disc ml-4 mt-1">
                        <li>
                          Sed ut perspiciatis unde omnis iste natus error sit
                          voluptatem accusantium doloremque laudantium, totam
                          rem aperiam, eaque ipsa quae ab illo inventore
                          veritatis et quasi architecto beatae vitae dicta sunt
                          explicabo.
                        </li>
                        <li>
                          Nemo enim ipsam voluptatem quia voluptas sit
                          aspernatur aut odit aut fugit, sed quia consequuntur
                          magni dolores eos qui ratione{" "}
                        </li>
                        <li>
                          Nemo enim ipsam voluptatem quia voluptas sit
                          aspernatur aut odit aut fugit, sed quia consequuntur
                          magni dolores eos qui ratione{" "}
                        </li>
                        <li>
                          Sed ut perspiciatis unde omnis iste natus error sit
                          voluptatem accusantium doloremque laudantium, totam
                          rem aperiam, eaque ipsa quae ab illo inventore
                          veritatis et quasi architecto beatae vitae dicta sunt
                          explicabo.
                        </li>
                        <li>
                          Nemo enim ipsam voluptatem quia voluptas sit
                          aspernatur aut odit aut fugit, sed quia consequuntur
                          magni dolores eos qui ratione{" "}
                        </li>

                        <li>
                          {" "}
                          Ut enim ad minima veniam, quis nostrum exercitationem
                          ullam corporis suscipit laboriosam, nisi ut aliquid ex
                          ea commodi consequatur
                        </li>
                        <li>
                          Sed ut perspiciatis unde omnis iste natus error sit
                          voluptatem accusantium doloremque laudantium, totam
                          rem aperiam, eaque ipsa quae ab illo inventore
                          veritatis et quasi architecto beatae vitae dicta sunt
                          explicabo.
                        </li>
                        <li>
                          Nemo enim ipsam voluptatem quia voluptas sit
                          aspernatur aut odit aut fugit, sed quia consequuntur
                          magni dolores eos qui ratione{" "}
                        </li>
                      </ul>
                    </i>
                  </h2>
                  <p className="mb-2">
                    Click on the Submit button to genrate resume
                  </p>
                  <p className="mb-5">
                    <div className="flex items-center mb-2">
                      <input
                        type="checkbox"
                        id="confirmCheckbox"
                        className="mr-2"
                        checked={isChecked}
                        onChange={(e) => setIsChecked(e.target.checked)}
                      />
                      <label htmlFor="confirmCheckbox" className="text-sm">
                        I have read and understood the terms and conditions.
                      </label>
                    </div>
                  </p>
                  <div className="flex justify-between flex-col sm:flex-row sm:justify-between items-center space-y-4 sm:space-y-0">
                    <PreviousButton onClick={handlePrevious} text="Previous" />
                    <Button
                      onClick={handleSubmit}
                      type="submit"
                      disabled={loading || !isChecked}
                      className="flex items-center justify-between px-6 py-1.5 text-white font-bold rounded-full shadow-lg border border-gray-300 bg-gradient-to-b from-green-400 to-green-500 hover:from-green-300 hover:to-green-400 active:from-green-500 active:to-green-400 transition-all duration-200 relative"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          <span className="tracking-wide uppercase">
                            {" "}
                            Please wait{" "}
                          </span>
                        </>
                      ) : (
                        <>
                          <div
                            className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1/3 bg-white rounded-full p-2 flex items-center justify-center border-2 border-green-400"
                            style={{ width: "45px", height: "45px" }}
                          >
                            <Save
                              className="text-green-500"
                              style={{ width: "30px", height: "30px" }}
                            />
                          </div>
                          <span className="tracking-wide uppercase ml-8">
                            Submit
                          </span>
                        </>
                      )}{" "}
                    </Button>{" "}
                  </div>
                </>
              </TabsContent>
            </CardContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};

export default PlacementEnrollmentEditForm;
