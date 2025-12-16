"use client";

import { ChangeEvent, KeyboardEvent, useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import FormData from "form-data";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useCookies } from "react-cookie";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
  ChevronsLeft,
  ChevronsRight,
  CircleHelp,
  CircleMinus,
  Eye,
  HardDriveDownload,
  InfoIcon,
  Save,
  Trash2,
} from "lucide-react";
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
  Loader2,
  Minus,
  Plus,
} from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import HelpTooltip from "@/components/common/helpTooltip";
import NextButton from "@/components/common/nextButton";
import PreviousButton from "@/components/common/previousButton";
import { placementRegisterAdd } from "@/redux/slice/placementRegistration/placementRegistration";

interface ImageCardProps {
  imageSrc: string; // Define imageSrc as a string type
  selected: boolean; // Define selected as a boolean type
  onImageClick: (src: string) => void; // Define onImageClick as a function that takes a string and returns void
  onSelect: () => void; // Define onSelect as a function that returns void
}

function ImageCard({ imageSrc, selected, onImageClick, onSelect }: ImageCardProps) {
  return (
    <div className="relative flex flex-col items-center">
      <div
        className={`relative shadow-lg rounded-md overflow-visible  ${selected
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

// CSS styles to be added to your global stylesheet or a CSS module


const PlacementEnrollmentAddForm = () => {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [cookies, removeCookie] = useCookies(["token"]);
  //Dropdown usestate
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
  const [isChecked, setIsChecked] = useState<boolean>(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const [selectedResume, setSelectedResume] = useState("");
  const [modalImage, setModalImage] = useState(null);

  const handleSelect = (resume: any) => {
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

  const handleImageClick = (imageSrc: any) => {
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

  const user = useAppSelector((state) => state.userSignIn.user);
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
    firstName: "",
    lastName: "",
    phone: "",
    gender: "male",
    dob: "",
    summary: "",
    degree: "",
    department: "",
    address: "",
    year: "",
    startYear: "",
    twelfthmarksheet: null,
    tenthmarksheet: null,
    institution: "",
    semmarksheets: [],
    pgsemmarksheets: [],
    certificationsCourses: {
      certifications: [
        {
          certificationName: "",
          issuingOrganization: "",
          startDate: "",
          endDate: "",
          certificationFile: null,
        },
      ],
      onlineCourses: [],
    },
    resume: null,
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

    diplomaCollegeName: "",
    diplomaGraduationYear: "",
    diplomaDegree: "",
    diplomaDepartment: "",

    hslcschoolName: "",
    hslcYearOfPassing: "",
    hslcPercentage: "",
    hslctwelfthmarksheet: null,

    sslcschoolName: "",
    sslcYearOfPassing: "",
    sslcPercentage: "",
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
    areaOfInterest: [],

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
  const validateAlternateEmail = (value: string) => {
    const regex =
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.(com|ac\.in|co\.uk|fr|org|net|gov|info|edu)$/;
    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        alternateEmail: "Invalid Email Address...",
      }));
    } else {
      setErrors((prev) => ({ ...prev, alternateEmail: "" }));
    }
  };

  const validateAddress = (value: string) => {
    const regex = /^[A-Za-z0-9\s\/\-,.]+$/;

    if (!regex.test(value) || value.length < 2) {
      setErrors((prev) => ({
        ...prev,
        address: "Invalid Address.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, address: "" }));
    }
  };

  const validateDob = (value: string) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;

    // Parse the input date and the current date
    const inputDate = new Date(value);
    const currentDate = new Date();

    // Calculate the minimum allowed date (15 years ago)
    const minDate = new Date();
    minDate.setFullYear(currentDate.getFullYear() - 15);

    // Validate if the input date is at least 15 years ago
    if (inputDate > minDate) {
      setErrors((prev) => ({
        ...prev,
        dob: "Invalid DOB. You entered that you are less than 15 years old.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, dob: "" }));
    }
  };

  const validateUgCollegeName = (value: string) => {
    const regex = /^[A-Za-z\s',.-]+$/;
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
    const regex = /^[A-Za-z\s',.-]+$/;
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

  const validateDiplomaCollegeName = (value: string) => {
    const regex = /^[A-Za-z\s',.-]+$/;
    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        diplomaCollegeName:
          "Invalid College Name. Only letters and spaces allowed.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, diplomaCollegeName: "" }));
    }
  };
  const validateDiplomaGraduationYear = (value: string) => {
    const year = parseInt(value, 10);
    if (isNaN(year) || year < 2010 || year > 2050) {
      setErrors((prev) => ({
        ...prev,
        diplomaGraduationYear: "Invalid Graduation Year",
      }));
    } else {
      setErrors((prev) => ({ ...prev, diplomaGraduationYear: "" }));
    }
  };

  const validateDiplomaDegree = (value: string) => {
    if (!value) {
      setErrors((prev) => ({
        ...prev,
        diplomaDegree: "Please select a PG Degree.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, diplomaDegree: "" }));
    }
  };

  const validateDiplomaDepartment = (value: string) => {
    if (!value) {
      setErrors((prev) => ({
        ...prev,
        diplomaDepartment: "Please select a Department.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, diplomaDepartment: "" }));
    }
  };

  const validateHslcSchoolName = (value: string) => {
    const regex = /^[A-Za-z\s'-]+$/;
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
  const validateHslcPercentage = (value: string) => {
    // Regular expression to match numbers with up to two decimal places
    const regex = /^(100(\.0{1,2})?|[1-9]?\d(\.\d{1,2})?)$/;

    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        hslcPercentage:
          "Invalid Percentage. It should be a number between 0 and 100.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, hslcPercentage: "" }));
    }
  };

  const validateSslcSchoolName = (value: string) => {
    const regex = /^[A-Za-z\s'-]+$/;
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

  const validateSslcPercentage = (value: string) => {
    // Regular expression to match numbers with up to two decimal places
    const regex = /^(100(\.0{1,2})?|[1-9]?\d(\.\d{1,2})?)$/;

    if (!regex.test(value)) {
      setErrors((prev) => ({
        ...prev,
        sslcPercentage:
          "Invalid Percentage. It should be a number between 0 and 100.",
      }));
    } else {
      setErrors((prev) => ({ ...prev, sslcPercentage: "" }));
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

  const validateStartDate = (value: string) => {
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

  const validateEndDate = (startDate: string, endDate: string) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;

    // Check if the end date format is correct
    if (!regex.test(endDate)) {
      setErrors((prev) => ({
        ...prev,
        endDate: "Invalid date format. Use YYYY-MM-DD.",
      }));
      return;
    }

    // Check if the end date is after the start date
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (end <= start) {
      setErrors((prev) => ({
        ...prev,
        endDate: "End date must be after the start date.",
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
    const regex = /^[A-Za-z\s',.-]+$/;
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
    const regex = /^[A-Za-z\s',.-]+$/;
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
    const regex = /^[A-Za-z0-9\s-]+$/;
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

  const validateCertificationsStartDate = (value: string) => {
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

  const validateCertificationsEndDate = (
    startDate: string,
    endDate: string
  ) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;

    // Check if the end date format is correct
    if (!regex.test(endDate)) {
      setErrors((prev) => ({
        ...prev,
        certificationsEndDate: "Invalid date format. Use YYYY-MM-DD.",
      }));
      return;
    }

    // If there is a start date, ensure the end date is after the start date
    if (startDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (end <= start) {
        setErrors((prev) => ({
          ...prev,
          certificationsEndDate: "End date must be after the start date.",
        }));
        return;
      }
    }

    // Clear the error if everything is valid
    setErrors((prev) => ({ ...prev, certificationsEndDate: "" }));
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

  const validateOnlineStartDate = (value: string) => {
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


  const validateOnlineEndDate = (startDate: string, endDate: string) => {
    const regex = /^\d{4}-\d{2}-\d{2}$/;

    // Check if the end date format is correct
    if (!regex.test(endDate)) {
      setErrors((prev) => ({
        ...prev,
        onlineEndDate: "Invalid date format. Use YYYY-MM-DD.",
      }));
      return;
    }

    // If there is a start date, ensure the end date is after the start date
    if (startDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (end <= start) {
        setErrors((prev) => ({
          ...prev,
          onlineEndDate: "End date must be after the start date.",
        }));
        return;
      }
    }

    // Clear the error if everything is valid
    setErrors((prev) => ({ ...prev, onlineEndDate: "" }));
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

  const validateAchivementsHeldOn = (value: any) => {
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
      project.singleOrGroup &&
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

  interface SemesterMarksheet {
    [key: string]: any;
    hasArrears: "yes" | "no";
    totalArrears: string;
    currentArrears: string;
    clearedArrears: string;
  }

  interface Marksheet {
    gpa: string;
    semester: string;
    status: string;
    totalArrears: string;
    currentArrears: string;
    clearedArrears: string;
    hasArrears: "yes" | "no";

  }

  interface PgDetails {
    collegeName: string;
    degree: string;
    department: string;
    graduationYear: string;
    pgSemMarksheets: SemesterMarksheet[];
    hasHistoryOfArrears: string;
    currentArrears: string;
    clearedArrears: string;
    totalArrears: string;
    marksheet: (Marksheet & { pgSemMarksheets: SemesterMarksheet[] })[];
  }

  interface UgDetails {
    collegeName: string;
    degree: string;
    department: string;
    graduationYear: string;
    ugSemMarksheets: SemesterMarksheet[];
    hasHistoryOfArrears: string;
    totalArrears: string;
    currentArrears: string;
    clearedArrears: string;
    marksheet: (Marksheet & { ugSemMarksheets: SemesterMarksheet[] })[];
  }

  interface DiplomaDetails {
    collegeName: string;
    degree: string;
    department: string;
    graduationYear: string;
    diplomaMarksheets: SemesterMarksheet[];
    hasHistoryOfArrears: string;
    totalArrears: string;
    currentArrears: string;
    clearedArrears: string;
    marksheet: (Marksheet & { diplomaMarksheets: SemesterMarksheet[] })[];
  }
  interface Degree {
    degree: string;
    department: string;
    semester: number;
  }

  interface EducationInfo {
    _id: string;
    degree: string;
    graduate: string;
    // Add other properties as needed
  }

  const [degrees, setDegrees] = useState<Degree[]>([]);
  const [pgDegrees, setPgDegrees] = useState<EducationInfo[]>([]);
  const [ugDegrees, setUgDegrees] = useState<EducationInfo[]>([]);
  const [diplomaDegrees, setDiplomaDegrees] = useState<EducationInfo[]>([]);
  const [pgDetails, setPgDetails] = useState<PgDetails>({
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
        semester: "",
        status: "",
        totalArrears: "",
        currentArrears: "",
        clearedArrears: "",
        hasArrears: "no",

      },
    ],
  });
  const [ugDetails, setUgDetails] = useState<UgDetails>({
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
        semester: "",
        status: "",
        totalArrears: "",
        currentArrears: "",
        clearedArrears: "",
        hasArrears: "no",
      },
    ],
  });
  const [hslc, setHslc] = useState<{
    schoolName: string;
    YearOfPassing: string;
    percentage: string;
    twelfthmarksheet: File | null;
  }>({
    schoolName: "",
    YearOfPassing: "",
    percentage: "",
    twelfthmarksheet: null,
  });
  const [sslc, setSslc] = useState<{
    schoolName: string;
    YearOfPassing: string;
    percentage: string;
    tenthmarksheet: File | null;
  }>({
    schoolName: "",
    YearOfPassing: "",
    percentage: "",
    tenthmarksheet: null,
  });
  

  const [diploma, setDiploma] = useState(false);

  const [diplomaDetails, setDiplomaDetails] = useState<DiplomaDetails>({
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
        semester: "",
        status: '',
        totalArrears: "",
        currentArrears: "",
        clearedArrears: "",
        hasArrears: "no",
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

  const handleInputChange = (field: any, value: any) => {
    setPgDetails((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };
  const handleDiplomaInputChange = (field: any, value: any) => {
    setDiplomaDetails((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };

  const handleUgInputChange = (field: any, value: any) => {
    setUgDetails((prevState) => ({
      ...prevState,
      [field]: value,
    }));
  };
  const handleArrearsChange = (value: any) => {
    setPgDetails((prev) => ({
      ...prev,
      hasHistoryOfArrears: value ? "yes" : "no", // Update based on selection
    }));
  };
  const handleUGArrearsChange = (value: any, type: any) => {
    setUgDetails((prev) => ({
      ...prev,
      hasHistoryOfArrears: value ? "yes" : "no", // Update based on selection
    }));
  };
  const handleDiplomaArrearsChange = (value: any, type: any) => {
    setDiplomaDetails((prev) => ({
      ...prev,
      hasHistoryOfArrears: value ? "yes" : "no", // Update based on selection
    }));
  };

  // const handleChange = (event: any) => {
  //   const { target } = event;
  //   if (target) {
  //     const { name, value, type, checked } = target;
  //     if (type === "radio" || type === "checkbox") {
  //       setFormData((prev) => ({
  //         ...prev,
  //         [name]: type === "checkbox" ? checked : value,
  //       }));
  //     } else if (target.dataset.level) {
  //       const { level, field } = target.dataset;
  //       let details: any;
  //       let setDetails: ((value: any) => void) | undefined;
  //       let emptySemMarksheets: { [key: string]: any[] } = {}; // Initialize with an empty object

  //       if (level === "pg") {
  //         details = pgDetails;
  //         setDetails = setPgDetails;
  //         emptySemMarksheets = { pgSemMarksheets: [] };
  //       } else if (level === "ug") {
  //         details = ugDetails;
  //         setDetails = setUgDetails;
  //         emptySemMarksheets = { ugSemMarksheets: [] };
  //       } else if (level === "diploma") {
  //         details = diplomaDetails;
  //         setDetails = setDiplomaDetails;
  //         emptySemMarksheets = { diplomaMarksheets: [] };
  //       }

  //       const updatedDetails = {
  //         ...details,
  //         [field]: value,
  //         ...(field === "degree" || field === "department"
  //           ? emptySemMarksheets
  //           : {}),
  //       };

  //       if (setDetails) {
  //         setDetails(updatedDetails);
  //       } else {
  //         console.error(`No setter found for level: ${level}`);
  //       }
  //     } else {
  //       setFormData((prev) => ({
  //         ...prev,
  //         [name]: value,
  //       }));
  //     }
  //   }
  // };


  // Separate handler for Select component value changes


  // Update the function signature to handle both event-based and direct value changes
  

  const handleChange = (
    levelOrEvent: string | ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    field?: string,
    value?: string
  ) => {
    // Handle direct value changes (like from Select component)
    if (typeof levelOrEvent === 'string' && field && value !== undefined) {
      const level = levelOrEvent;
      let details: any;
      let setDetails: ((value: any) => void) | undefined;
      let emptySemMarksheets: { [key: string]: any[] } = {};
  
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
  
      if (setDetails) {
        setDetails(updatedDetails);
      } else {
        console.error(`No setter found for level: ${level}`);
      }
      return;
    }
  
    // Handle event-based changes
    if (typeof levelOrEvent === 'object' && levelOrEvent !== null && 'target' in levelOrEvent) {
      const { target } = levelOrEvent;
      
      // Update type guard to check for both input and textarea elements
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        const { name, value, type } = target;
        
        // Handle checkbox separately since HTMLTextAreaElement doesn't have 'checked' property
        const checked = target instanceof HTMLInputElement ? target.checked : undefined;
  
        if (type === "radio" || type === "checkbox") {
          setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
          }));
        } else if ('dataset' in target && target.dataset.level) {
          const level = target.dataset.level;
          const datasetField = target.dataset.field;
          
          if (!datasetField) {
            console.error('No field specified in dataset');
            return;
          }
  
          let details: any;
          let setDetails: ((value: any) => void) | undefined;
          let emptySemMarksheets: { [key: string]: any[] } = {};
  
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
            [datasetField]: value,
            ...(datasetField === "degree" || datasetField === "department"
              ? emptySemMarksheets
              : {}),
          };
  
          if (setDetails) {
            setDetails(updatedDetails);
          } else {
            console.error(`No setter found for level: ${level}`);
          }
        } else {
          setFormData((prev) => ({
            ...prev,
            [name]: value,
          }));
        }
      }
    }
  };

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
      if (field === "collegeName") {
        validateDiplomaCollegeName(value);
      }
      if (field === "graduationYear") {
        validateDiplomaGraduationYear(value);
      }

      if (field === "degree") {
        validateDiplomaDegree(value);
      }
      if (field === "department") {
        validateDiplomaDepartment(value);
      }
    }
  };

  const handleSemesterChange = (
    level: "pg" | "ug" | "diploma",
    index: number,
    field: string,
    value: string | File 
  ) => {
    if (level === "pg") {
      const newSemesters = [...pgDetails.pgSemMarksheets];
      newSemesters[index] = { ...newSemesters[index], [field]: value };
      if (field === 'gpa' || field === 'marksheet') {
        if (newSemesters[index].gpa && newSemesters[index].marksheet) {
          newSemesters[index].status = "Marksheet/Result Received";
        } else if (newSemesters[index].gpa) {
          newSemesters[index].status = "Result Received";
        } else {
          newSemesters[index].status = "";
        }
      }
      setPgDetails((prev) => ({ ...prev, pgSemMarksheets: newSemesters }));
    } else if (level === "ug") {
      const newSemesters = [...ugDetails.ugSemMarksheets];
      newSemesters[index] = { ...newSemesters[index], [field]: value };
      // Automatically update status based on GPA and marksheet
      if (field === 'gpa' || field === 'marksheet') {
        if (newSemesters[index].gpa && newSemesters[index].marksheet) {
          newSemesters[index].status = "Marksheet/Result Received";
        } else if (newSemesters[index].gpa) {
          newSemesters[index].status = "Result Received";
        } else {
          newSemesters[index].status = "";

        }
      }
      setUgDetails((prev) => ({ ...prev, ugSemMarksheets: newSemesters }));
    } else if (level === "diploma") {
      const newSemesters = [...diplomaDetails.diplomaMarksheets];
      newSemesters[index] = { ...newSemesters[index], [field]: value };
      if (field === 'gpa' || field === 'marksheet') {
        if (newSemesters[index].gpa && newSemesters[index].marksheet) {
          newSemesters[index].status = "Marksheet/Result Received";
        } else if (newSemesters[index].gpa) {
          newSemesters[index].status = "Result Received";
        } else {
          newSemesters[index].status = "";
        }
      }
      setDiplomaDetails((prev) => ({
        ...prev,
        diplomaMarksheets: newSemesters,
      }));
    }
  };

  const twelfthFileInputRef = useRef<HTMLInputElement>(null);
  const tenthFileInputRef = useRef<HTMLInputElement>(null);

  const removeFileHslcSslc = (type: "twelfth" | "tenth") => {
    if (type === "twelfth") {
      setHslc((prev) => ({ ...prev, twelfthmarksheet: null }));
      if (tenthFileInputRef.current) {
        tenthFileInputRef.current.value = "";
      }
    } else {
      setSslc((prev) => ({ ...prev, tenthmarksheet: null }));
      if (twelfthFileInputRef.current) {
        twelfthFileInputRef.current.value = "";
      }
    }
  };

  const handleImageChange = (e: { target: { name: any; files: any } }) => {
    const { name, files } = e.target;
    if (files && files[0]) {
      if (name === "tenthmarksheet") {
        setSslc((prev) => ({ ...prev, [name]: files[0] }));
      } else if (name === "twelfthmarksheet") {
        setHslc((prev) => ({ ...prev, [name]: files[0] }));
      }
    }
  };
  // Create a single ref for an array of input elements
  const pgFileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const ugFileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const diplomaFileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Update refs when pgSemMarksheets changes
  useEffect(() => {
    pgFileInputRefs.current = pgFileInputRefs.current.slice(
      0,
      pgDetails.pgSemMarksheets.length
    );
    ugFileInputRefs.current = ugFileInputRefs.current.slice(
      0,
      ugDetails.ugSemMarksheets.length
    );
    diplomaFileInputRefs.current = diplomaFileInputRefs.current.slice(
      0,
      diplomaDetails.diplomaMarksheets.length
    );
  }, [
    pgDetails.pgSemMarksheets,
    ugDetails.ugSemMarksheets,
    diplomaDetails.diplomaMarksheets,
  ]);

  const removeFile = (level: string, index: number) => {
    if (level === "pg") {
      const newSemesters = [...pgDetails.pgSemMarksheets];
      newSemesters[index] = { ...newSemesters[index], marksheet: null };
      setPgDetails((prev) => ({ ...prev, pgSemMarksheets: newSemesters }));
      if (pgFileInputRefs.current[index]) {
        pgFileInputRefs.current[index].value = "";
      }
    } else if (level === "ug") {
      const newSemesters = [...ugDetails.ugSemMarksheets];
      newSemesters[index] = { ...newSemesters[index], marksheet: null };
      setUgDetails((prev) => ({ ...prev, ugSemMarksheets: newSemesters }));
      if (ugFileInputRefs.current[index]) {
        ugFileInputRefs.current[index].value = "";
      }
    } else if (level === "diploma") {
      const newSemesters = [...diplomaDetails.diplomaMarksheets];
      newSemesters[index] = { ...newSemesters[index], marksheet: null };
      setDiplomaDetails((prev) => ({
        ...prev,
        diplomaMarksheets: newSemesters,
      }));
      if (diplomaFileInputRefs.current[index]) {
        diplomaFileInputRefs.current[index].value = "";
      }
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
              status: "",
              hasArrears: "no",
              totalArrears: "",
              currentArrears: '',
              clearedArrears: '',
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
              status: "",
              hasArrears: "no",
              totalArrears: "",
              currentArrears: '',
              clearedArrears: '',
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
              status: "",
              hasArrears: "no",
              totalArrears: "",
              currentArrears: '',
              clearedArrears: '',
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

  const calculateCgpa = (pgSemMarksheets: any[]) => {
    const totalGpa = pgSemMarksheets.reduce(
      (acc: number, curr: { gpa: string }) => acc + (parseFloat(curr.gpa) || 0),
      0
    );
    return (totalGpa / pgSemMarksheets.length).toFixed(2);
  };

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

  interface Project {
    projectTitle: string;
    description: string;
    technologiesUsed: string[];
    duration: string;
    gitHubUrl: string;
    singleOrGroup?: string; // Optional for personal projects
  }

  const [academicProjects, setAcademicProjects] = useState<Project[]>([
    {
      projectTitle: "",
      description: "",
      technologiesUsed: [],
      singleOrGroup: "single",
      duration: "",
      gitHubUrl: "",
    },
  ]);
  const [personalProjects, setPersonalProjects] = useState<Project[]>([
    {
      projectTitle: "",
      description: "",
      technologiesUsed: [],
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
    index: number,
    e: KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      const value = (e.target as HTMLInputElement).value.trim();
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
        (e.target as HTMLInputElement).value = "";
      }
    }
  };

  const handleBadgeRemove = (
    type: string,
    projectIndex: number,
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

  const [socialMedias, setSocialMedias] = useState({
    linkedInProfileUrl: "",
    personalWebsiteUrl: "",
    gitHubUrl: "",
  });

  const handleSocialMediaChange = (key: string, value: string) => {
    setSocialMedias({
      ...socialMedias,
      [key]: value,
    });
  };
  type User = any;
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
      console.log("user verify called");
    }
  }, [cookies.token, dispatch]);

  useEffect(() => {
    console.log("User in add form:", user);
    if (user && user.user) {
      setFormData((prevFormData) => ({
        ...prevFormData,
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
      }));
    } else {
      console.log("User data is not available.");
    }
  }, [user]);
  type AnyObject = { [key: string]: any };

  // Now, let's create a type that intersects our expected fields with this flexible type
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
  } & AnyObject;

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
  } & AnyObject;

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
      if (!sslc.tenthmarksheet) {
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

    const missingFields = [];
    const errorFields = [];

    // Step 1 validation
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
      "institution",
    ];

    step1Fields.forEach((field) => {
      if (!typedFormData[field]) missingFields.push(getFieldLabel(field));
      if (typedError[field]) errorFields.push(getFieldLabel(field));
    });

    // Step 2 validation
    // UG details
    if (!ugDetails.collegeName) missingFields.push("College Name");
    if (!ugDetails.degree) missingFields.push("Degree");
    if (!ugDetails.department) missingFields.push("Department");
    if (!ugDetails.graduationYear) missingFields.push("Graduation Year");

    // 10th details
    if (!sslc.tenthmarksheet) {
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

    // Display toast for missing fields
    if (missingFields.length > 0) {
      toast({
        title: "Missing Fields",
        description: `Please fill in the following fields: ${missingFields.join(
          ", "
        )}`,
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    // Display toast for error fields
    if (errorFields.length > 0) {
      toast({
        title: "Validation Error",
        description: `Please correct errors in: ${errorFields.join(", ")}`,
        variant: "destructive",
      });
      setLoading(false);
      return;
    }

    const filterEmptyFields = (
      obj: { [s: string]: unknown } | ArrayLike<unknown>
    ) => {
      return Object.fromEntries(
        Object.entries(obj).filter(
          ([_, v]) => v !== "" && v !== null && v !== undefined && v !== "NaN"
        )
      );
    };

    try {
      const formDataToSend = new FormData() as any;
      formDataToSend.append("rollno", formData.rollno);

      formDataToSend.append("firstName", formData.firstName);
      formDataToSend.append("lastName", formData.lastName);
      formDataToSend.append("dob", formData.dob);
      formDataToSend.append("gender", formData.gender);
      formDataToSend.append("email", formData.email);
      formDataToSend.append("alternateEmail", formData.alternateEmail);
      formDataToSend.append("institution", formData.institution);

      formDataToSend.append("phone", formData.phone);
      formDataToSend.append("address", formData.address);
      formDataToSend.append("summary", formData.summary);
      formDataToSend.append("degree", formData.degree);
      formDataToSend.append("department", formData.department);
      formDataToSend.append("year", formData.year);
      formDataToSend.append("startYear", formData.startYear);
      formDataToSend.append("selectedPdfType", selectedTemplate);

      const educationalBackground = {
        hslc: filterEmptyFields({
          schoolName: hslc.schoolName,
          yearOfPassing: hslc.YearOfPassing,
          percentage: hslc.percentage,
        }),
        sslc: filterEmptyFields({
          schoolName: sslc.schoolName,
          yearOfPassing: sslc.YearOfPassing,
          percentage: sslc.percentage,
        }),
        diploma: filterEmptyFields({
          collegeName: diplomaDetails.collegeName,
          degree: diplomaDetails.degree,
          department: diplomaDetails.department,
          graduationYear: diplomaDetails.graduationYear,
          currentGpaPercentage: calculateCgpa(diplomaDetails.diplomaMarksheets),
          hasHistoryOfArrears: diplomaDetails.hasHistoryOfArrears,
          currentArrears: diplomaDetails.currentArrears,
          clearedArrears: diplomaDetails.clearedArrears,
          totalArrears: diplomaDetails.totalArrears,
          marksheet: diplomaDetails.diplomaMarksheets.map((marksheet) => ({
            diplomaMarksheets: marksheet.diplomaMarksheets,
            gpa: marksheet.gpa,
            semester: marksheet.semester,
            status: marksheet.status,
            totalArrears: marksheet.totalArrears,
            currentArrears: marksheet.currentArrears,
            clearedArrears: marksheet.clearedArrears,
            hasArrears: marksheet.hasArrears,

          })),
        }),
        undergraduate: filterEmptyFields({
          collegeName: ugDetails.collegeName,
          degree: ugDetails.degree,
          department: ugDetails.department,
          graduationYear: ugDetails.graduationYear,
          currentGpaPercentage: calculateCgpa(ugDetails.ugSemMarksheets),
          hasHistoryOfArrears: ugDetails.hasHistoryOfArrears,
          currentArrears: ugDetails.currentArrears,
          clearedArrears: ugDetails.clearedArrears,
          totalArrears: ugDetails.totalArrears,
          marksheet: ugDetails.ugSemMarksheets.map((marksheet) => ({
            ugSemMarksheets: marksheet.ugSemMarksheets,
            gpa: marksheet.gpa,
            semester: marksheet.semester,
            status: marksheet.status,
            totalArrears: marksheet.totalArrears,
            currentArrears: marksheet.currentArrears,
            clearedArrears: marksheet.clearedArrears,
            hasArrears: marksheet.hasArrears,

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
          currentGpaPercentage: calculateCgpa(pgDetails.pgSemMarksheets),
          marksheet: pgDetails.pgSemMarksheets.map((marksheet) => ({
            pgSemMarksheets: marksheet.pgSemMarksheets,
            gpa: marksheet.gpa,
            semester: marksheet.semester,
            status: marksheet.status,
            totalArrears: marksheet.totalArrears,
            currentArrears: marksheet.currentArrears,
            clearedArrears: marksheet.clearedArrears,
            hasArrears: marksheet.hasArrears,

          })),
        }),
      };

      formDataToSend.append(
        "educationalBackground",
        JSON.stringify(educationalBackground)
      );

      // Append files
      if (hslc.twelfthmarksheet) {
        formDataToSend.append("twelfthmarksheet", hslc.twelfthmarksheet);
      }
      if (sslc.tenthmarksheet) {
        formDataToSend.append("tenthmarksheet", sslc.tenthmarksheet);
      }

      const certificationsMetadata: CertificationMetadata[] = [];
      certifications.forEach((cert, index) => {
        formDataToSend.append(`Certification[${index}]`, cert.certificationFile);
        certificationsMetadata.push({
          certificationName: cert.certificationName,
          issuingOrganization: cert.issuingOrganization,
          startDate: cert.startDate,
          endDate: cert.endDate,
          fileName: cert?.certificationFile?.name,
          index: index
        });
      });

      const onlinecoursesMetadata: OnlineCourseMetadata[] = [];
      onlineCourses.forEach((cert, index) => {
        formDataToSend.append(`onlineCertification[${index}]`, cert.onlinecourseFile);
        onlinecoursesMetadata.push({
          courseName: cert.courseName,
          platform: cert.platform,
          startDate: cert.startDate,
          endDate: cert.endDate,
          fileName: cert?.onlinecourseFile?.name,
          index: index
        });
      });

      const achivementsMetadata: AchievementMetadata[] = [];
      achivements.forEach((cert, index) => {
        formDataToSend.append(`achievementsCertifiction[${index}]`, cert.achievementsCertifiction);
        achivementsMetadata.push({
          name: cert.name,
          type: cert.type,
          heldOn: cert.heldOn,
          fileName: cert?.achievementsCertifiction?.name,
          index: index
        });
      });

      const internshipsMetadata: InternshipMetadata[] = [];
      internships.forEach((internship, index) => {

        formDataToSend.append(`interncertification[${index}]`, internship.internCertificationFile);

        internshipsMetadata.push({
          jobTitle: internship.jobTitle,
          companyName: internship.companyName,
          location: internship.location,
          startDate: internship.startDate,
          endDate: internship.endDate,
          responsibilitiesAchievements: internship.responsibilitiesAchievements,
          projectsWorkedOn: internship.projectsWorkedOn,
          fileName: internship.internCertificationFile?.name,
          index: index
        });
      });


      const pgSemMarksheetsMetadata = [];
      pgDetails.pgSemMarksheets.forEach((file, index) => {
        formDataToSend.append(`pgSemMarksheets[${index}]`, file.marksheet);
        pgSemMarksheetsMetadata.push({
          semester: file.semester,
          gpa: file.gpa,
          fileName: file?.marksheet?.name,
          status: file.status,
          index: index // Include the index
        });
      });

      const ugSemMarksheetsMetadata = [];
      ugDetails.ugSemMarksheets.forEach((file, index) => {
        formDataToSend.append(`ugSemMarksheets[${index}]`, file.marksheet);
        ugSemMarksheetsMetadata.push({
          semester: file.semester,
          gpa: file.gpa,
          status: file.status,
          fileName: file?.marksheet?.name,
          index: index // Include the index
        });
      });

      const diplomaSemMarksheetsMetadata = [];
      diplomaDetails.diplomaMarksheets.forEach((file, index) => {
        formDataToSend.append(`diplomaMarksheets[${index}]`, file.marksheet);
        diplomaSemMarksheetsMetadata.push({
          semester: file.semester,
          gpa: file.gpa,
          status: file.status,
          fileName: file?.marksheet?.name,
          index: index // Include the index
        });
      });

      const professionalExperience = {
        internships: internshipsMetadata,
        skillset: {
          programmingLanguages: programmingLanguages.filter(
            (lang) => lang !== ""
          ),
          toolsTechnologies: toolsTechnologies.filter((tool) => tool !== ""),
          others: others.filter((other) => other !== ""),
          softSkills: softSkills,
          areaOfInterest: areaOfInterest.filter((area) => area !== ""),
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
        certifications: certificationsMetadata,
        onlineCourses: onlinecoursesMetadata,
      };
      formDataToSend.append(
        "certificationsCourses",
        JSON.stringify(certificationsCourses)
      );
      formDataToSend.append("achievements", JSON.stringify(achivementsMetadata));
      formDataToSend.append("socialMedias", JSON.stringify(socialMedias));
      formDataToSend.append("resume", resume);
      const response = await dispatch(placementRegisterAdd({ formDataToSend, token: cookies.token }));



      if (response.payload && !response.error) {
        console.log("User registered successfully", response);
        toast({
          title: "Success",
          description: "Form submitted successfully!",
          variant: "success",
          style: {
            backgroundColor: "#399918",
            color: "#ffffff",
          },
        } as any);
        // Optionally, you can redirect here if needed
        // router.push("/");
      } else {
        // If there's an error in the response, throw it to be caught by the catch block
        throw new Error("Registration failed");
      }
    } catch (error) {
      console.error("Error submitting form", error);
      toast({
        title: "Error",
        description: "An error occurred while submitting the form. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSemesterArrearsChange = (index: number, field: 'currentArrears' | 'clearedArrears', value: string) => {
    setUgDetails(prevState => ({
      ...prevState,
      ugSemMarksheets: prevState.ugSemMarksheets.map((sem, i) =>
        i === index
          ? { ...sem, [field]: value }
          : sem
      )
    }));
  };

  const handleSemesterArrearsCheckbox = (index: number, checked: boolean) => {
    setUgDetails(prevState => ({
      ...prevState,
      ugSemMarksheets: prevState.ugSemMarksheets.map((sem, i) =>
        i === index
          ? {
            ...sem,
            hasArrears: checked ? "yes" : "no",
            currentArrears: checked ? sem.currentArrears : '',
            clearedArrears: checked ? sem.clearedArrears : '',
            totalArrears: checked ? (parseInt(sem.currentArrears || '0') + parseInt(sem.clearedArrears || '0')).toString() : ''
          }
          : sem
      )
    }));
  };

  const handlePgSemesterArrearsCheckbox = (index: number, checked: boolean) => {
    setPgDetails(prevState => ({
      ...prevState,
      pgSemMarksheets: prevState.pgSemMarksheets.map((sem, i) =>
        i === index
          ? {
            ...sem,
            hasArrears: checked ? "yes" : "no",
            currentArrears: checked ? sem.currentArrears : '',
            clearedArrears: checked ? sem.clearedArrears : '',
            totalArrears: checked ? (parseInt(sem.currentArrears || '0') + parseInt(sem.clearedArrears || '0')).toString() : ''
          }
          : sem
      )
    }));
  };

  const handleDiplomaDetailsChange = (index: number, checked: boolean) => {
    setDiplomaDetails(prevState => ({
      ...prevState,
      diplomaMarksheets: prevState.diplomaMarksheets.map((sem, i) =>
        i === index
          ? {
            ...sem,
            hasArrears: checked ? "yes" : "no",
            currentArrears: checked ? sem.currentArrears : '',
            clearedArrears: checked ? sem.clearedArrears : '',
            totalArrears: checked ? (parseInt(sem.currentArrears || '0') + parseInt(sem.clearedArrears || '0')).toString() : ''
          }
          : sem
      )
    }));
  };


  const getStatusInfo = (sem: any) => {
    const isStatusDisabled = sem.gpa || (sem.gpa && sem.marksheet);
    let statusValue = sem.status || "";

    if (sem.gpa && sem.marksheet) {
      statusValue = "Marksheet/Result Received";
    } else if (sem.gpa) {
      statusValue = "Result Received";
    }

    return {
      isStatusDisabled,
      statusValue
    };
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
                  Placement Registration Form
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
                        id="alternateEmail"
                        name="alternateEmail"
                        value={formData.alternateEmail}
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
                      value={formData.address}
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
                      value={formData.dob}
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
                      value={formData.summary}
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
                  {/* <h2 className="text-2xl font-bold mb-2">
                    Placement Registration Form - Step 2
                  </h2> */}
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
                      <Select
                        onValueChange={(value) =>
                          handleSelectChange("pg", "degree", value)
                        }
                      >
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
                        disabled={!pgDetails.degree}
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
                      <div className="flex items-center mb-1">
                        <Label htmlFor="graduationYear" className="text-right">
                          Graduation Year:
                        </Label>
                        <div className="ml-2">
                          <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                        </div>
                      </div>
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
                      <div className="flex items-center mb-1">
                        <Label className="text-right text-base">
                          Semesters:
                        </Label>
                        <div className="ml-2">
                          <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                        </div>
                      </div>
                      {pgDetails.pgSemMarksheets.map((sem, index) => (
                        <Card
                          key={index}
                          className={`mt-4 p-3 ${index % 2 === 0 ? 'bg-gray-100' : 'bg-gray-300'
                            }`}
                        >
                          <CardHeader className="p-2">
                            <h3 className="text-md font-semibold">Semester {sem.semester}</h3>
                          </CardHeader>
                          <CardContent className="p-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                              <div>
                                <Label htmlFor={`pg-semester-${index}`} className="text-xs">
                                  Semester Number
                                </Label>
                                <Input
                                  type="number"
                                  id={`pg-semester-${index}`}
                                  placeholder={`Semester ${sem.semester}`}
                                  value={sem.semester}
                                  onChange={(e) =>
                                    handleSemesterChange("pg", index, "semester", e.target.value)
                                  }
                                  className="h-8 text-sm"
                                />
                              </div>

                              <div>
                                <Label htmlFor={`pg-gpa-${index}`} className="text-xs">
                                  GPA
                                </Label>
                                <Input
                                  type="number"
                                  id={`pg-gpa-${index}`}
                                  placeholder="Enter GPA"
                                  value={sem.gpa}
                                  onChange={(e) =>
                                    handleSemesterChange("pg", index, "gpa", e.target.value)
                                  }
                                  className="h-8 text-sm"
                                />
                              </div>

                              <div>
                                <Label htmlFor={`pg-marksheet-${index}`} className="text-xs">
                                  Marksheet
                                </Label>
                                <Input
                                  type="file"
                                  id={`pg-marksheet-${index}`}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      handleSemesterChange("pg", index, "marksheet", file);
                                    }
                                  }}
                                  className="h-8 text-sm"
                                />
                              </div>

                              <div>
                                <Label htmlFor={`pg-status-${index}`} className="text-xs">
                                  Status
                                </Label>
                                <Select
                                  
                                  onValueChange={(value) =>
                                    handleSemesterChange("pg", index, "status", value)
                                  }
                                  value={getStatusInfo(sem).statusValue}
                                  disabled={getStatusInfo(sem).isStatusDisabled}
                                >
                                  <SelectTrigger id={`pg-status-${index}`} className="h-8 text-sm">
                                    <SelectValue placeholder="Select Status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {!getStatusInfo(sem).isStatusDisabled && (
                                      <>
                                        <SelectItem value="current semester">Current Semester</SelectItem>
                                        <SelectItem value="waiting for result">Waiting for Result</SelectItem>
                                      </>
                                    )}
                                    {sem.gpa && (
                                      <SelectItem value="Result Received">Result Received</SelectItem>
                                    )}
                                    {sem.gpa && sem.marksheet && (
                                      <SelectItem value="Marksheet/Result Received">Marksheet/Result Received</SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                           


                            {sem.marksheet && (
                              <div className="mt-2 flex flex-col sm:flex-row items-center text-sm">
                                <span className="mb-2 sm:mb-0 sm:mr-2">
                                  Selected file: {sem.marksheet.name}
                                </span>
                                {sem.marksheet.type.startsWith("image/") ? (
                                  <a
                                    href={URL.createObjectURL(sem.marksheet)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-500 underline mb-2 sm:mb-0 sm:mr-2"
                                  >
                                    <div className="flex items-center space-x-1 ml-2">
                                      <Eye style={{ width: "20px", height: "20px" }} />
                                      <span>View Image</span>
                                    </div>
                                  </a>
                                ) : (
                                  <a
                                    href={URL.createObjectURL(sem.marksheet)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-500 underline mb-2 sm:mb-0 sm:mr-2"
                                  >
                                    <div className="flex items-center space-x-1 ml-2">
                                      <Eye style={{ width: "20px", height: "20px" }} />
                                      <span>View File</span>
                                    </div>
                                  </a>
                                )}
                                <button
                                  onClick={() => removeFile("pg", index)}
                                  className="text-red-500 underline"
                                >
                                  <div className="flex items-center space-x-1 ml-4">
                                    <Trash2 style={{ width: "18px", height: "18px" }} />
                                    <span>Remove File</span>
                                  </div>
                                </button>
                              </div>
                            )}


                            <div className="mt-2">
                              <div className="flex items-center">
                                <Input
                                  type="checkbox"
                                  id={`pg-hasArrearsCheckbox-${index}`}
                                  checked={sem.hasArrears === "yes"}
                                  onChange={(e) => handlePgSemesterArrearsCheckbox(index, e.target.checked)}
                                  className="w-3 h-3 mr-1"
                                />
                                <Label
                                  htmlFor={`pg-hasArrearsCheckbox-${index}`}
                                  className="text-xs whitespace-nowrap"
                                >
                                  Do You Have Arrear
                                </Label>
                                <HelpTooltip content="Lorem ipsum dolor sit amet consectetur adipisicing elit." />
                              </div>

                              {sem.hasArrears === "yes" && (
                                <div className="grid grid-cols-3 gap-2 mt-2">

                                  <div>
                                    <Label htmlFor={`pg-currentArrears-${index}`} className="text-xs">
                                      Current Arrears:
                                    </Label>
                                    <Input
                                      type="number"
                                      id={`pg-currentArrears-${index}`}
                                      placeholder="Current"
                                      value={sem.currentArrears}
                                      onChange={(e) => handleSemesterChange("pg", index, "currentArrears", e.target.value)}
                                      className="h-6 text-sm"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`pg-clearedArrears-${index}`} className="text-xs">
                                      Cleared Arrears:
                                    </Label>
                                    <Input
                                      type="number"
                                      id={`pg-clearedArrears-${index}`}
                                      placeholder="Cleared"
                                      value={sem.clearedArrears}
                                      onChange={(e) => handleSemesterChange("pg", index, "clearedArrears", e.target.value)}
                                      className="h-6 text-sm"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`pg-totalArrears-${index}`} className="text-xs">
                                      Total Arrears:
                                    </Label>
                                    <Input
                                      type="number"
                                      id={`pg-totalArrears-${index}`}
                                      placeholder="Total"
                                      value={sem.totalArrears}
                                      onChange={(e) => handleSemesterChange("pg", index, "totalArrears", e.target.value)}
                                      className="h-6 text-sm"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          </CardContent>
                          <div className="mt-2">
                            <Button
                              onClick={() => removeSemester("pg", index)}
                              variant="ghost"
                              className="flex items-center justify-center"
                            >
                              <CircleMinus className="text-red-500" />
                              <span className="ml-2">Remove Semester</span>
                            </Button>
                          </div>
                        </Card>
                      ))}



                      <Button
                        onClick={() => addSemester("pg")}
                        disabled={
                          !pgDetails.department ||
                          pgDetails.pgSemMarksheets.length >=
                         (degrees.find(
                            (deg) =>
                              deg.degree === pgDetails.degree &&
                              deg.department === pgDetails.department
                          )?.semester ?? 0)
                        }
                        className="mt-2"
                      >
                        Add Semester
                      </Button>
                      <div className="mt-4">
                        Overall CGPA: {calculateCgpa(pgDetails.pgSemMarksheets)}
                      </div>
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={pgDetails.hasHistoryOfArrears === "yes"}
                          onChange={(e) =>
                            handleArrearsChange(e.target.checked)
                          }
                          className="mr-2"
                        />

                        <label>History Of Arrears</label>
                        <div className="ml-2">
                          <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                        </div>
                      </div>


                      {pgDetails.hasHistoryOfArrears === "yes" && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 border rounded-lg mt-4 bg-gray-50">

                          {/* Current Arrears */}
                          <div className="flex flex-col">
                            <Label htmlFor="currentArrears" className="text-gray-600">
                              Current Arrears:
                            </Label>
                            <Input
                              type="number"
                              placeholder="Current Arrears"
                              value={pgDetails.currentArrears}
                              onChange={(e) => handleInputChange("currentArrears", e.target.value)}
                              className="mt-1"
                            />
                          </div>
                          {/* Cleared Arrears */}
                          <div className="flex flex-col">
                            <Label htmlFor="clearedArrears" className="text-gray-600">
                              Cleared Arrears:
                            </Label>
                            <Input
                              type="number"
                              placeholder="Cleared Arrears"
                              value={pgDetails.clearedArrears}
                              onChange={(e) => handleInputChange("clearedArrears", e.target.value)}
                              className="mt-1"
                            />
                          </div>
                          {/* Total Arrears */}
                          <div className="flex flex-col">
                            <Label htmlFor="totalArrears" className="text-gray-600">
                              Total Arrears:
                            </Label>
                            <Input
                              type="number"
                              placeholder="Total Arrears"
                              value={pgDetails.totalArrears}
                              onChange={(e) => handleInputChange("totalArrears", e.target.value)}
                              className="mt-1"
                            />
                          </div>
                        </div>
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
                      <Select
                        onValueChange={(value) =>
                          handleSelectChange("ug", "degree", value)
                        }
                      >
                        <Label htmlFor="CollegeName" className="text-right">
                          College Name: <span style={{ color: "red" }}>**</span>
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
                          Degree: <span style={{ color: "red" }}>**</span>
                        </Label>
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
                        Department: <span style={{ color: "red" }}>**</span>
                      </Label>
                      <Select
                        onValueChange={(value) =>
                          handleSelectChange("ug", "department", value)
                        }
                        disabled={!ugDetails.degree}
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
                         
                        >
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
                      <div className="flex items-center mb-1">
                        <Label htmlFor="graduationYear" className="text-right">
                          Graduation Year:{" "}
                          <span style={{ color: "red" }}>**</span>
                        </Label>
                        <div className="ml-2">
                          <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                        </div>
                      </div>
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

                      <div className="flex items-center mb-1">
                        <Label className="text-right text-base">
                          Semesters:
                        </Label>
                        <div className="ml-2">
                          <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                        </div>
                      </div>
                      {ugDetails.ugSemMarksheets.map((sem, index) => (
                        <Card
                          key={index}
                          className={`mt-4 p-3 ${index % 2 === 0 ? 'bg-gray-100' : 'bg-gray-300'}`}
                        >
                          <CardHeader className="p-2">
                            <h3 className="text-md font-semibold">Semester {sem.semester}</h3>
                          </CardHeader>
                          <CardContent className="p-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                              <div>
                                <Label htmlFor={`ug-semester-${index}`} className="text-xs">
                                  Semester Number
                                </Label>
                                <Input
                                  type="number"
                                  id={`ug-semester-${index}`}
                                  placeholder={`Semester ${sem.semester}`}
                                  value={sem.semester}
                                  onChange={(e) =>
                                    handleSemesterChange("ug", index, "semester", e.target.value)
                                  }
                                  className="h-8 text-sm"
                                />
                              </div>

                              <div>
                                <Label htmlFor={`ug-gpa-${index}`} className="text-xs">
                                  GPA
                                </Label>
                                <Input
                                  type="number"
                                  id={`ug-gpa-${index}`}
                                  placeholder="Enter GPA"
                                  value={sem.gpa}
                                  onChange={(e) =>
                                    handleSemesterChange("ug", index, "gpa", e.target.value)
                                  }
                                  className="h-8 text-sm"
                                />
                              </div>

                              <div>
                                <Label htmlFor={`ug-marksheet-${index}`} className="text-xs">
                                  Marksheet
                                </Label>
                                <Input
                                  type="file"
                                  id={`ug-marksheet-${index}`}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                    handleSemesterChange("ug", index, "marksheet", file)
                                  }
                                }}
                                  className="h-8 text-sm"
                                />
                              </div>

                              <div>
                                <Label htmlFor={`ug-status-${index}`} className="text-xs">
                                  Status
                                </Label>
                                <Select
                                 
                                  onValueChange={(value) =>
                                    handleSemesterChange("ug", index, "status", value)
                                  }
                                  value={getStatusInfo(sem).statusValue}
                                  disabled={getStatusInfo(sem).isStatusDisabled}
                                >
                                  <SelectTrigger  id={`ug-status-${index}`} className="h-8 text-sm">
                                    <SelectValue placeholder="Select Status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {!getStatusInfo(sem).isStatusDisabled && (
                                      <>
                                        <SelectItem value="current semester">Current Semester</SelectItem>
                                        <SelectItem value="waiting for result">Waiting for Result</SelectItem>
                                      </>
                                    )}
                                    {sem.gpa && (
                                      <SelectItem value="Result Received">Result Received</SelectItem>
                                    )}
                                    {sem.gpa && sem.marksheet && (
                                      <SelectItem value="Marksheet/Result Received">Marksheet/Result Received</SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            {sem.marksheet && (
                              <div className="mt-2 flex flex-col sm:flex-row items-center text-sm">
                                <span className="mb-2 sm:mb-0 sm:mr-2">
                                  Selected file: {sem.marksheet.name}
                                </span>
                                {sem.marksheet.type.startsWith("image/") ? (
                                  <a
                                    href={URL.createObjectURL(sem.marksheet)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-500 underline mb-2 sm:mb-0 sm:mr-2"
                                  >
                                    <div className="flex items-center space-x-1 ml-2">
                                      <Eye style={{ width: "20px", height: "20px" }} />
                                      <span>View Image</span>
                                    </div>
                                  </a>
                                ) : (
                                  <a
                                    href={URL.createObjectURL(sem.marksheet)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-500 underline mb-2 sm:mb-0 sm:mr-2"
                                  >
                                    <div className="flex items-center space-x-1 ml-2">
                                      <Eye style={{ width: "20px", height: "20px" }} />
                                      <span>View File</span>
                                    </div>
                                  </a>
                                )}
                                <button
                                  onClick={() => removeFile("ug", index)}
                                  className="text-red-500 underline"
                                >
                                  <div className="flex items-center space-x-1 ml-4">
                                    <Trash2 style={{ width: "18px", height: "18px" }} />
                                    <span>Remove File</span>
                                  </div>
                                </button>
                              </div>
                            )}

                            <div className="mt-2">
                              <div className="flex items-center">
                                <Input
                                  type="checkbox"
                                  id={`ug-hasArrearsCheckbox-${index}`}
                                  checked={sem.hasArrears === "yes"}
                                  onChange={(e) => handleSemesterArrearsCheckbox(index, e.target.checked)}
                                  className="w-3 h-3 mr-1"
                                />
                                <Label
                                  htmlFor={`ug-hasArrearsCheckbox-${index}`}
                                  className="text-xs whitespace-nowrap"
                                >
                                  Do You Have Arrear                                </Label>
                                <HelpTooltip content="Lorem ipsum dolor sit amet consectetur adipisicing elit." />
                              </div>

                              {sem.hasArrears === "yes" && (
                                <div className="grid grid-cols-3 gap-2 mt-2">

                                  <div>
                                    <Label htmlFor={`ug-currentArrears-${index}`} className="text-xs">
                                      Current Arrears:
                                    </Label>
                                    <Input
                                      type="number"
                                      id={`ug-currentArrears-${index}`}
                                      placeholder="Current"
                                      value={sem.currentArrears}
                                      onChange={(e) => handleSemesterChange("ug", index, "currentArrears", e.target.value)}
                                      className="h-6 text-sm"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`ug-clearedArrears-${index}`} className="text-xs">
                                      Cleared Arrears:
                                    </Label>
                                    <Input
                                      type="number"
                                      id={`ug-clearedArrears-${index}`}
                                      placeholder="Cleared"
                                      value={sem.clearedArrears}
                                      onChange={(e) => handleSemesterChange("ug", index, "clearedArrears", e.target.value)}
                                      className="h-6 text-sm"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`ug-totalArrears-${index}`} className="text-xs">
                                      Total Arrears:
                                    </Label>
                                    <Input
                                      type="number"
                                      id={`ug-totalArrears-${index}`}
                                      placeholder="Total"
                                      value={sem.totalArrears}
                                      onChange={(e) => handleSemesterChange("ug", index, "totalArrears", e.target.value)}
                                      className="h-6 text-sm"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                          </CardContent>
                          <div className="mt-2">
                            <Button
                              onClick={() => removeSemester("ug", index)}
                              variant="ghost"
                              className="flex items-center justify-center"
                            >
                              <CircleMinus className="text-red-500" />
                              <span className="ml-2">Remove Semester</span>
                            </Button>
                          </div>
                        </Card>
                      ))}

                      <Button
                        onClick={() => addSemester("ug")}
                        disabled={
                          !ugDetails.department ||
                          ugDetails.ugSemMarksheets.length >=
                          (degrees.find(
                            (deg) =>
                              deg.degree === ugDetails.degree &&
                              deg.department === ugDetails.department
                          )?.semester ?? 0)
                        }
                        className="mt-2"
                      >
                        Add Semester
                      </Button>
                      <div className="mt-4">
                        Overall CGPA: {calculateCgpa(ugDetails.ugSemMarksheets)}
                      </div>
                      <div className="flex items-center mb-4 mt-2">
                        <input
                          type="checkbox"
                          checked={ugDetails.hasHistoryOfArrears === "yes"}
                          onChange={(e) =>
                            handleUGArrearsChange(e.target.checked, "ug")
                          }
                          className="mr-2"
                        />
                        <label>History Of Arrears</label>
                        <div className="ml-2">
                          <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                        </div>

                      </div>
                      {ugDetails.hasHistoryOfArrears === "yes" && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 border rounded-lg mt-4 bg-gray-50">

                          {/* Current Arrears */}
                          <div className="flex flex-col">
                            <Label htmlFor="currentArrears" className="text-gray-600">
                              Current Arrears:
                            </Label>
                            <Input
                              type="number"
                              placeholder="Enter current arrears"
                              value={ugDetails.currentArrears}
                              onChange={(e) => handleUgInputChange("currentArrears", e.target.value)}
                              className="mt-1"
                            />
                          </div>
                          {/* Cleared Arrears */}
                          <div className="flex flex-col">
                            <Label htmlFor="clearedArrears" className="text-gray-600">
                              Cleared Arrears:
                            </Label>
                            <Input
                              type="number"
                              placeholder="Enter cleared arrears"
                              value={ugDetails.clearedArrears}
                              onChange={(e) => handleUgInputChange("clearedArrears", e.target.value)}
                              className="mt-1"
                            />
                          </div>
                          {/* Total Arrears */}
                          <div className="flex flex-col">
                            <Label htmlFor="totalArrears" className="text-gray-600">
                              Total Arrears:
                            </Label>
                            <Input
                              type="number"
                              placeholder="Total Arrears"
                              value={ugDetails.totalArrears}
                              onChange={(e) => handleUgInputChange("totalArrears", e.target.value)}
                              className="mt-1"
                            />
                          </div>
                        </div>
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
                        {errors.diplomaCollegeName && (
                          <p style={{ color: "red" }}>
                            {errors.diplomaCollegeName}
                          </p>
                        )}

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
                      <div className="flex items-center mb-1">
                        <Label htmlFor="graduationYear" className="text-right">
                          Graduation Year:
                        </Label>
                        <div className="ml-2">
                          <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                        </div>
                      </div>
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
                      {errors.diplomaGraduationYear && (
                        <p style={{ color: "red" }}>
                          {errors.diplomaGraduationYear}
                        </p>
                      )}

                      <div className="flex items-center mb-2">
                        <Label className="text-right text-base">
                          Semesters:
                        </Label>
                        <div className="ml-2">
                          <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                        </div>
                      </div>
                      {diplomaDetails.diplomaMarksheets.map((sem, index) => (
                        <Card
                          key={index}
                          className={`mt-4 p-3 ${index % 2 === 0 ? 'bg-gray-100' : 'bg-gray-300'}`}
                        >
                          <CardHeader className="p-2">
                            <h3 className="text-md font-semibold">Semester {sem.semester}</h3>
                          </CardHeader>
                          <CardContent className="p-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                              <div>
                                <Label htmlFor={`diploma-semester-${index}`} className="text-xs">
                                  Semester Number
                                </Label>
                                <Input
                                  type="number"
                                  id={`diploma-semester-${index}`}
                                  placeholder={`Semester ${sem.semester}`}
                                  value={sem.semester}
                                  onChange={(e) =>
                                    handleSemesterChange("diploma", index, "semester", e.target.value)
                                  }
                                  className="h-8 text-sm"
                                />
                              </div>

                              <div>
                                <Label htmlFor={`diploma-gpa-${index}`} className="text-xs">
                                  GPA
                                </Label>
                                <Input
                                  type="number"
                                  id={`diploma-gpa-${index}`}
                                  placeholder="Enter GPA"
                                  value={sem.gpa}
                                  onChange={(e) =>
                                    handleSemesterChange("diploma", index, "gpa", e.target.value)
                                  }
                                  className="h-8 text-sm"
                                />
                              </div>

                              <div>
                                <Label htmlFor={`diploma-marksheet-${index}`} className="text-xs">
                                  Marksheet
                                </Label>
                                <Input
                                  type="file"
                                  id={`diploma-marksheet-${index}`}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      handleSemesterChange("diploma", index, "marksheet", file);
                                    }
                                  }}
                                  className="h-8 text-sm"
                                />
                              </div>

                              <div>
                                <Label htmlFor={`diploma-status-${index}`} className="text-xs">
                                  Status
                                </Label>
                                <Select
                                  
                                  onValueChange={(value) =>
                                    handleSemesterChange("diploma", index, "status", value)
                                  }
                                  value={getStatusInfo(sem).statusValue}
                                  disabled={getStatusInfo(sem).isStatusDisabled}
                                >
                                  <SelectTrigger id={`diploma-status-${index}`} className="h-8 text-sm">
                                    <SelectValue placeholder="Select Status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {!getStatusInfo(sem).isStatusDisabled && (
                                      <>
                                        <SelectItem value="current semester">Current Semester</SelectItem>
                                        <SelectItem value="waiting for result">Waiting for Result</SelectItem>
                                      </>
                                    )}
                                    {sem.gpa && (
                                      <SelectItem value="Result Received">Result Received</SelectItem>
                                    )}
                                    {sem.gpa && sem.marksheet && (
                                      <SelectItem value="Marksheet/Result Received">Marksheet/Result Received</SelectItem>
                                    )}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            <div className="mt-2">
                              <div className="flex items-center">
                                <Input
                                  type="checkbox"
                                  id={`diploma-hasArrearsCheckbox-${index}`}
                                  checked={sem.hasArrears === "yes"}
                                  onChange={(e) => handleDiplomaDetailsChange(index, e.target.checked)}
                                  className="w-3 h-3 mr-1"
                                />
                                <Label
                                  htmlFor={`diploma-hasArrearsCheckbox-${index}`}
                                  className="text-xs whitespace-nowrap"
                                >
                                  Do You Have Arrear
                                </Label>
                                <HelpTooltip content="Lorem ipsum dolor sit amet consectetur adipisicing elit." />
                              </div>

                              {sem.hasArrears === "yes" && (
                                <div className="grid grid-cols-3 gap-2 mt-2">

                                  <div>
                                    <Label htmlFor={`diploma-currentArrears-${index}`} className="text-xs">
                                      Current Arrears:
                                    </Label>
                                    <Input
                                      type="number"
                                      id={`diploma-currentArrears-${index}`}
                                      placeholder="Current"
                                      value={sem.currentArrears}
                                      onChange={(e) => handleSemesterChange("diploma", index, "currentArrears", e.target.value)}
                                      className="h-6 text-sm"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`diploma-clearedArrears-${index}`} className="text-xs">
                                      Cleared Arrears:
                                    </Label>
                                    <Input
                                      type="number"
                                      id={`diploma-clearedArrears-${index}`}
                                      placeholder="Cleared"
                                      value={sem.clearedArrears}
                                      onChange={(e) => handleSemesterChange("diploma", index, "clearedArrears", e.target.value)}
                                      className="h-6 text-sm"
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor={`diploma-currentArrears-${index}`} className="text-xs">
                                      Total Arrears:
                                    </Label>
                                    <Input
                                      type="number"
                                      id={`diploma-currentArrears-${index}`}
                                      placeholder="Total"
                                      value={sem.totalArrears}
                                      onChange={(e) => handleSemesterChange("diploma", index, "totalArrears", e.target.value)}
                                      className="h-6 text-sm"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>



                            {sem.marksheet && (
                              <div className="mt-2 flex flex-col sm:flex-row items-center text-sm">
                                <span className="mb-2 sm:mb-0 sm:mr-2">
                                  Selected file: {sem.marksheet.name}
                                </span>
                                {sem.marksheet.type.startsWith("image/") ? (
                                  <a
                                    href={URL.createObjectURL(sem.marksheet)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-500 underline mb-2 sm:mb-0 sm:mr-2"
                                  >
                                    <div className="flex items-center space-x-1 ml-2">
                                      <Eye style={{ width: "20px", height: "20px" }} />
                                      <span>View Image</span>
                                    </div>
                                  </a>
                                ) : (
                                  <a
                                    href={URL.createObjectURL(sem.marksheet)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-blue-500 underline mb-2 sm:mb-0 sm:mr-2"
                                  >
                                    <div className="flex items-center space-x-1 ml-2">
                                      <Eye style={{ width: "20px", height: "20px" }} />
                                      <span>View File</span>
                                    </div>
                                  </a>
                                )}
                                <button
                                  onClick={() => removeFile("diploma", index)}
                                  className="text-red-500 underline"
                                >
                                  <div className="flex items-center space-x-1 ml-4">
                                    <Trash2 style={{ width: "18px", height: "18px" }} />
                                    <span>Remove File</span>
                                  </div>
                                </button>
                              </div>
                            )}
                          </CardContent>
                          <div className="mt-2">
                            <Button
                              onClick={() => removeSemester("diploma", index)}
                              variant="ghost"
                              className="flex items-center justify-center"
                            >
                              <CircleMinus className="text-red-500" />
                              <span className="ml-2">Remove Semester</span>
                            </Button>
                          </div>
                        </Card>
                      ))}
                      <Button
                        onClick={() => addSemester("diploma")}
                        disabled={
                          !diplomaDetails.department ||
                          diplomaDetails.diplomaMarksheets.length >=
                          (degrees.find(
                            (deg) =>
                              deg.degree === diplomaDetails.degree &&
                              deg.department === diplomaDetails.department
                          )?.semester ?? 0)
                        }
                        className="mt-2"
                      >
                        Add Semester
                      </Button>
                      <div className="mt-4">
                        Overall CGPA:{" "}
                        {calculateCgpa(diplomaDetails.diplomaMarksheets)}
                      </div>
                      <div className="flex items-center mt-2 mb-4">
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
                        <div className="ml-2">
                          <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                        </div>
                      </div>

                      {diplomaDetails.hasHistoryOfArrears === "yes" && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 border rounded-lg mt-4 bg-gray-50">

                          {/* Current Arrears */}
                          <div className="flex flex-col">
                            <Label htmlFor="currentArrears" className="text-gray-600">
                              Current Arrears:
                            </Label>
                            <Input
                              type="number"
                              placeholder="Enter current arrears"
                              value={diplomaDetails.currentArrears}
                              onChange={(e) =>
                                handleDiplomaInputChange("currentArrears", e.target.value)
                              }
                              className="mt-1"
                            />
                          </div>
                          {/* Cleared Arrears */}
                          <div className="flex flex-col">
                            <Label htmlFor="clearedArrears" className="text-gray-600">
                              Cleared Arrears:
                            </Label>
                            <Input
                              type="number"
                              placeholder="Enter cleared arrears"
                              value={diplomaDetails.clearedArrears}
                              onChange={(e) =>
                                handleDiplomaInputChange("clearedArrears", e.target.value)
                              }
                              className="mt-1"
                            />
                          </div>
                          {/* Total Arrears */}
                          <div className="flex flex-col">
                            <Label htmlFor="totalArrears" className="text-gray-600">
                              Total Arrears:
                            </Label>
                            <Input
                              type="number"
                              placeholder="Enter total arrears"
                              value={diplomaDetails.totalArrears}
                              onChange={(e) =>
                                handleDiplomaInputChange("totalArrears", e.target.value)
                              }
                              className="mt-1"
                            />
                          </div>
                        </div>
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

                      <div className="mb-4">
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
                      </div>
                      <div className="mb-4">
                        <div className="flex items-center mb-1">
                          <Label htmlFor="yearOfPassing" className="text-right">
                            Year Of Passing:
                          </Label>
                          <div className="ml-2">
                            <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                          </div>
                        </div>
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
                      <div className="mb-4">
                        <div className="flex items-center mb-1">
                          <Label htmlFor="name" className="text-right">
                            12th Percentage:
                          </Label>
                          <div className="ml-2">
                            <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                          </div>
                        </div>
                        <Input
                          type="text"
                          placeholder="Percentange"
                          value={hslc.percentage}
                          onChange={(e) => {
                            setHslc((prev) => ({
                              ...prev,
                              percentage: e.target.value,
                            }));
                            validateHslcPercentage(e.target.value); // Validate on change
                          }}
                          className="mb-2"
                        />{" "}
                        {errors.hslcPercentage && (
                          <span className="text-red-500">
                            {errors.hslcPercentage}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center mb-1">
                        <Label
                          htmlFor="name"
                          className="text-left sm:text-right"
                        >
                          Upload 12th Marksheet:
                        </Label>
                        <div className="mt-1 sm:mt-0 sm:ml-2">
                          <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                        </div>
                      </div>
                      <Input
                        type="file"
                        placeholder="12th marksheet"
                        name="twelfthmarksheet"
                        onChange={handleImageChange}
                        className="mb-2"
                        ref={twelfthFileInputRef}
                      />
                      {hslc.twelfthmarksheet && (
                        <div className="mt-2 flex flex-col sm:flex-row items-center">
                          <span className="mb-2 sm:mb-0 sm:mr-2">
                            Selected file: {hslc.twelfthmarksheet.name}
                          </span>
                          <a
                            href={URL.createObjectURL(hslc.twelfthmarksheet)}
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
                            onClick={() => removeFileHslcSslc("twelfth")}
                            className="text-red-500 underline"
                          >
                            <div className="flex items-center space-x-1 ml-4">
                              <Trash2
                                style={{ width: "18px", height: "18px" }}
                              />
                              <span>Remove File</span>
                            </div>
                          </button>
                        </div>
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

                      <div className="mb-4">
                        <Label htmlFor="schoolname" className="text-right">
                          School Name: <span style={{ color: "red" }}>**</span>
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
                      </div>
                      <div className="mb-4">
                        <div className="flex items-center mb-1">
                          <Label htmlFor="name" className="text-right">
                            Year Of Passing:{" "}
                            <span style={{ color: "red" }}>**</span>
                          </Label>
                          <div className="ml-2">
                            <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                          </div>
                        </div>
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
                      <div className="mb-4">
                        <div className="flex items-center mb-1">
                          <Label htmlFor="name" className="text-right">
                            10th Percentage:{" "}
                            <span style={{ color: "red" }}>**</span>
                          </Label>
                          <div className="ml-2">
                            <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                          </div>
                        </div>
                        <Input
                          type="text"
                          placeholder="Percentange"
                          value={sslc.percentage}
                          onChange={(e) => {
                            setSslc((prev) => ({
                              ...prev,
                              percentage: e.target.value,
                            }));
                            validateSslcPercentage(e.target.value); // Validate on change
                          }}
                          className="mb-2"
                        />{" "}
                        {errors.sslcPercentage && (
                          <span className="text-red-500">
                            {errors.sslcPercentage}
                          </span>
                        )}
                      </div>
                      <div className="mb-4">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center mb-1">
                          <Label
                            htmlFor="name"
                            className="text-left sm:text-right"
                          >
                            Upload 10th Marksheet:{" "}
                            <span style={{ color: "red" }}>**</span>
                          </Label>
                          <div className="mt-1 sm:mt-0 sm:ml-2">
                            <HelpTooltip content="orem ipsum dolor sit amet consectetur adipisicing elit. Possimus facilis perferendis libero velit quas, ducimus officia ratione, soluta atque esse eaque tempora ipsum quisquam doloremque enim voluptatum corporis? Incidunt, soluta." />
                          </div>
                        </div>
                        <Input
                          type="file"
                          placeholder="10th marksheet"
                          name="tenthmarksheet"
                          onChange={handleImageChange}
                          className="mb-2"
                          ref={tenthFileInputRef}
                        />
                        {sslc.tenthmarksheet && (
                          <div className="mt-2 flex flex-col sm:flex-row items-center">
                            <span className="mb-2 sm:mb-0 sm:mr-2">
                              Selected file: {sslc.tenthmarksheet.name}
                            </span>
                            <a
                              href={URL.createObjectURL(sslc.tenthmarksheet)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-500 underline mb-2 sm:mb-0 sm:mr-2"
                            >
                              <div className="flex items-center space-x-1 ml-2">
                                <Eye
                                  style={{ width: "20px", height: "20px" }}
                                />
                                <span>View File</span>
                              </div>
                            </a>
                            <button
                              onClick={() => removeFileHslcSslc("tenth")}
                              className="text-red-500 underline"
                            >
                              <div className="flex items-center space-x-1 ml-4">
                                <Trash2
                                  style={{ width: "18px", height: "18px" }}
                                />
                                <span>Remove File</span>
                              </div>
                            </button>
                          </div>
                        )}
                      </div>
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
                          <h2 className="text-base mb-1">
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
                        {internships.map((internship, index) => (
                          <div key={index} className="border p-4 mb-4">
                            <div className="flex flex-col space-y-1.5 mb-3">
                              <div className="flex items-center mb-1">
                                <Label htmlFor={`jobTitle-${index}`}>
                                  Job Title:
                                </Label>
                                <div className="ml-2">
                                  <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                </div>
                              </div>
                              <Input
                                id={`jobTitle-${index}`}
                                placeholder="Job Title"
                                value={internship.jobTitle}
                                onChange={(e) => {
                                  handleInternshipChange(
                                    index,
                                    "jobTitle",
                                    e.target.value
                                  );
                                  validateJobTitle(e.target.value);
                                }}
                                required
                              />
                              {errors.jobTitle && (
                                <span className="text-red-500">
                                  {errors.jobTitle}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-3">
                              <Label htmlFor={`companyName-${index}`}>
                                Company Name:
                              </Label>
                              <Input
                                id={`companyName-${index}`}
                                placeholder="Company Name"
                                value={internship.companyName}
                                onChange={(e) => {
                                  handleInternshipChange(
                                    index,
                                    "companyName",
                                    e.target.value
                                  );
                                  validateCompanyName(e.target.value);
                                }}
                                required
                              />
                              {errors.companyName && (
                                <span className="text-red-500">
                                  {errors.companyName}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-3">
                              <Label htmlFor={`location-${index}`}>
                                Location:
                              </Label>
                              <Input
                                id={`location-${index}`}
                                placeholder="Location"
                                value={internship.location}
                                onChange={(e) => {
                                  handleInternshipChange(
                                    index,
                                    "location",
                                    e.target.value
                                  );
                                  validateLocation(e.target.value);
                                }}
                                required
                              />
                              {errors.location && (
                                <span className="text-red-500">
                                  {errors.location}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-3">
                              <div className="flex items-center mb-1">
                                <Label htmlFor={`startDate-${index}`}>
                                  Start Date:
                                </Label>
                                <div className="ml-2">
                                  <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                </div>
                              </div>
                              <Input
                                id={`startDate-${index}`}
                                type="date"
                                value={internship.startDate}
                                onChange={(e) => {
                                  handleInternshipChange(
                                    index,
                                    "startDate",
                                    e.target.value
                                  );
                                  validateStartDate(e.target.value); // Validating the start date if needed
                                  validateEndDate(
                                    e.target.value,
                                    internship.endDate
                                  ); // Re-validate end date when start date changes
                                }}
                                required
                              />
                              {errors.startDate && (
                                <span className="text-red-500">
                                  {errors.startDate}
                                </span>
                              )}
                            </div>

                            <div className="flex flex-col space-y-1.5 mb-3">
                              <div className="flex items-center mb-1">
                                <Label htmlFor={`endDate-${index}`}>
                                  End Date:
                                </Label>
                                <div className="ml-2">
                                  <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                </div>
                              </div>
                              <Input
                                id={`endDate-${index}`}
                                type="date"
                                value={internship.endDate}
                                onChange={(e) => {
                                  handleInternshipChange(
                                    index,
                                    "endDate",
                                    e.target.value
                                  );
                                  validateEndDate(
                                    internship.startDate,
                                    e.target.value
                                  ); // Pass both start and end dates for validation
                                }}
                                required
                              />
                              {errors.endDate && (
                                <span className="text-red-500">
                                  {errors.endDate}
                                </span>
                              )}
                            </div>

                            <div className="flex flex-col space-y-1.5 mb-3">
                              <div className="flex items-center mb-1">
                                <Label htmlFor={`responsibilities-${index}`}>
                                  Responsibilities and Achievements:
                                </Label>
                                <div className="ml-2">
                                  <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                </div>
                              </div>
                              <Textarea
                                id={`responsibilitiesAchievements-${index}`}
                                placeholder="Responsibilities and Achievements"
                                value={internship.responsibilitiesAchievements}
                                onChange={(e) => {
                                  handleInternshipChange(
                                    index,
                                    "responsibilitiesAchievements",
                                    e.target.value
                                  );
                                  validateResponsibilitiesAchievements(
                                    e.target.value
                                  );
                                }}
                              />
                              {errors.responsibilitiesAchievements && (
                                <span className="text-red-500">
                                  {errors.responsibilitiesAchievements}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col space-y-1.5 mb-2">
                              <div className="flex items-center mb-1">
                                <Label htmlFor={`projectsWorkedOn-${index}`}>
                                  Projects Worked On:
                                </Label>
                                <div className="ml-2">
                                  <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                </div>
                              </div>
                              <Textarea
                                id={`projectsWorkedOn-${index}`}
                                placeholder="Projects Worked On"
                                value={internship.projectsWorkedOn}
                                onChange={(e) => {
                                  handleInternshipChange(
                                    index,
                                    "projectsWorkedOn",
                                    e.target.value
                                  );
                                  validateProjectsWorkedOn(e.target.value);
                                }}
                              />
                              {errors.projectsWorkedOn && (
                                <span className="text-red-500">
                                  {errors.projectsWorkedOn}
                                </span>
                              )}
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
                            <div className="flex flex-col space-y-1.5 mb-3">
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
                            <div className="flex flex-col space-y-1.5 mb-3">
                              <div className="flex items-center mb-1">
                                <Label>Description:</Label>
                                <div className="ml-2">
                                  <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                </div>
                              </div>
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
                                      "academic",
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
                            <div className="flex flex-col space-y-1.5 mb-4">
                              <div className="flex items-center mb-1">
                                <Label>Duration:</Label>
                                <div className="ml-2">
                                  <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                </div>
                              </div>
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
                            <div className="flex flex-col space-y-1.5 mb-3">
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
                            <div className="flex flex-col space-y-1.5 mb-3">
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
                            <div className="flex flex-col space-y-1.5 mb-3">
                              <div className="flex items-center mb-1">
                                <Label>Description:</Label>
                                <div className="ml-2">
                                  <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                </div>
                              </div>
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

                            <div className="flex flex-col space-y-1.5 mb-4">
                              <div className="flex items-center mb-1">
                                <Label>Technologies:</Label>
                                <div className="ml-2">
                                  <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                </div>
                              </div>
                              <div className="mb-2">
                                {renderTechnologiesInput("personal", index)}
                              </div>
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


                            <div className="flex flex-col space-y-1.5 mb-4">
                              <div className="flex items-center mb-1">
                                <Label>Duration:</Label>
                                <div className="ml-2">
                                  <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                </div>
                              </div>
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
                    {/* <Button type="submit">Submit</Button> */}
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
                  {/* <h2 className="text-2xl font-bold mb-2">
                    Placement Registration Form - Step 4
                  </h2> */}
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
                        <div key={index} className="border p-2 mb-4">
                          <div className="flex flex-col space-y-1.5 mb-3">
                            <div className="flex items-center mb-1">
                              <Label htmlFor={`certificationName-${index}`}>
                                Certification Name:
                              </Label>
                              <div className="ml-2">
                                <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                              </div>
                            </div>
                            <Input
                              id={`certificationName-${index}`}
                              placeholder="Certification Name"
                              value={certifications[index].certificationName}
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
                          <div className="flex flex-col space-y-1.5 mb-3">
                            <div className="flex items-center mb-1">
                              <Label htmlFor={`issuingOrganization-${index}`}>
                                Issuing Organization:
                              </Label>
                              <div className="ml-2">
                                <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                              </div>
                            </div>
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
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
                            <div className="flex flex-col space-y-1.5">
                              <div className="flex items-center mb-1">
                                <Label htmlFor={`startDate-${index}`}>
                                  Start Date:
                                </Label>
                                <div className="ml-2">
                                  <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                </div>
                              </div>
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
                                  validateCertificationsEndDate(
                                    e.target.value,
                                    certification.endDate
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
                              <div className="flex items-center mb-1">
                                <Label htmlFor={`endDate-${index}`}>
                                  End Date:
                                </Label>
                                <div className="ml-2">
                                  <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                                </div>
                              </div>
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
                                  validateCertificationsEndDate(
                                    certification.startDate,
                                    e.target.value
                                  );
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
                        <div key={index} className="border p-2 mb-4">
                          <div className="flex flex-col space-y-1.5 mb-3">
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
                          <div className="flex flex-col space-y-1.5 mb-3">
                            <div className="flex items-center mb-1">
                              <Label htmlFor={`platform-${index}`}>
                                Platform:
                              </Label>
                              <div className="ml-2">
                                <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                              </div>
                            </div>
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
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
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
                                  validateOnlineEndDate(
                                    e.target.value,
                                    course.endDate
                                  );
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
                                  validateOnlineEndDate(
                                    course.startDate,
                                    e.target.value
                                  );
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
                      {achivements.map((achivement, index) => (
                        <div key={index} className="border p-4 mb-4">
                          <div className="flex flex-col space-y-1.5 mb-3">
                            <div className="flex items-center mb-1">
                              <Label htmlFor={`name-${index}`}>
                                Achivement Name:
                              </Label>
                              <div className="ml-2">
                                <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                              </div>
                            </div>
                            <Input
                              id={`name-${index}`}
                              placeholder="AchiveMent Name "
                              value={achivement.name}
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
                          <div className="flex flex-col space-y-1.5 mb-3">
                            <div className="flex items-center mb-1">
                              <Label htmlFor={`type-${index}`}>
                                Achivement Type:
                              </Label>
                              <div className="ml-2">
                                <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                              </div>
                            </div>
                            <Input
                              id={`type-${index}`}
                              placeholder="Achivement Type"
                              value={achivement.type}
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
                            <div className="flex items-center mb-1">
                              <Label htmlFor={`heldOn-${index}`}>
                                Held On Date:
                              </Label>
                              <div className="ml-2">
                                <HelpTooltip content="This is a sample tooltip for the temporary purpose. This is a different tooltip content for another part of your project." />
                              </div>
                            </div>
                            <Input
                              id={`heldOn-${index}`}
                              type="date"
                              value={achivement.heldOn}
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
                            {achivement.achievementsCertifiction && (
                              <div className="mt-2 flex flex-col sm:flex-row items-center">
                                <span className="mb-2 sm:mb-0 sm:mr-2">
                                  Selected file: {achivement?.achievementsCertifiction?.name}
                                </span>
                                <a
                                  href={URL.createObjectURL(achivement?.achievementsCertifiction)}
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
                        <div className="flex flex-col space-y-1.5 mb-3">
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
                        <div className="flex flex-col space-y-1.5 mb-3">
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
    </div >
  );
};

export default PlacementEnrollmentAddForm;
