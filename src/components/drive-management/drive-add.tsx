

"use client"
import React, { useEffect, useState } from "react";
import { useCookies } from "react-cookie";
import { useRouter } from "next/navigation";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { Loader2 } from "lucide-react";
import { createDrive } from "@/redux/slice/drive/drive";
import { useDispatch, useSelector } from "react-redux";
import { fetchEducationInfo } from "@/redux/slice/educationInfo/educationInfo";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { fetchUsers } from "@/redux/slice/addUser/adduser";

interface AddPlacementDriveFormProps { }

const AddPlacementDriveForm: React.FC<AddPlacementDriveFormProps> = () => {
  const router = useRouter();
  const [cookies] = useCookies(["token"]);
  const dispatch = useDispatch();
  const { users } = useSelector((state) => state.userAccess);
  const { educationInfo } = useSelector((state) => state.educationInfo);

  const [formData, setFormData] = useState({
    driveTitle: "",
    companyName: "",
    heldOn: "",
    startTime: "",
    endTime: "",
    location: "",
    eligibilityDepartment: [],
    eligibilityCgpa: "",
    salaryPackage: "",
    eligibilityYear: [],
    applicationDeadline: "",
    contactPerson: "",
    contactEmail: "",
    contactPhoneNumber: "",
    jobDescription: "",
    hasHistoryOfArrears: "no",
    totalArrears: 0,
    clearedArrears: 0,
    currentArrears: 0,
    hslcPercentageCriteria: "",
    sslcPercentageCriteria: "",
    hasRounds: false,
    rounds: [],
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(fetchEducationInfo());
    dispatch(fetchUsers());
  }, [dispatch]);

  const getUniqueDepartments = (educationInfo) => {
    const departmentSet = new Set();
    educationInfo.forEach((info) => departmentSet.add(info.department));
    return Array.from(departmentSet);
  };

  const getYearsForDepartment = (users) => {
    const yearSet = new Set(users.map(user => user.year));
    return Array.from(yearSet).sort((a, b) => a - b);
  };

  const validateForm = () => {
    let newErrors = {};

    // Regex patterns
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\d{10}$/;
    const cgpaRegex = /^(10(\.0{1,2})?|[0-9](\.\d{1,2})?)$/;

    if (!formData.driveTitle.trim()) newErrors.driveTitle = "Drive Title is required";
    if (!formData.companyName.trim()) newErrors.companyName = "Company Name is required";
    if (!formData.heldOn) newErrors.heldOn = "Date is required";
    if (!formData.startTime) newErrors.startTime = "Start Time is required";
    if (!formData.endTime) newErrors.endTime = "End Time is required";
    if (!formData.location.trim()) newErrors.location = "Location is required";
    if (formData.eligibilityDepartment.length === 0) newErrors.eligibilityDepartment = "At least one department is required";
    if (!formData.eligibilityCgpa) {
      newErrors.eligibilityCgpa = "Eligibility CGPA is required";
    } else if (!cgpaRegex.test(formData.eligibilityCgpa)) {
      newErrors.eligibilityCgpa = "Invalid CGPA format. Please enter a value between 0 and 10 with up to two decimal places.";
    } else {
      const cgpa = parseFloat(formData.eligibilityCgpa);
      if (cgpa < 0 || cgpa > 10) {
        newErrors.eligibilityCgpa = "CGPA must be between 0 and 10";
      }
    } if (!formData.salaryPackage.trim()) newErrors.salaryPackage = "Salary Package is required";
    if (formData.eligibilityYear.length === 0) newErrors.eligibilityYear = "At least one year is required";
    if (!formData.applicationDeadline) newErrors.applicationDeadline = "Application Deadline is required";
    if (!formData.contactPerson.trim()) newErrors.contactPerson = "Contact Person is required";
    if (!emailRegex.test(formData.contactEmail)) newErrors.contactEmail = "Invalid email format";
    if (!phoneRegex.test(formData.contactPhoneNumber)) newErrors.contactPhoneNumber = "Invalid phone number";
    if (!formData.jobDescription.trim()) newErrors.jobDescription = "Job Description is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const resultAction = await dispatch(
        createDrive({ token: cookies.token, formData })
      ).unwrap();

      if (createDrive.fulfilled.match(resultAction)) {
        console.log("Drive creation successful");
        router.push("/");
      } else {
        console.error("Drive creation failed:", resultAction);
      }
    } catch (error) {
      console.error("Error creating drive:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="relative flex flex-col overflow-y-auto" style={{ minHeight: "86vh", overflow: "hidden" }}>
      <div
        className="absolute inset-0 bg-cover bg-center z-0"
        style={{
          backgroundImage: "url('/control-background-1.jpeg')",
          filter: "blur(8px)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      ></div>
      <div className="flex-1 flex flex-col justify-center p-6 z-10">
        <h2 className="scroll-m-20 text-3xl font-semibold tracking-tight text-center mb-8">
          Drive Add Form
        </h2>
        <Card className="shadow-xl mx-auto bg-white rounded-lg w-full md:w-4/5 p-6" style={{ boxShadow: "0px 4px 8px grey" }}>
          <div className="text-sm text-justify mb-2">
            <h2 className="font-bold text-xl">Instructions :</h2>
            <i>
              <ul className="list-disc ml-4 mb-4 mt-2">
                <li>
                  Sed ut perspiciatis unde omnis iste natus error sit voluptatem
                  accusantium doloremque laudantium, totam rem aperiam, eaque
                  ipsa quae ab illo inventore veritatis et quasi architecto
                  beatae vitae dicta sunt explicabo.
                </li>
                <li>
                  Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut
                  odit aut fugit, sed quia consequuntur magni dolores eos qui
                  ratione.
                </li>
                <li>
                  Ut enim ad minima veniam, quis nostrum exercitationem ullam
                  corporis suscipit laboriosam, nisi ut aliquid ex ea commodi
                  consequatur.
                </li>
              </ul>
            </i>
          </div>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
              <Label>
                Drive Title:
                <Input
                  type="text"
                  name="driveTitle"
                  value={formData.driveTitle}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.driveTitle && <div className="error text-red-500 mt-1">{errors.driveTitle}</div>}
              </Label>
              <Label>
                Company Name:
                <Input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.companyName && <div className="error text-red-500 mt-1">{errors.companyName}</div>}
              </Label>
              <Label>
                Held On:
                <Input
                  type="date"
                  name="heldOn"
                  value={formData.heldOn}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.heldOn && <div className="error text-red-500 mt-1">{errors.heldOn}</div>}
              </Label>
              <Label>
                Start Time:
                <Input
                  type="time"
                  name="startTime"
                  value={formData.startTime}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.startTime && <div className="error text-red-500 mt-1">{errors.startTime}</div>}
              </Label>
              <Label>
                End Time:
                <Input
                  type="time"
                  name="endTime"
                  value={formData.endTime}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.endTime && <div className="error text-red-500 mt-1">{errors.endTime}</div>}
              </Label>
              <Label>
                Location:
                <Input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.location && <div className="error text-red-500 mt-1">{errors.location}</div>}
              </Label>
              <Label>
                Eligibility Department:
                <div className="relative flex items-center flex-wrap border p-1 mt-1 rounded overflow-x-auto">
                  {formData.eligibilityDepartment.map((department, index) => (
                    <div key={index} className="mr-2 mb-2 flex items-center">
                      <Badge>{department}</Badge>
                      <button
                        type="button"
                        className="ml-1 text-red-500"
                        onClick={() => {
                          const updatedDepartments = [...formData.eligibilityDepartment];
                          updatedDepartments.splice(index, 1);
                          setFormData(prev => ({ ...prev, eligibilityDepartment: updatedDepartments }));
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <select
                    name="departmentSelect"
                    onChange={(e) => {
                      if (e.target.value && !formData.eligibilityDepartment.includes(e.target.value)) {
                        setFormData(prev => ({
                          ...prev,
                          eligibilityDepartment: [...prev.eligibilityDepartment, e.target.value]
                        }));
                      }
                    }}
                    className="flex-grow p-1 outline-none mt-1"
                  >
                    <option value="">Select a department</option>
                    {getUniqueDepartments(educationInfo).map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.eligibilityDepartment && <div className="error text-red-500 mt-1">{errors.eligibilityDepartment}</div>}
              </Label>
              <Label>
                Eligibility CGPA:
                <Input
                  type="number"
                  name="eligibilityCgpa"
                  value={formData.eligibilityCgpa}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.eligibilityCgpa && <div className="error text-red-500 mt-1">{errors.eligibilityCgpa}</div>}
              </Label>
              <Label>
                Salary Package:
                <Input
                  type="text"
                  name="salaryPackage"
                  value={formData.salaryPackage}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.salaryPackage && <div className="error text-red-500 mt-1">{errors.salaryPackage}</div>}
              </Label>
              <Label>
                Eligibility Year:
                <div className="relative flex items-center flex-wrap border p-1 mt-1 rounded overflow-x-auto">
                  {formData.eligibilityYear.map((year, index) => (
                    <div key={index} className="mr-2 mb-2 flex items-center">
                      <Badge>{year}</Badge>
                      <button
                        type="button"
                        className="ml-1 text-red-500"
                        onClick={() => {
                          const updatedYears = [...formData.eligibilityYear];
                          updatedYears.splice(index, 1);
                          setFormData(prev => ({ ...prev, eligibilityYear: updatedYears }));
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <select
                    name="yearSelect"
                    onChange={(e) => {
                      if (e.target.value && !formData.eligibilityYear.includes(e.target.value)) {
                        setFormData(prev => ({
                          ...prev,
                          eligibilityYear: [...prev.eligibilityYear, e.target.value]
                        }));
                      }
                    }}
                    className="flex-grow p-1 outline-none mt-1"
                  >
                    <option value="">Select a year</option>
                    {getYearsForDepartment(users).map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.eligibilityYear && <div className="error text-red-500 mt-1">{errors.eligibilityYear}</div>}
              </Label>
              <Label>
                Application Deadline:
                <Input
                  type="date"
                  name="applicationDeadline"
                  value={formData.applicationDeadline}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.applicationDeadline && <div className="error text-red-500 mt-1">{errors.applicationDeadline}</div>}
              </Label>
              <Label>
                Contact Person:
                <Input
                  type="text"
                  name="contactPerson"
                  value={formData.contactPerson}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.contactPerson && <div className="error text-red-500 mt-1">{errors.contactPerson}</div>}
              </Label>
              <Label>
                Contact Email:
                <Input
                  type="email"
                  name="contactEmail"
                  value={formData.contactEmail}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.contactEmail && <div className="error text-red-500 mt-1">{errors.contactEmail}</div>}
              </Label>
              <Label>
                Contact Phone Number:
                <Input
                  type="tel"
                  name="contactPhoneNumber"
                  value={formData.contactPhoneNumber}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.contactPhoneNumber && <div className="error text-red-500 mt-1">{errors.contactPhoneNumber}</div>}
              </Label>
              <Label>
                HSLC Percentage Criteria:
                <Input
                  type="text"
                  name="hslcPercentageCriteria"
                  value={formData.hslcPercentageCriteria}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.hslcPercentageCriteria && <div className="error text-red-500 mt-1">{errors.hslcPercentageCriteria}</div>}
              </Label>
              <Label>
                SSLC Percentage Criteria:
                <Input
                  type="text"
                  name="sslcPercentageCriteria"
                  value={formData.sslcPercentageCriteria}
                  onChange={handleInputChange}
                  className="mt-1"
                />
                {errors.sslcPercentageCriteria && <div className="error text-red-500 mt-1">{errors.sslcPercentageCriteria}</div>}
              </Label>
              <Label className="flex">
                History Of Arrears:
                <div>
                  <Input
                    type="checkbox"
                    name="hasHistoryOfArrears"
                    checked={formData.hasHistoryOfArrears === "yes"}
                    onChange={(e) => {
                      const isChecked = e.target.checked;
                      setFormData(prev => ({
                        ...prev,
                        hasHistoryOfArrears: isChecked ? "yes" : "no",
                        totalArrears: isChecked ? prev.totalArrears : 0,
                        clearedArrears: isChecked ? prev.clearedArrears : 0,
                        currentArrears: isChecked ? prev.currentArrears : 0,
                      }));
                    }}
                    className="ml-2 w-50 h-50 "
                  />
                </div>
              </Label>


              {formData.hasHistoryOfArrears === "yes" && (
                <>
                  <Label>
                    Total Arrears:
                    <Input
                      type="number"
                      name="totalArrears"
                      value={formData.totalArrears}
                      onChange={handleInputChange}
                      className="mt-1"
                    />
                    {errors.totalArrears && <div className="error text-red-500 mt-1">{errors.totalArrears}</div>}
                  </Label>
                  <Label>
                    Cleared Arrears:
                    <Input
                      type="number"
                      name="clearedArrears"
                      value={formData.clearedArrears}
                      onChange={handleInputChange}
                      className="mt-1"
                    />
                    {errors.clearedArrears && <div className="error text-red-500 mt-1">{errors.clearedArrears}</div>}
                  </Label>
                  <Label>
                    Current Arrears:
                    <Input
                      type="number"
                      name="currentArrears"
                      value={formData.currentArrears}
                      onChange={handleInputChange}
                      className="mt-1"
                    />
                    {errors.currentArrears && <div className="error text-red-500 mt-1">{errors.currentArrears}</div>}
                  </Label>
                </>
              )}



              <Label className="flex">
                Has Rounds:
                <div >
                  <Input
                    type="checkbox"
                    name="hasRounds"
                    checked={formData.hasRounds}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        hasRounds: e.target.checked,
                        rounds: e.target.checked ? prev.rounds : []
                      }));
                    }}
                    className="ml-2 w-50 h-50"
                  />
                </div>
              </Label>

              {formData.hasRounds && (
                <div className="mt-4">
                  <Label>
                    Rounds:
                    <div className="relative flex flex-col items-start border p-2 rounded mt-2">
                      {formData.rounds.map((round, index) => (
                        <div key={index} className="mb-2 flex items-center">
                          <Badge>{round.roundName}</Badge>
                          <button
                            type="button"
                            className="ml-1 text-red-500"
                            onClick={() => {
                              const updatedRounds = [...formData.rounds];
                              updatedRounds.splice(index, 1);
                              setFormData(prev => ({ ...prev, rounds: updatedRounds }));
                            }}
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      <div className="flex flex-col mt-2">
                        <Input
                          type="text"
                          placeholder="Round Name"
                          className="mb-1"
                          id="roundName"
                        />
                        <Input
                          type="text"
                          placeholder="Round Description"
                          className="mb-1"
                          id="roundDescription"
                        />
                        <Input
                          type="date"
                          placeholder="Round Date"
                          className="mb-1"
                          id="roundDate"
                        />
                        <Button
                          type="button"
                          onClick={() => {
                            const name = (document.getElementById("roundName") as HTMLInputElement).value;
                            const description = (document.getElementById("roundDescription") as HTMLInputElement).value;
                            const date = (document.getElementById("roundDate") as HTMLInputElement).value;
                            if (name && description && date) {
                              setFormData(prev => ({
                                ...prev,
                                rounds: [...prev.rounds, { roundName: name, roundDescription: description, roundDate: date }]
                              }));
                              // Clear input fields after adding
                              (document.getElementById("roundName") as HTMLInputElement).value = "";
                              (document.getElementById("roundDescription") as HTMLInputElement).value = "";
                              (document.getElementById("roundDate") as HTMLInputElement).value = "";
                            }
                          }}
                        >
                          Add Round
                        </Button>
                      </div>
                    </div>
                    {errors.rounds && <div className="error text-red-500 mt-1">{errors.rounds}</div>}
                  </Label>
                </div>
              )}
            </div>

            <Label className="w-full">
              Job Description:
              <Textarea
                name="jobDescription"
                value={formData.jobDescription}
                onChange={handleInputChange}
                className="w-full mt-1"
              />
              {errors.jobDescription && <div className="error text-red-500 mt-1">{errors.jobDescription}</div>}
            </Label>

            <div className="flex justify-center mt-2">
              <Button
                type="submit"
                className="px-6 py-2 text-sm md:px-10 md:py-3 md:text-base lg:px-20 lg:py-3 lg:text-lg"
              >
                Submit
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default AddPlacementDriveForm;