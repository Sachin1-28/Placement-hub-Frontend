import React, { useEffect, useState } from "react";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import {
  createDrive,
  fetchDriveById,
  updateDrive,
} from "@/redux/slice/drive/drive";
import { useDispatch, useSelector } from "react-redux";
import { useCookies } from "react-cookie";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { Button } from "../ui/button";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { Loader2 } from "lucide-react";
import { RootState } from "@/redux/store";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";

interface DriveFormData {
  driveTitle: string;
  companyName: string;
  eligibilityCgpa: number | undefined;
  heldOn: Date | null;
  startTime: string;
  endTime: string;
  location: string;
  eligibilityDepartment: string[];
  salaryRangeFrom: number | undefined;
  salaryRangeTo: number | undefined;
  applicationDeadline: Date | null;
  contactPerson: string;
  contactEmail: string;
  contactPhoneNumber: string;
  jobDescription: string;
}

const EditPlacementDriveForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [cookies, removeCookie] = useCookies(["token"]);

  const driveById = useSelector((state: RootState) => state.drives.driveById);

  const [formData, setFormData] = useState<DriveFormData>({
    driveTitle: "",
    companyName: "",
    eligibilityCgpa: undefined,
    heldOn: null,
    startTime: "",
    endTime: "",
    location: "",
    eligibilityDepartment: [],
    salaryRangeFrom: 100000,
    salaryRangeTo: 2000000,
    applicationDeadline: null,
    contactPerson: "",
    contactEmail: "",
    contactPhoneNumber: "",
    jobDescription: "",
  });
  useEffect(() => {
    const fetchData = async () => {
      try {
        await dispatch(fetchDriveById({ id, token: cookies.token }));
      } catch (error) {
        console.error("Error fetching drive data:", error);
      }
    };

    if (id && cookies.token) {
      fetchData();
    }
  }, [id, cookies.token, dispatch]);

  useEffect(() => {
    if (driveById) {
      // Update formData state when driveById changes
      setFormData({
        driveTitle: driveById.driveTitle,
        companyName: driveById.companyName,
        eligibilityCgpa: driveById.eligibilityCgpa,
        heldOn: driveById.heldOn ? new Date(driveById.heldOn) : null,
        startTime: driveById.time.split(" - ")[0],
        endTime: driveById.time.split(" - ")[1],
        location: driveById.location,
        eligibilityDepartment: driveById.eligibilityDepartment,
        salaryRangeFrom: Number(driveById.salaryPackage.split(" - ")[0]),
        salaryRangeTo: Number(driveById.salaryPackage.split(" - ")[1]),
        applicationDeadline: driveById.applicationDeadline
          ? new Date(driveById.applicationDeadline)
          : null,
        contactPerson: driveById.contactPerson,
        contactEmail: driveById.contactEmail,
        contactPhoneNumber: driveById.contactPhoneNumber,
        jobDescription: driveById.jobDescription,
      });
    }
  }, [driveById]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleBadgeRemove = (index: number) => {
    const updatedCriteria = [...formData.eligibilityDepartment];
    updatedCriteria.splice(index, 1);
    setFormData({
      ...formData,
      eligibilityDepartment: updatedCriteria,
    });
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && e.currentTarget.value.trim() !== "") {
      setFormData({
        ...formData,
        eligibilityDepartment: [
          ...formData.eligibilityDepartment,
          e.currentTarget.value.trim(),
        ],
      });
      e.currentTarget.value = "";
      e.preventDefault(); // Prevent form submission on Enter
    }
  };
  useEffect(() => {
    if (!cookies.token || cookies.token === undefined) {
      dispatch(resetSignIn());
      router.push("/");
    } else {
      dispatch(userVerify({ token: cookies.token }));
      console.log("user verify called");
    }
  }, [cookies]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formattedHeldOn = formData.heldOn
        ? formData.heldOn.toISOString().split("T")[0]
        : null;
      const formattedApplicationDeadline = formData.applicationDeadline
        ? formData.applicationDeadline.toISOString().split("T")[0]
        : null;

      const formDataToSubmit: DriveFormData = {
        driveTitle: formData.driveTitle,
        companyName: formData.companyName,
        eligibilityCgpa: formData.eligibilityCgpa,
        heldOn: formattedHeldOn,
        time: `${formData.startTime} - ${formData.endTime}`, // Combine start and end times into 'time'
        location: formData.location,
        eligibilityDepartment: formData.eligibilityDepartment,
        salaryPackage: `${formData.salaryRangeFrom} - ${formData.salaryRangeTo}`, // Combine salary range into 'salary'
        applicationDeadline: formattedApplicationDeadline,
        contactPerson: formData.contactPerson,
        contactEmail: formData.contactEmail,
        contactPhoneNumber: formData.contactPhoneNumber,
        jobDescription: formData.jobDescription,
      };

      await dispatch(
        updateDrive({
          id,
          formData: formDataToSubmit,
          token: cookies.token,
        })
      ).unwrap();

      // router.push('/');
      setMessage("Institution Info Updated Successfully");
    } catch (error) {
      console.error("Error updating Drive info:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Card className="w-[750px]">
        <CardHeader>
          <CardTitle>Drive Edit Form</CardTitle>
          <CardDescription>
            Deploy your new project in one-click.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Label>
              Drive Title:
              <Input
                type="text"
                name="driveTitle"
                value={formData.driveTitle}
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Label>
              Company Name:
              <Input
                type="text"
                name="companyName"
                value={formData.companyName}
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Label>
              Eligibility CGPA:
              <Input
                type="number"
                name="eligibilityCgpa"
                value={formData.eligibilityCgpa || ""}
                onChange={handleChange}
              />
            </Label>
            <br />
            <Label>
              Held On:
              <input
                type="date"
                name="heldOn"
                value={
                  formData.heldOn
                    ? formData.heldOn.toISOString().split("T")[0]
                    : ""
                }
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Label>
              Start Time:
              <Input
                type="time"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Label>
              End Time:
              <Input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Label>
              Location:
              <Input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Label>Eligibility Department:</Label>
            <div className="relative flex items-center flex-wrap border p-2 rounded overflow-x-auto">
              {formData.eligibilityDepartment.map((department, index) => (
                <div key={index} className="mr-2 mb-2 flex items-center">
                  <Badge>{department}</Badge>

                  <button
                    type="button"
                    className="ml-1 text-white-500"
                    onClick={() => handleBadgeRemove(index)}
                  >
                    ×
                  </button>
                </div>
              ))}
              <Input
                type="text"
                placeholder="Enter department and press Enter"
                onKeyDown={handleKeyPress}
                className="flex-grow p-2 outline-none"
                style={{ flex: "1 0 auto", minWidth: "200px" }}
              />
            </div>
            <br />
            <Label>
              Salary Range From:
              <Input
                type="number"
                name="salaryRangeFrom"
                value={formData.salaryRangeFrom || ""}
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Label>
              Salary Range To:
              <Input
                type="number"
                name="salaryRangeTo"
                value={formData.salaryRangeTo || ""}
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Label>
              Application Deadline:
              <input
                type="date"
                name="applicationDeadline"
                value={
                  formData.applicationDeadline
                    ? formData.applicationDeadline.toISOString().split("T")[0]
                    : ""
                }
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Label>
              Contact Person:
              <Input
                type="text"
                name="contactPerson"
                value={formData.contactPerson}
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Label>
              Contact Email:
              <Input
                type="email"
                name="contactEmail"
                value={formData.contactEmail}
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Label>
              Contact Phone Number:
              <Input
                type="tel"
                name="contactPhoneNumber"
                value={formData.contactPhoneNumber}
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Label>
              Job Description:
              <Textarea
                name="jobDescription"
                value={formData.jobDescription}
                onChange={handleChange}
                required
              />
            </Label>
            <br />
            <Button type="submit" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "update"
              )}
            </Button>{" "}
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditPlacementDriveForm;
