"use client";
import React, { useState, useEffect, useRef, Key } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue, } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useDispatch, useSelector } from "react-redux";
import { fetchPlacementData, setPlacementData, } from "@/redux/slice/placementRegistration/placementRegistration";
import { AlignCenter, AlignLeft, AlignRight, ArrowLeft, ChevronDown, Edit2, Plus, Printer, Settings, Trash2, Upload, X, } from "lucide-react";
import { fetchUsers } from "@/redux/slice/addUser/adduser";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { fetchAllInstitutions } from "@/redux/slice/institution/institution";
import { Badge } from "@/components/ui/badge";
import ExportButton from "@/components/common/export";
import PrintButton from "@/components/common/print";
import { toast } from "@/components/ui/use-toast";
import { Input } from "@/components/ui/input";
import { useAppSelector } from "@/redux/hooks";
import { AppDispatch } from "@/redux/store";
import BackButton from "@/components/common/backButton";
import SetPrintButton from "@/components/common/setPrint";
import HelpTooltip from "@/components/common/helpTooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Label } from "@/components/ui/label";
import { useTheme } from "next-themes";
import PreviewButton from "@/components/common/preview";
import SubmitButton from "@/components/common/submitButton";
import { PaginationWithEllipsis } from "@/components/ui/pagination";
import { fetchEducationInfo } from "@/redux/slice/educationInfo/educationInfo";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import ClearAllButton from "@/components/common/clearButton";

interface Student {
  id: Key | null | undefined;
  firstName: string;
  lastName: string;
  degree: string;
  year: number;
  department: string;
  section: string;
  status: string;
  email: string; // assuming email is also part of Student
}
interface PrintViewProps {
  students: Student[];
  institutionName: string;
  selectedDegree: string[];
  selectedDepartment: string[]; // Changed to string[]
  selectedYear: string[]; // Changed to string[]
  selectedSection: string[]; // Changed to string[]
  onClose: () => void;
  selectedFilters: {
    years: string[];
    degrees: string[];
    departments: string[];
    sections: string[];
    statuses: string[];
    selectedSemesters: Record<string, string[]>;
  };
  tableData: string[]; // Changed to string[]
}
// const OuterPrintView: React.FC<PrintViewProps> = ({
//   students,
//   institutionName,
//   selectedDegree,
//   selectedDepartment,
//   selectedYear,
//   selectedSection,
//   onClose,
//   selectedFilters,
//   tableData  // New prop
// }) => {
//   const [filteredStudents, setFilteredStudents] = useState<Student[]>(students);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [studentsPerPage, setStudentsPerPage] = useState<number | "All">(5); // updated type
//   const [nameFilter, setNameFilter] = useState("");
//   const [batchFilter, setBatchFilter] = useState<string[]>([]);
//   const [degreeFilter, setDegreeFilter] = useState<string[]>([]);
//   const [departmentFilter, setDepartmentFilter] = useState<string[]>([]);
//   const [sectionFilter, setSectionFilter] = useState<string[]>([]);
//   const [statusFilter, setStatusFilter] = useState<string[]>([]);
//   const [logo, setLogo] = useState<string | null>(null);
//   const [showContactInputs, setShowContactInputs] = useState(false);
//   const [showSignatureInput, setShowSignatureInput] = useState(false);
//   const [signature, setSignature] = useState("");
//   const [address, setAddress] = useState("");
//   const [phoneNumber, setPhoneNumber] = useState("");
//   const [logoPosition, setLogoPosition] = useState<"left" | "right" | "both">(
//     "left"
//   );
//   const [headingStyle, setHeadingStyle] = useState({
//     color: '#003366',
//     fontSize: '24px',
//     fontFamily: 'Arial, sans-serif',
//     fontWeight: 'bold',
//   });
//   const [batchStyle, setBatchStyle] = useState({
//     color: '',
//     fontSize: '17px',
//     fontFamily: 'Arial, sans-serif',
//     fontWeight: 'normal',
//   });
//   const [degreeStyle, setDegreeStyle] = useState({
//     color: '',
//     fontSize: '17px',
//     fontFamily: 'Arial, sans-serif',
//     fontWeight: 'normal',
//   });
//   const [departmentStyle, setDepartmentStyle] = useState({
//     color: '',
//     fontSize: '17px',
//     fontFamily: 'Arial, sans-serif',
//     fontWeight: 'normal',
//   });
//   const [sectionStyle, setSectionStyle] = useState({
//     color: '',
//     fontSize: '17px',
//     fontFamily: 'Arial, sans-serif',
//     fontWeight: 'normal',
//   });
//   const updateDegreeStyle = (property: string, value: string) => {
//     setDegreeStyle(prev => ({ ...prev, [property]: value }));
//   };
//   const updateDepartmentStyle = (property: string, value: string) => {
//     setDepartmentStyle(prev => ({ ...prev, [property]: value }));
//   };
//   const updateSectionStyle = (property: string, value: string) => {
//     setSectionStyle(prev => ({ ...prev, [property]: value }));
//   };
//   const updateHeadingStyle = (property: string, value: string) => {
//     setHeadingStyle(prev => ({ ...prev, [property]: value }));
//   };
//   const updateBacthStyle = (property: string, value: string) => {
//     setBatchStyle(prev => ({ ...prev, [property]: value }));
//   };

//   useEffect(() => {
//     let result = students;
//     if (nameFilter) {
//       result = result.filter(
//         (student) =>
//           student.firstName.toLowerCase().includes(nameFilter.toLowerCase()) ||
//           student.lastName.toLowerCase().includes(nameFilter.toLowerCase())
//       );
//     }
//     if (batchFilter.length > 0 && !batchFilter.includes("All")) {
//       result = result.filter((student) =>
//         batchFilter.includes(student.year.toString())
//       );
//     }
//     if (degreeFilter.length > 0 && !degreeFilter.includes("All")) {
//       result = result.filter((student) =>
//         degreeFilter.includes(student.degree)
//       );
//     }
//     if (departmentFilter.length > 0 && !departmentFilter.includes("All")) {
//       result = result.filter((student) =>
//         departmentFilter.includes(student.department)
//       );
//     }
//     if (sectionFilter.length > 0 && !sectionFilter.includes("All")) {
//       result = result.filter((student) =>
//         sectionFilter.includes(student.section)
//       );
//     }
//     if (statusFilter.length > 0 && !statusFilter.includes("All")) {
//       result = result.filter((student) =>
//         statusFilter.includes(student.status)
//       );
//     }
//     setFilteredStudents(result);
//     setCurrentPage(1);
//   }, [
//     nameFilter,
//     batchFilter,
//     degreeFilter,
//     departmentFilter,
//     sectionFilter,
//     statusFilter,
//     students,
//   ]);
//   const handleLogoPositionChange = (position: "left" | "right" | "both") => {
//     setLogoPosition(position);
//   };
//   const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
//     const file = event.target.files?.[0];
//     if (file) {
//       const reader = new FileReader();
//       reader.onload = (e) => {
//         setLogo(e.target?.result as string);
//       };
//       reader.readAsDataURL(file);
//     }
//   };
//   const handleLogoDelete = () => {
//     setLogo(null);
//   };
//   const handlePrint = () => {
//     const printWindow = window.open("", "", "height=800,width=1200");
//     let content = "";
//     const styles = `
//         <style>
//           body {
//             margin: 0;
//             padding: 0;
//             box-sizing: border-box;
//           }
//           @page {
//             margin: 0;
//           }
//           .print-content {
//             padding: 20px;
//             font-family: Arial, sans-serif;
//           }
//           .header-container {
//           display: flex;
//           align-items: flex-start;
//           justify-content: space-between;
//           margin-bottom: 20px;
//         }
//         .logo-container {
//           display: flex;
//           align-items: center;
//         }
//         .logo {
//           max-height: 100px;
//           margin-right: 20px;
//         }
//         .heading-container {
//           flex-grow: 1;
//           text-align: center;
//         }
//         .contact-info {
//           font-size: 12px;
//           line-height: 1.4;
//         margin-top:50px;
//           align-self: flex-start;
//         }
//           h1, h2 {
//             text-align: center;
//             color: ${headingStyle.color};
//           }
//           table {
//             width: 100%;
//             border-collapse: collapse;
//           }
//           th, td {
//             border: 1px solid #ddd;
//             padding: 8px;
//             text-align: left;
//           }
//           th {
//             background-color: #f4f4f4;
//             color: #333;
//           }

//             .depart{
//             width:50%;
//             color: ${departmentStyle.color};
//             }
//             .degree{
//             color: ${degreeStyle.color};
//             }
//             .batch{
//             color: ${batchStyle.color};
//             }
//              .section{
//             color: ${sectionStyle.color};
//             }

//          .footer-signature {
//           margin-top: 50px;
//           text-align: right;
//           padding-right: 20px;
//         }
//         .signature-line {
//           display: inline-block;
//           width: 200px;
//           border-bottom: 1px solid #000;
//           margin-bottom: 10px;
//         }
//         </style>
//       `;

//     const filteredDepartments = Array.from(
//       new Set(filteredStudents.map((student) => student.department))
//     );
//     const filteredYears = Array.from(
//       new Set(filteredStudents.map((student) => student.year))
//     );
//     const filteredDegrees = Array.from(
//       new Set(filteredStudents.map((student) => student.degree))
//     );
//     const filteredSections = Array.from(
//       new Set(filteredStudents.map((student) => student.section))
//     );
//     content += `
//   <div class="print-content">
//         <div class="header-container">
//           <div class="logo-container">
//             ${(logoPosition === "left" || logoPosition === "both") && logo
//         ? `<img src="${logo}" alt="Institution Logo" class="logo" />`
//         : ''
//       }
//           </div>
//           <div class="heading-container">
//             <h1>Placement Registration Report</h1>
//             <h2>${institutionName}</h2>
//           </div>
//           <div class="logo-contact-container">
//             ${(logoPosition === "right" || logoPosition === "both") && logo
//         ? `<img src="${logo}" alt="Institution Logo" class="logo" />`
//         : ''
//       }
//             <div class="contact-info">
//               ${address ? `<p>Address: ${address}</p>` : ''}
//               ${phoneNumber ? `<p>Phone: ${phoneNumber}</p>` : ''}
//             </div>
//           </div>
//         </div>
//           <p class="batch"><strong>Batch:</strong> ${filteredYears.join(", ")}</p>
//           <p class="degree"><strong>Degree:</strong> ${filteredDegrees.join(", ")}</p>
//            <p class="degree"><strong>Degree:</strong> ${filteredDepartments.join(", ")}</p>
//           <p class="section"><strong>Sections:</strong> ${filteredSections.join(", ")}</p>
//           <table>
//             <thead>
//               <tr>
//                 <th>S.No</th>
//                 <th>Name</th>
//                 <th>Email</th>
//                 <th>Batch</th>
//                 <th>Degree</th>
//                 <th>Department</th>
//                 <th>Section</th>
//                 <th>Status</th>
//               </tr>
//             </thead>
//             <tbody>
//               ${filteredStudents
//         .slice(
//           0,
//           studentsPerPage === "All"
//             ? filteredStudents.length
//             : studentsPerPage
//         )
//         .map(
//           (student, index) => `
//                 <tr>
//                   <td>${index + 1}</td>
//                   <td>${student.firstName}</td>
//                   <td>${student.email}</td>
//                    <td>${student.year}</td>
//                    <td>${student.degree}</td>
//                   <td>${student.department}</td>
//                  <td>${student.section}</td>
//                   <td>${student.status}</td>
//                 </tr>
//               `
//         )
//         .join("")}
//             </tbody>
//           </table>
//         </div>
//         <div style="page-break-after: always;"></div>
//       `;
//     const totalPages =
//       studentsPerPage === "All"
//         ? 1
//         : Math.ceil(filteredStudents.length / studentsPerPage);
//     for (let page = 1; page <= totalPages; page++) {
//       if (page === 1) continue;
//       const indexOfLastStudentPage =
//         page *
//         (studentsPerPage === "All" ? filteredStudents.length : studentsPerPage);
//       const indexOfFirstStudentPage =
//         indexOfLastStudentPage -
//         (studentsPerPage === "All" ? filteredStudents.length : studentsPerPage);
//       const currentStudentsPage = filteredStudents.slice(
//         indexOfFirstStudentPage,
//         indexOfLastStudentPage
//       );
//       content += `
//     <div class="print-content">

//         <table>
//           <thead>
//              <tr>
//                 <th>S.No</th>
//                 <th>Name</th>
//                 <th>Email</th>
//                 <th>Batch</th>
//                 <th>Degree</th>
//                 <th>Department</th>
//                 <th>Section</th>
//                 <th>Status</th>
//               </tr>
//           </thead>
//           <tbody>
//             ${currentStudentsPage
//           .map(
//             (student, index) => `
//                   <tr>
//                     <td>${indexOfFirstStudentPage + index + 1}</td>
//                     <td>${student.firstName}</td>
//                   <td>${student.email}</td>
//                    <td>${student.year}</td>
//                    <td>${student.degree}</td>
//                   <td>${student.department}</td>
//                  <td>${student.section}</td>
//                   <td>${student.status}</td>
//                   </tr>
//                 `
//           )
//           .join("")}
//           </tbody>
//         </table>
//         ${page === totalPages && signature
//           ? `
//               <div class="footer-signature">
//                 <div class="signature-line"></div>
//                 <p>${signature || 'Signature'}</p>
//               </div>
//             `
//           : ''
//         }
//         ${page < totalPages ? '<div style="page-break-after: always;"></div>' : ''}
//       </div>
//     `;
//     }
//     if (printWindow) {
//       printWindow.document.write(`${styles}${content}`);
//       printWindow.document.close();
//       printWindow.focus();
//       printWindow.print();
//       printWindow.close();
//     }
//   };

//   const shouldDisplayColumn = (key: string) => {
//     if (key === 'semesters') {
//       return Object.values(selectedFilters.selectedSemesters || {}).some(semesters => semesters.length > 0);
//     }
//     if (key === 'years') return selectedYear.length > 0;
//     if (key === 'degrees') return selectedDegree.length > 0;
//     if (key === 'departments') return selectedDepartment.length > 0;
//     if (key === 'sections') return selectedSection.length > 0;
//     return selectedFilters[key] && selectedFilters[key].length > 0;
//   };
//   // Helper function to get semester display string
//   const getSemesterDisplay = (row) => {
//     if (!selectedFilters.selectedSemesters) return 'All';
//     const selectedSems = Object.entries(selectedFilters.selectedSemesters)
//       .filter(([_, sems]) => sems.length > 0)
//       .map(([year, sems]) => `${year}: ${sems.join(', ')}`)
//       .join('; ');
//     return selectedSems || 'All';
//   };
//   const getStatusCount = (row: any, status: string) => {
//     const normalizedStatus = status.toLowerCase().replace(' ', '');
//     return row.students.filter((student: Student) => {
//       const studentStatuses = student.status.toLowerCase().split(', ');
//       if (normalizedStatus === 'notregistered') {
//         return !studentStatuses.includes('registered');
//       }
//       return studentStatuses.includes(normalizedStatus);
//     }).length;
//   };
//   return (
//     <div className="fixed inset-0 bg-gradient-to-br from-blue-50 to-indigo-100 z-50 overflow-auto p-8">
//       <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
//         <div className="print:hidden mb-4 flex justify-between">
//           <BackButton loading={undefined} handleBack={onClose} />
//           <PrintButton loading={undefined} handlePrint={handlePrint} />
//         </div>
//         <div className="flex justify-center items-center mb-4 relative">
//           {(logoPosition === "left" || logoPosition === "both") && logo && (
//             <div className="relative mr-4">
//               <img src={logo} alt="Institution Logo" className="h-16" />
//               <Button
//                 variant="destructive"
//                 size="icon"
//                 className="absolute -top-2 -left-2 h-6 w-6 rounded-full"
//                 onClick={handleLogoDelete}
//               >
//                 <Trash2 className="h-4 w-4" />
//               </Button>
//             </div>
//           )}
//           <div className="relative text-center">
//             <h1 style={headingStyle} className="text-2xl">
//               Placement Registration Report
//             </h1>
//             <h2
//               style={{ ...headingStyle, fontSize: `${parseInt(headingStyle.fontSize) - 4}px` }}
//               className="text-xl mb-2"
//             >
//               {institutionName}
//             </h2>
//             <Popover>
//               <PopoverTrigger asChild>
//                 <Button variant="ghost" size="icon" className="absolute -top-1 -right-12">
//                   <Edit2 className="h-4 w-4" />
//                 </Button>
//               </PopoverTrigger>
//               <PopoverContent className="w-80">
//                 <div className="grid gap-4">
//                   <div className="space-y-2">
//                     <h4 className="font-medium leading-none">Edit Heading Style</h4>
//                     <p className="text-sm text-muted-foreground">
//                       Customize the appearance of the headings.
//                     </p>
//                   </div>
//                   <div className="grid gap-2">
//                     <div className="grid grid-cols-3 items-center gap-4">
//                       <Label htmlFor="heading-color">Color</Label>
//                       <Input
//                         id="heading-color"
//                         type="color"
//                         value={headingStyle.color}
//                         className="col-span-2 h-8"
//                         onChange={(e) => updateHeadingStyle('color', e.target.value)}
//                       />
//                     </div>
//                     <div className="grid grid-cols-3 items-center gap-4">
//                       <Label htmlFor="font-size">Font Size</Label>
//                       <Input
//                         id="font-size"
//                         type="number"
//                         value={parseInt(headingStyle.fontSize)}
//                         className="col-span-2"
//                         onChange={(e) => updateHeadingStyle('fontSize', `${e.target.value}px`)}
//                       />
//                     </div>
//                     <div className="grid grid-cols-3 items-center gap-4">
//                       <Label htmlFor="font-family">Font Family</Label>
//                       <Select onValueChange={(value) => updateHeadingStyle('fontFamily', value)}>
//                         <SelectTrigger id="font-family" className="col-span-2">
//                           <SelectValue placeholder={headingStyle.fontFamily} />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="Arial, sans-serif">Arial</SelectItem>
//                           <SelectItem value="'Times New Roman', serif">Times New Roman</SelectItem>
//                           <SelectItem value="'Courier New', monospace">Courier New</SelectItem>
//                           <SelectItem value="Georgia, serif">Georgia</SelectItem>
//                           <SelectItem value="Verdana, sans-serif">Verdana</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                     <div className="grid grid-cols-3 items-center gap-4">
//                       <Label htmlFor="font-weight">Font Weight</Label>
//                       <Select onValueChange={(value) => updateHeadingStyle('fontWeight', value)}>
//                         <SelectTrigger id="font-weight" className="col-span-2">
//                           <SelectValue placeholder={headingStyle.fontWeight} />
//                         </SelectTrigger>
//                         <SelectContent>
//                           <SelectItem value="normal">Normal</SelectItem>
//                           <SelectItem value="bold">Bold</SelectItem>
//                         </SelectContent>
//                       </Select>
//                     </div>
//                   </div>
//                 </div>
//               </PopoverContent>
//             </Popover>
//           </div>
//           {(logoPosition === "right" || logoPosition === "both") && logo && (
//             <div className="relative ml-4">
//               <img src={logo} alt="Institution Logo" className="h-16" />
//               <Button
//                 variant="destructive"
//                 size="icon"
//                 className="absolute -top-2 -left-2 h-6 w-6 rounded-full"
//                 onClick={handleLogoDelete}
//               >
//                 <Trash2 className="h-4 w-4" />
//               </Button>
//             </div>
//           )}
//         </div>
//         <div className="grid grid-cols-2 gap-6 mb-8">
//           <Card className="bg-blue-50">
//             <CardHeader className="pb-2">
//             </CardHeader>
//             <CardContent>
//               {selectedYear.length > 0 && (
//                 <div className="flex items-start mb-4 relative">
//                   <div className="relative mr-7">
//                     <p style={batchStyle}><strong>Batches:</strong> {selectedYear.join(", ")}</p>
//                     <Popover>
//                       <PopoverTrigger asChild>
//                         <Button variant="ghost" size="icon" className="absolute -top-1 -right-12">
//                           <Edit2 className="h-4 w-4" />
//                         </Button>
//                       </PopoverTrigger>
//                       <PopoverContent className="w-80">
//                         <div className="grid gap-4">
//                           <div className="space-y-2">
//                             <h4 className="font-medium leading-none">Edit Heading Style</h4>
//                             <p className="text-sm text-muted-foreground">
//                               Customize the appearance of the headings.
//                             </p>
//                           </div>
//                           <div className="grid gap-2">
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="heading-color">Color</Label>
//                               <Input
//                                 id="heading-color"
//                                 type="color"
//                                 value={batchStyle.color}
//                                 className="col-span-2 h-8"
//                                 onChange={(e) => updateBacthStyle('color', e.target.value)}
//                               />
//                             </div>
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="font-size">Font Size</Label>
//                               <Input
//                                 id="font-size"
//                                 type="number"
//                                 value={parseInt(batchStyle.fontSize)}
//                                 className="col-span-2"
//                                 onChange={(e) => updateBacthStyle('fontSize', `${e.target.value}px`)}
//                               />
//                             </div>
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="font-family">Font Family</Label>
//                               <Select onValueChange={(value) => updateBacthStyle('fontFamily', value)}>
//                                 <SelectTrigger id="font-family" className="col-span-2">
//                                   <SelectValue placeholder={batchStyle.fontFamily} />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                   <SelectItem value="Arial, sans-serif">Arial</SelectItem>
//                                   <SelectItem value="'Times New Roman', serif">Times New Roman</SelectItem>
//                                   <SelectItem value="'Courier New', monospace">Courier New</SelectItem>
//                                   <SelectItem value="Georgia, serif">Georgia</SelectItem>
//                                   <SelectItem value="Verdana, sans-serif">Verdana</SelectItem>
//                                 </SelectContent>
//                               </Select>
//                             </div>
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="font-weight">Font Weight</Label>
//                               <Select onValueChange={(value) => updateBacthStyle('fontWeight', value)}>
//                                 <SelectTrigger id="font-weight" className="col-span-2">
//                                   <SelectValue placeholder={batchStyle.fontWeight} />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                   <SelectItem value="normal">Normal</SelectItem>
//                                   <SelectItem value="bold">Bold</SelectItem>
//                                 </SelectContent>
//                               </Select>
//                             </div>
//                           </div>
//                         </div>
//                       </PopoverContent>
//                     </Popover>
//                   </div>
//                 </div>
//               )}
//               {selectedDegree.length > 0 && (
//                 <div className="flex items-start mb-4 relative">
//                   <div className="relative mr-7">
//                     <p style={degreeStyle}><strong>Degrees:</strong> {selectedDegree.join(", ")}</p>
//                     <Popover>
//                       <PopoverTrigger asChild>
//                         <Button variant="ghost" size="icon" className="absolute -top-1 -right-12">
//                           <Edit2 className="h-4 w-4" />
//                         </Button>
//                       </PopoverTrigger>
//                       <PopoverContent className="w-80">
//                         <div className="grid gap-4">
//                           <div className="space-y-2">
//                             <h4 className="font-medium leading-none">Edit Heading Style</h4>
//                             <p className="text-sm text-muted-foreground">
//                               Customize the appearance of the headings.
//                             </p>
//                           </div>
//                           <div className="grid gap-2">
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="heading-color">Color</Label>
//                               <Input
//                                 id="heading-color"
//                                 type="color"
//                                 value={degreeStyle.color}
//                                 className="col-span-2 h-8"
//                                 onChange={(e) => updateDegreeStyle('color', e.target.value)}
//                               />
//                             </div>
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="font-size">Font Size</Label>
//                               <Input
//                                 id="font-size"
//                                 type="number"
//                                 value={parseInt(degreeStyle.fontSize)}
//                                 className="col-span-2"
//                                 onChange={(e) => updateDegreeStyle('fontSize', `${e.target.value}px`)}
//                               />
//                             </div>
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="font-family">Font Family</Label>
//                               <Select onValueChange={(value) => updateDegreeStyle('fontFamily', value)}>
//                                 <SelectTrigger id="font-family" className="col-span-2">
//                                   <SelectValue placeholder={degreeStyle.fontFamily} />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                   <SelectItem value="Arial, sans-serif">Arial</SelectItem>
//                                   <SelectItem value="'Times New Roman', serif">Times New Roman</SelectItem>
//                                   <SelectItem value="'Courier New', monospace">Courier New</SelectItem>
//                                   <SelectItem value="Georgia, serif">Georgia</SelectItem>
//                                   <SelectItem value="Verdana, sans-serif">Verdana</SelectItem>
//                                 </SelectContent>
//                               </Select>
//                             </div>
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="font-weight">Font Weight</Label>
//                               <Select onValueChange={(value) => updateDegreeStyle('fontWeight', value)}>
//                                 <SelectTrigger id="font-weight" className="col-span-2">
//                                   <SelectValue placeholder={degreeStyle.fontWeight} />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                   <SelectItem value="normal">Normal</SelectItem>
//                                   <SelectItem value="bold">Bold</SelectItem>
//                                 </SelectContent>
//                               </Select>
//                             </div>
//                           </div>
//                         </div>
//                       </PopoverContent>
//                     </Popover>
//                   </div>
//                 </div>
//               )}
//               {shouldDisplayColumn('semesters') && (
//                 <div className="flex items-start mb-4 relative">
//                   <div className="relative mr-7">
//                     <p style={sectionStyle}><strong>Semesters:</strong> {getSemesterDisplay()}</p>
//                   </div>
//                 </div>
//               )}
//               {selectedDepartment.length > 0 && (
//                 <div className="flex items-start mb-4 relative">
//                   <div className="relative mr-7">

//                     <p style={departmentStyle}><strong>Departments:</strong> {selectedDepartment.join(", ")}</p>
//                     <Popover>
//                       <PopoverTrigger asChild>
//                         <Button variant="ghost" size="icon" className="absolute -top-1 -right-12">
//                           <Edit2 className="h-4 w-4" />
//                         </Button>
//                       </PopoverTrigger>
//                       <PopoverContent className="w-80">
//                         <div className="grid gap-4">
//                           <div className="space-y-2">
//                             <h4 className="font-medium leading-none">Edit Heading Style</h4>
//                             <p className="text-sm text-muted-foreground">
//                               Customize the appearance of the headings.
//                             </p>
//                           </div>
//                           <div className="grid gap-2">
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="heading-color">Color</Label>
//                               <Input
//                                 id="heading-color"
//                                 type="color"
//                                 value={departmentStyle.color}
//                                 className="col-span-2 h-8"
//                                 onChange={(e) => updateDepartmentStyle('color', e.target.value)}
//                               />
//                             </div>
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="font-size">Font Size</Label>
//                               <Input
//                                 id="font-size"
//                                 type="number"
//                                 value={parseInt(departmentStyle.fontSize)}
//                                 className="col-span-2"
//                                 onChange={(e) => updateDepartmentStyle('fontSize', `${e.target.value}px`)}
//                               />
//                             </div>
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="font-family">Font Family</Label>
//                               <Select onValueChange={(value) => updateDepartmentStyle('fontFamily', value)}>
//                                 <SelectTrigger id="font-family" className="col-span-2">
//                                   <SelectValue placeholder={departmentStyle.fontFamily} />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                   <SelectItem value="Arial, sans-serif">Arial</SelectItem>
//                                   <SelectItem value="'Times New Roman', serif">Times New Roman</SelectItem>
//                                   <SelectItem value="'Courier New', monospace">Courier New</SelectItem>
//                                   <SelectItem value="Georgia, serif">Georgia</SelectItem>
//                                   <SelectItem value="Verdana, sans-serif">Verdana</SelectItem>
//                                 </SelectContent>
//                               </Select>
//                             </div>
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="font-weight">Font Weight</Label>
//                               <Select onValueChange={(value) => updateDepartmentStyle('fontWeight', value)}>
//                                 <SelectTrigger id="font-weight" className="col-span-2">
//                                   <SelectValue placeholder={departmentStyle.fontWeight} />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                   <SelectItem value="normal">Normal</SelectItem>
//                                   <SelectItem value="bold">Bold</SelectItem>
//                                 </SelectContent>
//                               </Select>
//                             </div>
//                           </div>
//                         </div>
//                       </PopoverContent>
//                     </Popover>
//                   </div>
//                 </div>
//               )}
//               {selectedSection.length > 0 && (
//                 <div className="flex items-start mb-4 relative">
//                   <div className="relative mr-7">
//                     <p style={sectionStyle}><strong>Sections:</strong> {selectedSection.join(", ")}</p>
//                     <Popover>
//                       <PopoverTrigger asChild>
//                         <Button variant="ghost" size="icon" className="absolute -top-1 -right-12">
//                           <Edit2 className="h-4 w-4" />
//                         </Button>
//                       </PopoverTrigger>
//                       <PopoverContent className="w-80">
//                         <div className="grid gap-4">
//                           <div className="space-y-2">
//                             <h4 className="font-medium leading-none">Edit Heading Style</h4>
//                             <p className="text-sm text-muted-foreground">
//                               Customize the appearance of the headings.
//                             </p>
//                           </div>
//                           <div className="grid gap-2">
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="heading-color">Color</Label>
//                               <Input
//                                 id="heading-color"
//                                 type="color"
//                                 value={sectionStyle.color}
//                                 className="col-span-2 h-8"
//                                 onChange={(e) => updateSectionStyle('color', e.target.value)}
//                               />
//                             </div>
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="font-size">Font Size</Label>
//                               <Input
//                                 id="font-size"
//                                 type="number"
//                                 value={parseInt(sectionStyle.fontSize)}
//                                 className="col-span-2"
//                                 onChange={(e) => updateSectionStyle('fontSize', `${e.target.value}px`)}
//                               />
//                             </div>
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="font-family">Font Family</Label>
//                               <Select onValueChange={(value) => updateSectionStyle('fontFamily', value)}>
//                                 <SelectTrigger id="font-family" className="col-span-2">
//                                   <SelectValue placeholder={sectionStyle.fontFamily} />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                   <SelectItem value="Arial, sans-serif">Arial</SelectItem>
//                                   <SelectItem value="'Times New Roman', serif">Times New Roman</SelectItem>
//                                   <SelectItem value="'Courier New', monospace">Courier New</SelectItem>
//                                   <SelectItem value="Georgia, serif">Georgia</SelectItem>
//                                   <SelectItem value="Verdana, sans-serif">Verdana</SelectItem>
//                                 </SelectContent>
//                               </Select>
//                             </div>
//                             <div className="grid grid-cols-3 items-center gap-4">
//                               <Label htmlFor="font-weight">Font Weight</Label>
//                               <Select onValueChange={(value) => updateDepartmentStyle('fontWeight', value)}>
//                                 <SelectTrigger id="font-weight" className="col-span-2">
//                                   <SelectValue placeholder={sectionStyle.fontWeight} />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                   <SelectItem value="normal">Normal</SelectItem>
//                                   <SelectItem value="bold">Bold</SelectItem>
//                                 </SelectContent>
//                               </Select>
//                             </div>
//                           </div>
//                         </div>
//                       </PopoverContent>
//                     </Popover>
//                   </div>
//                 </div>
//               )}
//             </CardContent>
//           </Card>
//           <Card className="bg-indigo-50 p-6 rounded-lg shadow-lg">
//             <CardHeader className="pb-4">
//             </CardHeader>
//             <div className="flex justify-between items-center mb-6">
//               <div className="flex items-center space-x-2">
//                 <label htmlFor="logo-upload" className="cursor-pointer flex items-center">
//                   <Upload className="h-6 w-6 text-indigo-600" />
//                   <span className="ml-2 text-indigo-600">Upload Logo</span>
//                   <input
//                     id="logo-upload"
//                     type="file"
//                     accept="image/*"
//                     onChange={handleLogoUpload}
//                     className="hidden"
//                   />
//                 </label>
//               </div>
//               <div className="flex space-x-2">
//                 <Button
//                   variant={logoPosition === "left" ? "default" : "outline"}
//                   size="icon"
//                   onClick={() => handleLogoPositionChange("left")}
//                 >
//                   <AlignLeft className="h-4 w-4" />
//                 </Button>
//                 <Button
//                   variant={logoPosition === "both" ? "default" : "outline"}
//                   size="icon"
//                   onClick={() => handleLogoPositionChange("both")}
//                 >
//                   <AlignCenter className="h-4 w-4" />
//                 </Button>
//                 <Button
//                   variant={logoPosition === "right" ? "default" : "outline"}
//                   size="icon"
//                   onClick={() => handleLogoPositionChange("right")}
//                 >
//                   <AlignRight className="h-4 w-4" />
//                 </Button>
//               </div>
//             </div>

//             <div className="flex flex-col space-y-4 mb-6">
//               <div className="flex justify-between items-center">
//                 {!showSignatureInput ? (
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={() => setShowSignatureInput(true)}
//                     className="flex items-center"
//                   >
//                     <Plus className="mr-2 h-4 w-4" /> Add Signature
//                   </Button>
//                 ) : (
//                   <div className="flex items-center space-x-2">
//                     <Input
//                       placeholder="Enter signature"
//                       value={signature}
//                       onChange={(e) => setSignature(e.target.value)}
//                       className="w-64"
//                     />
//                     <Button
//                       variant="ghost"
//                       size="sm"
//                       onClick={() => setShowSignatureInput(false)}
//                       className="text-red-500 hover:text-red-700"
//                     >
//                       <X className="h-4 w-4" />
//                     </Button>
//                   </div>
//                 )}
//               </div>

//               <div className="flex justify-between items-center">
//                 {!showContactInputs ? (
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     onClick={() => setShowContactInputs(true)}
//                     className="flex items-center"
//                   >
//                     <Plus className="mr-2 h-4 w-4" /> Add Contact Info
//                   </Button>
//                 ) : (
//                   <div className="flex items-center space-x-2">
//                     <Input
//                       placeholder="Enter address"
//                       value={address}
//                       onChange={(e) => setAddress(e.target.value)}
//                       className="w-64"
//                     />
//                     <Input
//                       placeholder="Enter phone number"
//                       value={phoneNumber}
//                       onChange={(e) => setPhoneNumber(e.target.value)}
//                       className="w-48"
//                     />
//                     <Button
//                       variant="ghost"
//                       size="sm"
//                       onClick={() => setShowContactInputs(false)}
//                       className="text-red-500 hover:text-red-700"
//                     >
//                       <X className="h-4 w-4" />
//                     </Button>
//                   </div>
//                 )}
//               </div>
//             </div>

//             {showSignatureInput && signature && (
//               <div className="text-right mt-2 mb-4 italic text-indigo-700">
//                 <p>{signature}</p>
//               </div>
//             )}

//             {showContactInputs && (
//               <div className="text-right mt-2 mb-4">
//                 <p className="font-medium text-indigo-600">Address: {address}</p>
//                 <p className="font-medium text-indigo-600">Phone: {phoneNumber}</p>
//               </div>
//             )}
//           </Card>
//         </div>
//         <div className="overflow-x-auto bg-white rounded-lg shadow">
//           <table className="w-full">
//             <thead>
//               <tr className="bg-gray-200">
//                 {selectedFilters.years.length > 0 && <th className="p-2">Batch</th>}
//                 {selectedFilters.degrees.length > 0 && <th className="p-2">Degree</th>}
//                 {selectedFilters.departments.length > 0 && <th className="p-2">Department</th>}
//                 {selectedFilters.sections.length > 0 && <th className="p-2">Section</th>}
//                 {Object.values(selectedFilters.selectedSemesters).some(semesters => semesters.length > 0) && <th className="p-2">Semesters</th>}
//                 <th className="p-2">Total Count</th>
//                 {selectedFilters.statuses.map(status => (
//                   <th key={status} className="p-2">{status}</th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               {tableData.map((row, index) => (
//                 <tr key={index} className={index % 2 === 0 ? "bg-gray-100" : "bg-white"}>
//                   {selectedFilters.years.length > 0 && <td className="p-2">{row.batch}</td>}
//                   {selectedFilters.degrees.length > 0 && <td className="p-2">{row.degree}</td>}
//                   {selectedFilters.departments.length > 0 && <td className="p-2">{row.department}</td>}
//                   {selectedFilters.sections.length > 0 && <td className="p-2">{row.section}</td>}
//                   {Object.values(selectedFilters.selectedSemesters).some(semesters => semesters.length > 0) &&
//                     <td className="p-2">{row.semesters && row.semesters.length > 0 ? row.semesters.join(', ') : 'All'}</td>
//                   }
//                   <td className="p-2">{row.students.length}</td>
//                   {selectedFilters.statuses.map(status => (
//                     <td key={status} className="p-2">
//                       {getStatusCount(row, status)}
//                     </td>
//                   ))}
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div >
//   );
// };



const OuterPrintView: React.FC<PrintViewProps> = ({
  students,
  institutionName,
  selectedDegree,
  selectedDepartment,
  selectedYear,
  selectedSection,
  onClose,
  selectedFilters,
  tableData  // New prop
}) => {
  const [filteredStudents, setFilteredStudents] = useState<Student[]>(students);
  const [currentPage, setCurrentPage] = useState(1);
  const [studentsPerPage, setStudentsPerPage] = useState<number | "All">(5); // updated type
  const [nameFilter, setNameFilter] = useState("");
  const [batchFilter, setBatchFilter] = useState<string[]>([]);
  const [degreeFilter, setDegreeFilter] = useState<string[]>([]);
  const [departmentFilter, setDepartmentFilter] = useState<string[]>([]);
  const [sectionFilter, setSectionFilter] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [logo, setLogo] = useState<string | null>(null);
  const [showContactInputs, setShowContactInputs] = useState(false);
  const [showSignatureInput, setShowSignatureInput] = useState(false);
  const [signature, setSignature] = useState("");
  const [address, setAddress] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [logoPosition, setLogoPosition] = useState<"left" | "right" | "both">(
    "left"
  );
  const [headingStyle, setHeadingStyle] = useState({
    color: '#003366',
    fontSize: '24px',
    fontFamily: 'Arial, sans-serif',
    fontWeight: 'bold',
  });
  const [batchStyle, setBatchStyle] = useState({
    color: '',
    fontSize: '17px',
    fontFamily: 'Arial, sans-serif',
    fontWeight: 'normal',
  });
  const [degreeStyle, setDegreeStyle] = useState({
    color: '',
    fontSize: '17px',
    fontFamily: 'Arial, sans-serif',
    fontWeight: 'normal',
  });
  const [departmentStyle, setDepartmentStyle] = useState({
    color: '',
    fontSize: '17px',
    fontFamily: 'Arial, sans-serif',
    fontWeight: 'normal',
  });
  const [sectionStyle, setSectionStyle] = useState({
    color: '',
    fontSize: '17px',
    fontFamily: 'Arial, sans-serif',
    fontWeight: 'normal',
  });
  const [showSettings, setShowSettings] = useState(false);
  const updateDegreeStyle = (property: string, value: string) => {
    setDegreeStyle(prev => ({ ...prev, [property]: value }));
  };
  const updateDepartmentStyle = (property: string, value: string) => {
    setDepartmentStyle(prev => ({ ...prev, [property]: value }));
  };
  const updateSectionStyle = (property: string, value: string) => {
    setSectionStyle(prev => ({ ...prev, [property]: value }));
  };
  const updateHeadingStyle = (property: string, value: string) => {
    setHeadingStyle(prev => ({ ...prev, [property]: value }));
  };
  const updateBacthStyle = (property: string, value: string) => {
    setBatchStyle(prev => ({ ...prev, [property]: value }));
  };

  useEffect(() => {
    let result = students;
    if (nameFilter) {
      result = result.filter(
        (student) =>
          student.firstName.toLowerCase().includes(nameFilter.toLowerCase()) ||
          student.lastName.toLowerCase().includes(nameFilter.toLowerCase())
      );
    }
    if (batchFilter.length > 0 && !batchFilter.includes("All")) {
      result = result.filter((student) =>
        batchFilter.includes(student.year.toString())
      );
    }
    if (degreeFilter.length > 0 && !degreeFilter.includes("All")) {
      result = result.filter((student) =>
        degreeFilter.includes(student.degree)
      );
    }
    if (departmentFilter.length > 0 && !departmentFilter.includes("All")) {
      result = result.filter((student) =>
        departmentFilter.includes(student.department)
      );
    }
    if (sectionFilter.length > 0 && !sectionFilter.includes("All")) {
      result = result.filter((student) =>
        sectionFilter.includes(student.section)
      );
    }
    if (statusFilter.length > 0 && !statusFilter.includes("All")) {
      result = result.filter((student) =>
        statusFilter.includes(student.status)
      );
    }
    setFilteredStudents(result);
    setCurrentPage(1);
  }, [
    nameFilter,
    batchFilter,
    degreeFilter,
    departmentFilter,
    sectionFilter,
    statusFilter,
    students,
  ]);
  const handleLogoPositionChange = (position: "left" | "right" | "both") => {
    setLogoPosition(position);
  };
  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogo(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  const handleLogoDelete = () => {
    setLogo(null);
  };
  const handlePrint = () => {
    const printWindow = window.open("", "", "height=800,width=1200");
    let content = "";
    const styles = `
        <style>
          body {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          @page {
            margin: 0;
          }
          .print-content {
            padding: 20px;
            font-family: Arial, sans-serif;
          }
          .header-container {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 20px;
        }
        .logo-container {
          display: flex;
          align-items: center;
        }
        .logo {
          max-height: 100px;
          margin-right: 20px;
        }
        .heading-container {
          flex-grow: 1;
          text-align: center;
        }
        .contact-info {
          font-size: 12px;
          line-height: 1.4;
        margin-top:50px;
          align-self: flex-start;
        }
          h1, h2 {
            text-align: center;
            color: ${headingStyle.color};
          }
          table {
            width: 100%;
            border-collapse: collapse;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
          }
          th {
            background-color: #f4f4f4;
            color: #333;
          }
        
            .depart{
            width:50%;
            color: ${departmentStyle.color};
            }
            .degree{
            color: ${degreeStyle.color};
            }
            .batch{
            color: ${batchStyle.color};
            }
             .section{
            color: ${sectionStyle.color};
            }
          
         .footer-signature {
          margin-top: 50px;
          text-align: right;
          padding-right: 20px;
        }
        .signature-line {
          display: inline-block;
          width: 200px;
          border-bottom: 1px solid #000;
          margin-bottom: 10px;
        }
        </style>
      `;

    const filteredDepartments = Array.from(
      new Set(filteredStudents.map((student) => student.department))
    );
    const filteredYears = Array.from(
      new Set(filteredStudents.map((student) => student.year))
    );
    const filteredDegrees = Array.from(
      new Set(filteredStudents.map((student) => student.degree))
    );
    const filteredSections = Array.from(
      new Set(filteredStudents.map((student) => student.section))
    );
    content += `
  <div class="print-content">
        <div class="header-container">
          <div class="logo-container">
            ${(logoPosition === "left" || logoPosition === "both") && logo
        ? `<img src="${logo}" alt="Institution Logo" class="logo" />`
        : ''
      }
          </div>
          <div class="heading-container">
            <h1>Placement Registration Report</h1>
            <h2>${institutionName}</h2>
          </div>
          <div class="logo-contact-container">
            ${(logoPosition === "right" || logoPosition === "both") && logo
        ? `<img src="${logo}" alt="Institution Logo" class="logo" />`
        : ''
      }
            <div class="contact-info">
              ${address ? `<p>Address: ${address}</p>` : ''}
              ${phoneNumber ? `<p>Phone: ${phoneNumber}</p>` : ''}
            </div>
          </div>
        </div>
          <p class="batch"><strong>Batch:</strong> ${filteredYears.join(", ")}</p>
          <p class="degree"><strong>Degree:</strong> ${filteredDegrees.join(", ")}</p>
           <p class="degree"><strong>Degree:</strong> ${filteredDepartments.join(", ")}</p>
          <p class="section"><strong>Sections:</strong> ${filteredSections.join(", ")}</p>
          <table>
            <thead>
              <tr>
                <th>S.No</th>
                <th>Name</th>
                <th>Email</th>
                <th>Batch</th>
                <th>Degree</th>
                <th>Department</th>
                <th>Section</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${filteredStudents
        .slice(
          0,
          studentsPerPage === "All"
            ? filteredStudents.length
            : studentsPerPage
        )
        .map(
          (student, index) => `
                <tr>
                  <td>${index + 1}</td>
                  <td>${student.firstName}</td>
                  <td>${student.email}</td>
                   <td>${student.year}</td>
                   <td>${student.degree}</td>
                  <td>${student.department}</td>
                 <td>${student.section}</td>
                  <td>${student.status}</td>
                </tr>
              `
        )
        .join("")}
            </tbody>
          </table>
        </div>
        <div style="page-break-after: always;"></div>
      `;
    const totalPages =
      studentsPerPage === "All"
        ? 1
        : Math.ceil(filteredStudents.length / studentsPerPage);
    for (let page = 1; page <= totalPages; page++) {
      if (page === 1) continue;
      const indexOfLastStudentPage =
        page *
        (studentsPerPage === "All" ? filteredStudents.length : studentsPerPage);
      const indexOfFirstStudentPage =
        indexOfLastStudentPage -
        (studentsPerPage === "All" ? filteredStudents.length : studentsPerPage);
      const currentStudentsPage = filteredStudents.slice(
        indexOfFirstStudentPage,
        indexOfLastStudentPage
      );
      content += `
    <div class="print-content">

        <table>
          <thead>
             <tr>
                <th>S.No</th>
                <th>Name</th>
                <th>Email</th>
                <th>Batch</th>
                <th>Degree</th>
                <th>Department</th>
                <th>Section</th>
                <th>Status</th>
              </tr>
          </thead>
          <tbody>
            ${currentStudentsPage
          .map(
            (student, index) => `
                  <tr>
                    <td>${indexOfFirstStudentPage + index + 1}</td>
                    <td>${student.firstName}</td>
                  <td>${student.email}</td>
                   <td>${student.year}</td>
                   <td>${student.degree}</td>
                  <td>${student.department}</td>
                 <td>${student.section}</td>
                  <td>${student.status}</td>
                  </tr>
                `
          )
          .join("")}
          </tbody>
        </table>
        ${page === totalPages && signature
          ? `
              <div class="footer-signature">
                <div class="signature-line"></div>
                <p>${signature || 'Signature'}</p>
              </div>
            `
          : ''
        }
        ${page < totalPages ? '<div style="page-break-after: always;"></div>' : ''}
      </div>
    `;
    }
    if (printWindow) {
      printWindow.document.write(`${styles}${content}`);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  };

  const shouldDisplayColumn = (key: string) => {
    if (key === 'semesters') {
      return Object.values(selectedFilters.selectedSemesters || {}).some(semesters => semesters.length > 0);
    }
    if (key === 'years') return selectedYear.length > 0;
    if (key === 'degrees') return selectedDegree.length > 0;
    if (key === 'departments') return selectedDepartment.length > 0;
    if (key === 'sections') return selectedSection.length > 0;
    return selectedFilters[key] && selectedFilters[key].length > 0;
  };
  // Helper function to get semester display string
  const getSemesterDisplay = (row) => {
    if (!selectedFilters.selectedSemesters) return 'All';
    const selectedSems = Object.entries(selectedFilters.selectedSemesters)
      .filter(([_, sems]) => sems.length > 0)
      .map(([year, sems]) => `${year}: ${sems.join(', ')}`)
      .join('; ');
    return selectedSems || 'All';
  };
  const getStatusCount = (row: any, status: string) => {
    const normalizedStatus = status.toLowerCase().replace(' ', '');
    return row.students.filter((student: Student) => {
      const studentStatuses = student.status.toLowerCase().split(', ');
      if (normalizedStatus === 'notregistered') {
        return !studentStatuses.includes('registered');
      }
      return studentStatuses.includes(normalizedStatus);
    }).length;
  };
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-50 to-indigo-100 z-50 overflow-auto p-8">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
        <div className="print:hidden mb-4 flex justify-between">
          <BackButton loading={undefined} handleBack={onClose} />
          <PrintButton loading={undefined} handlePrint={handlePrint} />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowSettings(!showSettings)}
            className="absolute top-2 right-2"
          >
            <Settings className="h-6 w-6" />
          </Button>
        </div>
        <div className="flex justify-center items-center mb-4 relative">
          {(logoPosition === "left" || logoPosition === "both") && logo && (
            <div className="relative mr-4">
              <img src={logo} alt="Institution Logo" className="h-16" />
              <Button
                variant="destructive"
                size="icon"
                className="absolute -top-2 -left-2 h-6 w-6 rounded-full"
                onClick={handleLogoDelete}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
          <div className="relative text-center">
            <h1 style={headingStyle} className="text-2xl">
              Placement Registration Report
            </h1>
            <h2
              style={{ ...headingStyle, fontSize: `${parseInt(headingStyle.fontSize) - 4}px` }}
              className="text-xl mb-2"
            >
              {institutionName}
            </h2>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="icon" className="absolute -top-1 -right-12">
                  <Edit2 className="h-4 w-4" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium leading-none">Edit Heading Style</h4>
                    <p className="text-sm text-muted-foreground">
                      Customize the appearance of the headings.
                    </p>
                  </div>
                  <div className="grid gap-2">
                    <div className="grid grid-cols-3 items-center gap-4">
                      <Label htmlFor="heading-color">Color</Label>
                      <Input
                        id="heading-color"
                        type="color"
                        value={headingStyle.color}
                        className="col-span-2 h-8"
                        onChange={(e) => updateHeadingStyle('color', e.target.value)}
                      />
                    </div>
                    <div className="grid grid-cols-3 items-center gap-4">
                      <Label htmlFor="font-size">Font Size</Label>
                      <Input
                        id="font-size"
                        type="number"
                        value={parseInt(headingStyle.fontSize)}
                        className="col-span-2"
                        onChange={(e) => updateHeadingStyle('fontSize', `${e.target.value}px`)}
                      />
                    </div>
                    <div className="grid grid-cols-3 items-center gap-4">
                      <Label htmlFor="font-family">Font Family</Label>
                      <Select onValueChange={(value) => updateHeadingStyle('fontFamily', value)}>
                        <SelectTrigger id="font-family" className="col-span-2">
                          <SelectValue placeholder={headingStyle.fontFamily} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Arial, sans-serif">Arial</SelectItem>
                          <SelectItem value="'Times New Roman', serif">Times New Roman</SelectItem>
                          <SelectItem value="'Courier New', monospace">Courier New</SelectItem>
                          <SelectItem value="Georgia, serif">Georgia</SelectItem>
                          <SelectItem value="Verdana, sans-serif">Verdana</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-3 items-center gap-4">
                      <Label htmlFor="font-weight">Font Weight</Label>
                      <Select onValueChange={(value) => updateHeadingStyle('fontWeight', value)}>
                        <SelectTrigger id="font-weight" className="col-span-2">
                          <SelectValue placeholder={headingStyle.fontWeight} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="bold">Bold</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
          {(logoPosition === "right" || logoPosition === "both") && logo && (
            <div className="relative ml-4">
              <img src={logo} alt="Institution Logo" className="h-16" />
              <Button
                variant="destructive"
                size="icon"
                className="absolute -top-2 -left-2 h-6 w-6 rounded-full"
                onClick={handleLogoDelete}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {showSettings && (
          <div className="bg-gray-100 p-4 rounded-lg mb-4">
            <h3 className="text-lg font-semibold mb-2">Settings</h3>

            {/* Heading Style Editor */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="mb-2">
                  Edit Heading Style
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                {/* ... (keep the existing heading style editor content) */}
              </PopoverContent>
            </Popover>

            {/* Basic Details Editor */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="mb-2 ml-2">
                  Edit Basic Details
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                {/* ... (add editors for batch, degree, department, and section styles) */}
              </PopoverContent>
            </Popover>

            {/* Logo Upload */}
            <div className="mb-2">
              <label htmlFor="logo-upload" className="cursor-pointer flex items-center">
                <Upload className="h-6 w-6 text-indigo-600" />
                <span className="ml-2 text-indigo-600">Upload Logo</span>
                <input
                  id="logo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Logo Position */}
            <div className="flex space-x-2 mb-2">
              <Button
                variant={logoPosition === "left" ? "default" : "outline"}
                size="icon"
                onClick={() => handleLogoPositionChange("left")}
              >
                <AlignLeft className="h-4 w-4" />
              </Button>
              <Button
                variant={logoPosition === "both" ? "default" : "outline"}
                size="icon"
                onClick={() => handleLogoPositionChange("both")}
              >
                <AlignCenter className="h-4 w-4" />
              </Button>
              <Button
                variant={logoPosition === "right" ? "default" : "outline"}
                size="icon"
                onClick={() => handleLogoPositionChange("right")}
              >
                <AlignRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Signature Input */}
            <div className="mb-2">
              {!showSignatureInput ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowSignatureInput(true)}
                  className="flex items-center"
                >
                  <Plus className="mr-2 h-4 w-4" /> Add Signature
                </Button>
              ) : (
                <div className="flex items-center space-x-2">
                  <Input
                    placeholder="Enter signature"
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)}
                    className="w-64"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowSignatureInput(false)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Contact Info Input */}
            <div>
              {!showContactInputs ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowContactInputs(true)}
                  className="flex items-center"
                >
                  <Plus className="mr-2 h-4 w-4" /> Add Contact Info
                </Button>
              ) : (
                <div className="flex items-center space-x-2">
                  <Input
                    placeholder="Enter address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-64"
                  />
                  <Input
                    placeholder="Enter phone number"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-48"
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowContactInputs(false)}
                    className="text-red-500 hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <Card className="bg-blue-50">
            <CardHeader className="pb-2">
            </CardHeader>
            <CardContent>
              {selectedYear.length > 0 && (
                <div className="flex items-start mb-4 relative">
                  <div className="relative mr-7">
                    <p style={batchStyle}><strong>Batches:</strong> {selectedYear.join(", ")}</p>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="absolute -top-1 -right-12">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80">
                        <div className="grid gap-4">
                          <div className="space-y-2">
                            <h4 className="font-medium leading-none">Edit Heading Style</h4>
                            <p className="text-sm text-muted-foreground">
                              Customize the appearance of the headings.
                            </p>
                          </div>
                          <div className="grid gap-2">
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="heading-color">Color</Label>
                              <Input
                                id="heading-color"
                                type="color"
                                value={batchStyle.color}
                                className="col-span-2 h-8"
                                onChange={(e) => updateBacthStyle('color', e.target.value)}
                              />
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="font-size">Font Size</Label>
                              <Input
                                id="font-size"
                                type="number"
                                value={parseInt(batchStyle.fontSize)}
                                className="col-span-2"
                                onChange={(e) => updateBacthStyle('fontSize', `${e.target.value}px`)}
                              />
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="font-family">Font Family</Label>
                              <Select onValueChange={(value) => updateBacthStyle('fontFamily', value)}>
                                <SelectTrigger id="font-family" className="col-span-2">
                                  <SelectValue placeholder={batchStyle.fontFamily} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Arial, sans-serif">Arial</SelectItem>
                                  <SelectItem value="'Times New Roman', serif">Times New Roman</SelectItem>
                                  <SelectItem value="'Courier New', monospace">Courier New</SelectItem>
                                  <SelectItem value="Georgia, serif">Georgia</SelectItem>
                                  <SelectItem value="Verdana, sans-serif">Verdana</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="font-weight">Font Weight</Label>
                              <Select onValueChange={(value) => updateBacthStyle('fontWeight', value)}>
                                <SelectTrigger id="font-weight" className="col-span-2">
                                  <SelectValue placeholder={batchStyle.fontWeight} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="normal">Normal</SelectItem>
                                  <SelectItem value="bold">Bold</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              )}
              {selectedDegree.length > 0 && (
                <div className="flex items-start mb-4 relative">
                  <div className="relative mr-7">
                    <p style={degreeStyle}><strong>Degrees:</strong> {selectedDegree.join(", ")}</p>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="absolute -top-1 -right-12">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80">
                        <div className="grid gap-4">
                          <div className="space-y-2">
                            <h4 className="font-medium leading-none">Edit Heading Style</h4>
                            <p className="text-sm text-muted-foreground">
                              Customize the appearance of the headings.
                            </p>
                          </div>
                          <div className="grid gap-2">
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="heading-color">Color</Label>
                              <Input
                                id="heading-color"
                                type="color"
                                value={degreeStyle.color}
                                className="col-span-2 h-8"
                                onChange={(e) => updateDegreeStyle('color', e.target.value)}
                              />
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="font-size">Font Size</Label>
                              <Input
                                id="font-size"
                                type="number"
                                value={parseInt(degreeStyle.fontSize)}
                                className="col-span-2"
                                onChange={(e) => updateDegreeStyle('fontSize', `${e.target.value}px`)}
                              />
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="font-family">Font Family</Label>
                              <Select onValueChange={(value) => updateDegreeStyle('fontFamily', value)}>
                                <SelectTrigger id="font-family" className="col-span-2">
                                  <SelectValue placeholder={degreeStyle.fontFamily} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Arial, sans-serif">Arial</SelectItem>
                                  <SelectItem value="'Times New Roman', serif">Times New Roman</SelectItem>
                                  <SelectItem value="'Courier New', monospace">Courier New</SelectItem>
                                  <SelectItem value="Georgia, serif">Georgia</SelectItem>
                                  <SelectItem value="Verdana, sans-serif">Verdana</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="font-weight">Font Weight</Label>
                              <Select onValueChange={(value) => updateDegreeStyle('fontWeight', value)}>
                                <SelectTrigger id="font-weight" className="col-span-2">
                                  <SelectValue placeholder={degreeStyle.fontWeight} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="normal">Normal</SelectItem>
                                  <SelectItem value="bold">Bold</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              )}
              {shouldDisplayColumn('semesters') && (
                <div className="flex items-start mb-4 relative">
                  <div className="relative mr-7">
                    <p style={sectionStyle}><strong>Semesters:</strong> {getSemesterDisplay()}</p>
                  </div>
                </div>
              )}
              {selectedDepartment.length > 0 && (
                <div className="flex items-start mb-4 relative">
                  <div className="relative mr-7">

                    <p style={departmentStyle}><strong>Departments:</strong> {selectedDepartment.join(", ")}</p>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="absolute -top-1 -right-12">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80">
                        <div className="grid gap-4">
                          <div className="space-y-2">
                            <h4 className="font-medium leading-none">Edit Heading Style</h4>
                            <p className="text-sm text-muted-foreground">
                              Customize the appearance of the headings.
                            </p>
                          </div>
                          <div className="grid gap-2">
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="heading-color">Color</Label>
                              <Input
                                id="heading-color"
                                type="color"
                                value={departmentStyle.color}
                                className="col-span-2 h-8"
                                onChange={(e) => updateDepartmentStyle('color', e.target.value)}
                              />
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="font-size">Font Size</Label>
                              <Input
                                id="font-size"
                                type="number"
                                value={parseInt(departmentStyle.fontSize)}
                                className="col-span-2"
                                onChange={(e) => updateDepartmentStyle('fontSize', `${e.target.value}px`)}
                              />
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="font-family">Font Family</Label>
                              <Select onValueChange={(value) => updateDepartmentStyle('fontFamily', value)}>
                                <SelectTrigger id="font-family" className="col-span-2">
                                  <SelectValue placeholder={departmentStyle.fontFamily} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Arial, sans-serif">Arial</SelectItem>
                                  <SelectItem value="'Times New Roman', serif">Times New Roman</SelectItem>
                                  <SelectItem value="'Courier New', monospace">Courier New</SelectItem>
                                  <SelectItem value="Georgia, serif">Georgia</SelectItem>
                                  <SelectItem value="Verdana, sans-serif">Verdana</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="font-weight">Font Weight</Label>
                              <Select onValueChange={(value) => updateDepartmentStyle('fontWeight', value)}>
                                <SelectTrigger id="font-weight" className="col-span-2">
                                  <SelectValue placeholder={departmentStyle.fontWeight} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="normal">Normal</SelectItem>
                                  <SelectItem value="bold">Bold</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              )}
              {selectedSection.length > 0 && (
                <div className="flex items-start mb-4 relative">
                  <div className="relative mr-7">
                    <p style={sectionStyle}><strong>Sections:</strong> {selectedSection.join(", ")}</p>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="absolute -top-1 -right-12">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-80">
                        <div className="grid gap-4">
                          <div className="space-y-2">
                            <h4 className="font-medium leading-none">Edit Heading Style</h4>
                            <p className="text-sm text-muted-foreground">
                              Customize the appearance of the headings.
                            </p>
                          </div>
                          <div className="grid gap-2">
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="heading-color">Color</Label>
                              <Input
                                id="heading-color"
                                type="color"
                                value={sectionStyle.color}
                                className="col-span-2 h-8"
                                onChange={(e) => updateSectionStyle('color', e.target.value)}
                              />
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="font-size">Font Size</Label>
                              <Input
                                id="font-size"
                                type="number"
                                value={parseInt(sectionStyle.fontSize)}
                                className="col-span-2"
                                onChange={(e) => updateSectionStyle('fontSize', `${e.target.value}px`)}
                              />
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="font-family">Font Family</Label>
                              <Select onValueChange={(value) => updateSectionStyle('fontFamily', value)}>
                                <SelectTrigger id="font-family" className="col-span-2">
                                  <SelectValue placeholder={sectionStyle.fontFamily} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="Arial, sans-serif">Arial</SelectItem>
                                  <SelectItem value="'Times New Roman', serif">Times New Roman</SelectItem>
                                  <SelectItem value="'Courier New', monospace">Courier New</SelectItem>
                                  <SelectItem value="Georgia, serif">Georgia</SelectItem>
                                  <SelectItem value="Verdana, sans-serif">Verdana</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="grid grid-cols-3 items-center gap-4">
                              <Label htmlFor="font-weight">Font Weight</Label>
                              <Select onValueChange={(value) => updateDepartmentStyle('fontWeight', value)}>
                                <SelectTrigger id="font-weight" className="col-span-2">
                                  <SelectValue placeholder={sectionStyle.fontWeight} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="normal">Normal</SelectItem>
                                  <SelectItem value="bold">Bold</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          {/* <Card className="bg-indigo-50 p-6 rounded-lg shadow-lg">
            <CardHeader className="pb-4">
            </CardHeader>
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center space-x-2">
                <label htmlFor="logo-upload" className="cursor-pointer flex items-center">
                  <Upload className="h-6 w-6 text-indigo-600" />
                  <span className="ml-2 text-indigo-600">Upload Logo</span>
                  <input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <div className="flex space-x-2">
                <Button
                  variant={logoPosition === "left" ? "default" : "outline"}
                  size="icon"
                  onClick={() => handleLogoPositionChange("left")}
                >
                  <AlignLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant={logoPosition === "both" ? "default" : "outline"}
                  size="icon"
                  onClick={() => handleLogoPositionChange("both")}
                >
                  <AlignCenter className="h-4 w-4" />
                </Button>
                <Button
                  variant={logoPosition === "right" ? "default" : "outline"}
                  size="icon"
                  onClick={() => handleLogoPositionChange("right")}
                >
                  <AlignRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col space-y-4 mb-6">
              <div className="flex justify-between items-center">
                {!showSignatureInput ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSignatureInput(true)}
                    className="flex items-center"
                  >
                    <Plus className="mr-2 h-4 w-4" /> Add Signature
                  </Button>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Input
                      placeholder="Enter signature"
                      value={signature}
                      onChange={(e) => setSignature(e.target.value)}
                      className="w-64"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowSignatureInput(false)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center">
                {!showContactInputs ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowContactInputs(true)}
                    className="flex items-center"
                  >
                    <Plus className="mr-2 h-4 w-4" /> Add Contact Info
                  </Button>
                ) : (
                  <div className="flex items-center space-x-2">
                    <Input
                      placeholder="Enter address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-64"
                    />
                    <Input
                      placeholder="Enter phone number"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      className="w-48"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowContactInputs(false)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            {showSignatureInput && signature && (
              <div className="text-right mt-2 mb-4 italic text-indigo-700">
                <p>{signature}</p>
              </div>
            )}

            {showContactInputs && (
              <div className="text-right mt-2 mb-4">
                <p className="font-medium text-indigo-600">Address: {address}</p>
                <p className="font-medium text-indigo-600">Phone: {phoneNumber}</p>
              </div>
            )}
          </Card> */}
        </div>
        <div className="overflow-x-auto bg-white rounded-lg shadow">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-200">
                {selectedFilters.years.length > 0 && <th className="p-2">Batch</th>}
                {selectedFilters.degrees.length > 0 && <th className="p-2">Degree</th>}
                {selectedFilters.departments.length > 0 && <th className="p-2">Department</th>}
                {selectedFilters.sections.length > 0 && <th className="p-2">Section</th>}
                {Object.values(selectedFilters.selectedSemesters).some(semesters => semesters.length > 0) && <th className="p-2">Semesters</th>}
                <th className="p-2">Total Count</th>
                {selectedFilters.statuses.map(status => (
                  <th key={status} className="p-2">{status}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableData.map((row, index) => (
                <tr key={index} className={index % 2 === 0 ? "bg-gray-100" : "bg-white"}>
                  {selectedFilters.years.length > 0 && <td className="p-2">{row.batch}</td>}
                  {selectedFilters.degrees.length > 0 && <td className="p-2">{row.degree}</td>}
                  {selectedFilters.departments.length > 0 && <td className="p-2">{row.department}</td>}
                  {selectedFilters.sections.length > 0 && <td className="p-2">{row.section}</td>}
                  {Object.values(selectedFilters.selectedSemesters).some(semesters => semesters.length > 0) &&
                    <td className="p-2">{row.semesters && row.semesters.length > 0 ? row.semesters.join(', ') : 'All'}</td>
                  }
                  <td className="p-2">{row.students.length}</td>
                  {selectedFilters.statuses.map(status => (
                    <td key={status} className="p-2">
                      {getStatusCount(row, status)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div >
  );
};


type VerificationStatus = "register" | "verify" | "confirm";
interface Student {
  verification: VerificationStatus;
  role: { role: string };
  institution: { _id: string };
  degree: string;
  department: string;
}
// Define the valid categories
type Category =
  | "registered"
  | "notRegistered"
  | "verified"
  | "notVerified"
  | "confirmed"
  | "notConfirmed";
interface PrintViewProps {
  students: Student[];
  institutionName: string;
  selectedDepartment: string[];
  selectedDegree: string[];
  selectedYear: string[];
  selectedSection: string[];
  onClose: () => void;
}
export function PlacementReport() {
  const dispatch: AppDispatch = useDispatch();
  const educationInfo = useSelector((state) => state.educationInfo.educationInfo);
  const user = useAppSelector((state) => state.userSignIn.user);
  const placementData = useAppSelector((state) => state.placement.data);
  const [selectedDepartment, setSelectedDepartment] = useState<string[]>([]);
  const [selectedYear, setSelectedYear] = useState<string[]>([]);
  const [selectedDegree, setSelectedDegree] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showPrintView, setShowPrintView] = useState(false);
  const [showFilteredData, setShowFilteredData] = useState(false);
  const [selectAll, setSelectAll] = useState(false);
  const [selectedSection, setSelectedSection] = useState<string[]>([]);
  const [allSectionsSelected, setAllSectionsSelected] = useState(false);
  const [allYearsSelected, setAllYearsSelected] = useState(false);
  const [allDegreesSelected, setAllDegreesSelected] = useState(false);
  const [allDepartmentsSelected, setAllDepartmentsSelected] = useState(false);
  const [availableDegreesForBatch, setAvailableDegreesForBatch] = useState(new Set());
  const [availableDepartmentsForDegree, setAvailableDepartmentsForDegree] = useState(new Set());
  const [availableSectionsForDepartment, setAvailableSectionsForDepartment] = useState(new Set());
  const [selectKey, setSelectKey] = useState(0);
  const [degreeSelectKey, setDegreeSelectKey] = useState(0);
  const [departmentSelectKey, setDepartmentSelectKey] = useState(0);
  const [sectionSelectKey, setSectionSelectKey] = useState(0);
  const [allSemestersSelected, setAllSemestersSelected] = useState({});
  const [printViewData, setPrintViewData] = useState(null);
  const [allDegrees, setAllDegrees] = useState<Set<string>>(new Set());
  const [filteredDegrees, setFilteredDegrees] = useState<Set<string>>(new Set());
  const [allDepartments, setAllDepartments] = useState<Set<string>>(new Set());
  const [filteredDepartments, setFilteredDepartments] = useState<Set<string>>(new Set());
  const [allSections, setAllSections] = useState<Set<string>>(new Set());
  const [filteredSections, setFilteredSections] = useState<Set<string>>(new Set());
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [selectedSemesters, setSelectedSemesters] = useState<string[]>([]);
  const [availableSemesters, setAvailableSemesters] = useState<string[]>([]);
  const [usersData, setUsersData] = useState<Student[]>([]);
  const [reportType, setReportType] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [userDepartment, setUserDepartment] = useState("");
  const [userInstitution, setUserInstitution] = useState({ name: "", id: "" });
  const [statusCounts, setStatusCounts] = useState({
    registered: 0,
    notRegistered: 0,
    verified: 0,
    notVerified: 0,
    confirmed: 0,
    notConfirmed: 0
  });
  const [semesterSelections, setSemesterSelections] = useState({});
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";
  const styles = {
    headerColor: isDarkMode ? "#ffffff" : "#6482AD",
    headerUnderline: isDarkMode ? "#ffffff" : "#405189",
    tableHeaderBg: isDarkMode ? "#1F2937" : "#6482ad",
    cardBg: isDarkMode ? "#374151" : "#ffffff",
    cardShadow: isDarkMode
      ? "0px 4px 8px rgba(255, 255, 255, 0.1)"
      : "0px 4px 8px rgba(0, 0, 0, 0.1)",
    textColor: isDarkMode ? "#E5E7EB" : "#000000",
    inputBorderColor: isDarkMode ? "#6B7280" : "#39aecf",
    tableBorderColor: isDarkMode ? "#6B7280" : "#000000",
    inputBg: isDarkMode ? "#1F2937" : "#ffffff",
    tableCellBg: isDarkMode ? "#374151" : "#ffffff",
    tableRowHoverBg: isDarkMode ? "#4B5563" : "#F3F4F6",
    exportButtonBg: isDarkMode ? "#2563EB" : "#3b82f6",
    mailButtonBg: isDarkMode ? "#a855f7" : "#a855f7",
    buttonText: isDarkMode ? "#ffffff" : "#000000",
  };
  const [categories, setCategories] = useState<Record<Category, boolean>>({
    registered: false,
    notRegistered: false,
    verified: false,
    notVerified: false,
    confirmed: false,
    notConfirmed: false,
    selectAllStudents: false,
    selectAllCoordinators: false,
    selectAllHODs: false,
  });
  useEffect(() => {
    if (reportType === 'gendral' && selectedYear.length > 0) {
      const degreesForBatch = new Set(
        usersData
          .filter(user => selectedYear.includes(user.year.toString()))
          .map(user => user.degree)
      );
      setAvailableDegreesForBatch(degreesForBatch);
      setSelectedDegree([]);
      setSelectedDepartment([]);
      setSelectedSection([]);
    }
  }, [reportType, selectedYear, usersData]);
  useEffect(() => {
    if (reportType === 'gendral' && selectedDegree.length > 0) {
      const departmentsForDegree = new Set(
        usersData
          .filter(user =>
            selectedYear.includes(user.year.toString()) &&
            selectedDegree.includes(user.degree)
          )
          .map(user => user.department)
      );
      setAvailableDepartmentsForDegree(departmentsForDegree);
      setSelectedDepartment([]);
      setSelectedSection([]);
    }
  }, [reportType, selectedYear, selectedDegree, usersData]);
  useEffect(() => {
    if (reportType === 'gendral' && selectedDepartment.length > 0) {
      const sectionsForDepartment = new Set(
        usersData
          .filter(user =>
            selectedYear.includes(user.year.toString()) &&
            selectedDegree.includes(user.degree) &&
            selectedDepartment.includes(user.department)
          )
          .map(user => user.section || "No Section")
      );
      setAvailableSectionsForDepartment(sectionsForDepartment);
      setSelectedSection([]);
    }
  }, [reportType, selectedYear, selectedDegree, selectedDepartment, usersData]);
  useEffect(() => {
    const validationError = validateSelections();
    if (!validationError) {
      const filteredStudents = getFilteredStudents();
      setStatusCounts(calculateCounts(filteredStudents));
    } else {
      setStatusCounts({
        registered: 0,
        notRegistered: 0,
        verified: 0,
        notVerified: 0,
        confirmed: 0,
        notConfirmed: 0
      });
    }
  }, [selectedYear, selectedDegree, selectedDepartment, selectedSection, categories]);
  const [availableFilters, setAvailableFilters] = useState({
    years: new Set<string>(),
    degrees: new Set<string>(),
    departments: new Set<string>(),
    sections: new Set<string>(),
  });
  useEffect(() => {
    if (usersData.length > 0) {
      const years = new Set(usersData.map(user => user.year.toString()));
      const allDegrees = new Set(usersData.map(user => user.degree));
      const departments = new Set(usersData.map(user => user.department));
      const sections = new Set(usersData.map(user => user.section || "No Section"));

      const filteredDegrees = new Set(
        usersData
          .filter(user => selectedYear.length === 0 || selectedYear.includes(user.year.toString()))
          .map(user => user.degree)
      );

      setAvailableFilters({ years, degrees: filteredDegrees, departments, sections });
      setAllDegrees(allDegrees);
      setFilteredDegrees(filteredDegrees);
      setAllDepartments(departments);
      setFilteredDepartments(departments);
      setAllSections(sections);
      setFilteredSections(sections);
    }
  }, [usersData, selectedYear]);


  useEffect(() => {
    if (user) {
      setIsLoading(true);
      Promise.all([
        dispatch(fetchPlacementData()),
        dispatch(fetchUsers()),
        dispatch(fetchAllInstitutions()),
        dispatch(fetchEducationInfo()),
      ])
        .then(([placementResponse, usersResponse, institutionsResponse, educationResponse]) => {
          const allPlacementData = placementResponse.payload as any[];
          const fetchedUsersData = usersResponse.payload as Student[];

          if (user.user && user.user.institution) {
            const userInstitutionId = user.user.institution._id;
            const userInstitutionName = user.user.institution.inst_name;
            setUserInstitution({
              name: userInstitutionName,
              id: userInstitutionId,
            });

            // Set user department if they are a coordinator or HOD
            if (user.user.role.role === "department_placement_coordinator" || user.user.role.role === "hod") {
              setUserDepartment(user.user.department);
            }

            let studentUsers = fetchedUsersData.filter(
              (u) =>
                u.role.role === "student" &&
                u.institution._id === userInstitutionId
            );

            // Filter students based on user role
            if (user.user.role.role === "department_placement_coordinator" || user.user.role.role === "hod") {
              studentUsers = studentUsers.filter(
                (student) => student.department === user.user.department
              );
            }

            setUsersData(studentUsers);

            // Update available filters
            const years = new Set<string>(studentUsers.map((user) => user.year.toString()));
            const degrees = new Set<string>(studentUsers.map((user) => user.degree));
            const departments = new Set<string>(studentUsers.map((user) => user.department));
            setAvailableFilters({
              years,
              degrees,
              departments,
              sections: new Set(),
            });
            setAllDegrees(degrees);
            setFilteredDegrees(degrees);

            let filteredPlacementData = allPlacementData.filter(
              (data: { institution: any }) =>
                data.institution === userInstitutionId
            );

            // Filter placement data based on user role
            if (user.user.role.role === "department_placement_coordinator" || user.user.role.role === "hod") {
              filteredPlacementData = filteredPlacementData.filter(
                (data: { department: any }) =>
                  data.department === user.user.department
              );
            }

            dispatch(setPlacementData(filteredPlacementData));
          }
          setIsLoading(false);
        })
        .catch((error) => {
          console.error("Error fetching data:", error);
          setIsLoading(false);
        });
    }
  }, [user, dispatch]);

  useEffect(() => {
    if (selectedYear.length > 0 && selectedDegree.length > 0) {
      const filteredStudents = usersData.filter(student =>
        selectedYear.includes(student.year.toString()) &&
        selectedDegree.includes(student.degree)
      );
      const availableDepartments = new Set(filteredStudents.map(student => student.department));
      setFilteredDepartments(availableDepartments);
    } else {
      setFilteredDepartments(allDepartments);
    }
    setSelectedDepartment([]);
  }, [selectedYear, selectedDegree, usersData, allDepartments]);
  useEffect(() => {
    if (educationInfo) {
      const initialSemesterSelections = {};
      const initialSelectedSemesters = {};
      educationInfo.forEach(info => {
        if (info.degree && info.semester) {
          initialSemesterSelections[info.degree] = Array(parseInt(info.semester)).fill(false);
          initialSelectedSemesters[info.degree] = [];
        }
      });
      setSemesterSelections(initialSemesterSelections);
      setSelectedSemesters(initialSelectedSemesters);
    }
  }, [educationInfo]);
  useEffect(() => {
    dispatch(fetchEducationInfo());
  }, [dispatch]);
  useEffect(() => {
    if (selectedYear.length > 0 && selectedDegree.length > 0 && selectedDepartment.length > 0) {
      const filteredStudents = usersData.filter(student =>
        selectedYear.includes(student.year.toString()) &&
        selectedDegree.includes(student.degree) &&
        selectedDepartment.includes(student.department)
      );
      const availableSections = new Set(filteredStudents.map(student => student.section || "No Section"));
      setFilteredSections(availableSections);
    } else {
      setFilteredSections(allSections);
    }
    setSelectedSection([]);
  }, [selectedYear, selectedDegree, selectedDepartment, usersData, allSections]);
  useEffect(() => {
    if (selectedDegree.length > 0) {
      const newSelections = {};
      getFilteredEducationInfo().forEach(info => {
        if (!newSelections[info.degree]) {
          newSelections[info.degree] = Array(parseInt(info.semester)).fill(false);
        }
      });
      setSemesterSelections(newSelections);
    } else {
      setSemesterSelections({});
    }
  }, [selectedDegree]);
  useEffect(() => {
    const allYearsSelected = selectedYear.length === availableFilters.years.size;
    const allDegreesSelected = selectedDegree.length === availableFilters.degrees.size;
    const allDepartmentsSelected = selectedDepartment.length === availableFilters.departments.size;

    setSelectAll(allYearsSelected && allDegreesSelected && allDepartmentsSelected);
  }, [selectedYear, selectedDegree, selectedDepartment, availableFilters]);
  useEffect(() => {
    if (selectedDepartment.length > 0) {
      const filteredStudents = usersData.filter(
        (student) =>
          selectedYear.includes(student.year.toString()) &&
          selectedDegree.includes(student.degree) &&
          selectedDepartment.includes(student.department)
      );
      const availableSections = new Set(
        filteredStudents.map((student) => student.section || "No Section")
      );
      setAvailableFilters((prev) => ({
        ...prev,
        sections: availableSections,
      }));
      setSelectedSection([]);
    } else {
      setAvailableFilters((prev) => ({
        ...prev,
        sections: new Set(),
      }));
      setSelectedSection([]);
    }
  }, [selectedDepartment, selectedDegree, selectedYear, usersData]);
  useEffect(() => {
    if (educationInfo && educationInfo.semesters) {
      setAvailableSemesters(educationInfo.semesters);
    }
  }, [educationInfo]);
  useEffect(() => {
    checkAllFiltersDeselected();
  }, [selectedYear, selectedDegree, selectedDepartment, selectedSection, categories, selectedSemesters]);
  const isAnySemesterSelected = () => {
    return Object.values(selectedSemesters).some(semesterArray =>
      Array.isArray(semesterArray) && semesterArray.length > 0
    );
  };
  const checkAllFiltersDeselected = () => {
    const allDeselected =
      selectedYear.length === 0 &&
      selectedDegree.length === 0 &&
      selectedDepartment.length === 0 &&
      selectedSection.length === 0 &&
      Object.values(categories).every(value => !value);
    Object.values(selectedSemesters).every(semesterArray => semesterArray.length === 0);


    if (allDeselected) {
      setShowFilteredData(false);
      setShowTable(false);
    }
  };
  const getAvailableDegrees = () => {
    return Array.from(new Set(usersData.map(student => student.degree)));
  };
  const resetStatusDetails = () => {
    setCategories(prev => ({
      ...prev,
      registered: false,
      notRegistered: false,
      verified: false,
      notVerified: false,
      confirmed: false,
      notConfirmed: false,
      selectAllStudents: false,
      selectAllCoordinators: false,
      selectAllHODs: false
    }));
  };
  const handleYearChange = (year: string) => {
    if (year === "All") {
      setAllYearsSelected(prev => {
        const newAllYearsSelected = !prev;
        const newYears = newAllYearsSelected ? Array.from(availableFilters.years) : [];
        setSelectedYear(newYears);
        if (newYears.length === 0) resetStatusDetails();
        return newAllYearsSelected;
      });
    } else {
      setSelectedYear(prev => {
        const newYears = prev.includes(year)
          ? prev.filter(y => y !== year)
          : [...prev, year];
        const allSelected = newYears.length === availableFilters.years.size;
        setAllYearsSelected(allSelected);
        if (newYears.length === 0) resetStatusDetails();
        return newYears;
      });
    }
    setSelectedDepartment([]);
    setSelectedDegree([]);
    setSelectedSection([]);
    setAllSectionsSelected(false);
    setAllDepartmentsSelected(false);
    setAllDegreesSelected(false);
    setSelectKey(prevKey => prevKey + 1);
    checkAllFiltersDeselected();
  };
  const handleDegreeChange = (degree: string) => {
    if (degree === "All") {
      setAllDegreesSelected(prev => {
        const newAllDegreesSelected = !prev;
        const newDegrees = newAllDegreesSelected ? Array.from(filteredDegrees) : [];
        setSelectedDegree(newDegrees);
        if (newDegrees.length === 0) resetStatusDetails();
        return newAllDegreesSelected;
      });
    } else {
      setSelectedDegree(prev => {
        const newDegrees = prev.includes(degree)
          ? prev.filter(d => d !== degree)
          : [...prev, degree];
        const allSelected = newDegrees.length === filteredDegrees.size;
        setAllDegreesSelected(allSelected);
        if (newDegrees.length === 0) resetStatusDetails();
        return newDegrees;
      });
    }
    setSelectedDepartment([]);
    setSelectedSection([]);
    setAllSectionsSelected(false);
    setAllDepartmentsSelected(false);
    setDegreeSelectKey(prevKey => prevKey + 1);
    checkAllFiltersDeselected();
  };
  const handleDepartmentChange = (dept: string) => {
    if (dept === "All") {
      setAllDepartmentsSelected(prev => {
        const newAllDepartmentsSelected = !prev;
        const newDepts = newAllDepartmentsSelected ? Array.from(filteredDepartments) : [];
        setSelectedDepartment(newDepts);
        if (newDepts.length === 0) resetStatusDetails();
        return newAllDepartmentsSelected;
      });
    } else {
      setSelectedDepartment(prev => {
        const newDepts = prev.includes(dept)
          ? prev.filter(d => d !== dept)
          : [...prev, dept];
        const allSelected = newDepts.length === filteredDepartments.size;
        setAllDepartmentsSelected(allSelected);
        if (newDepts.length === 0) resetStatusDetails();
        return newDepts;
      });
    }
    setSelectedSection([]);
    setAllSectionsSelected(false);
    setDepartmentSelectKey(prevKey => prevKey + 1);
    checkAllFiltersDeselected();
  };
  const handleSectionChange = (section: string) => {
    if (section === "All") {
      setAllSectionsSelected(prev => {
        const newAllSectionsSelected = !prev;
        const newSections = newAllSectionsSelected ? Array.from(filteredSections) : [];
        setSelectedSection(newSections);
        if (newSections.length === 0) resetStatusDetails();
        return newAllSectionsSelected;
      });
    } else {
      setSelectedSection(prev => {
        const newSections = prev.includes(section)
          ? prev.filter(s => s !== section)
          : [...prev, section];
        const allSelected = newSections.length === filteredSections.size;
        setAllSectionsSelected(allSelected);
        if (newSections.length === 0) resetStatusDetails();
        return newSections;
      });
    }
    setSectionSelectKey(prevKey => prevKey + 1);
    checkAllFiltersDeselected();
  };
  const getFilteredEducationInfo = () => {
    if (selectedDegree.length === 0) return [];
    return educationInfo.filter(info => selectedDegree.includes(info.degree));
  };
  const handleCheckboxChange = (category: Category) => {
    setCategories(prev => {
      const newCategories = { ...prev, [category]: !prev[category] };
      // Update "Select All" checkboxes
      if (["registered", "notRegistered"].includes(category)) {
        newCategories.selectAllStudents = newCategories.registered && newCategories.notRegistered;
      } else if (["verified", "notVerified"].includes(category)) {
        newCategories.selectAllCoordinators = newCategories.verified && newCategories.notVerified;
      } else if (["confirmed", "notConfirmed"].includes(category)) {
        newCategories.selectAllHODs = newCategories.confirmed && newCategories.notConfirmed;
      }

      return newCategories;
    });
    checkAllFiltersDeselected();
  };
  const handleSemesterChange = (degree, semesterIndex, isAllSemesters = false) => {
    setSemesterSelections(prev => {
      const currentDegreeSelections = prev[degree] || [];
      let updatedDegreeSelections;

      if (isAllSemesters) {
        const allSelected = !allSemestersSelected[degree];
        updatedDegreeSelections = Array(currentDegreeSelections.length).fill(allSelected);
        setAllSemestersSelected(prevAll => ({ ...prevAll, [degree]: allSelected }));
      } else {
        updatedDegreeSelections = [...currentDegreeSelections];
        updatedDegreeSelections[semesterIndex] = !updatedDegreeSelections[semesterIndex];

        const allSelected = updatedDegreeSelections.every(Boolean);
        setAllSemestersSelected(prevAll => ({ ...prevAll, [degree]: allSelected }));
      }

      setSelectedSemesters(prevSelected => {
        const newSelectedSemesters = { ...prevSelected };
        newSelectedSemesters[degree] = updatedDegreeSelections
          .map((selected, index) => selected ? index + 1 : null)
          .filter(semester => semester !== null);

        return newSelectedSemesters;
      });

      return {
        ...prev,
        [degree]: updatedDegreeSelections
      };
    });
  };
  const isSemesterDisabled = (degree) => {
    return selectedDegree.length > 0 && !selectedDegree.includes(degree);
  };
  const validateSelections = () => {
  };
  // const getFilteredStudents = () => {
  //   const studentsToExport: Student[] = [];

  //   const matchesBasicFilters = (student: Student) => {
  //     return (
  //       (selectedYear.length === 0 || selectedYear.includes(student.year.toString())) &&
  //       (selectedDegree.length === 0 || selectedDegree.includes(student.degree)) &&
  //       (selectedDepartment.length === 0 || selectedDepartment.includes(student.department)) &&
  //       (selectedSection.length === 0 || selectedSection.includes(student.section || "No Section"))
  //     );
  //   };


  const getFilteredStudents = () => {
    const studentsToExport: Student[] = [];

    const matchesBasicFilters = (student: Student) => {
      const departmentMatch = userDepartment ? student.department === userDepartment : true;
      return (
        departmentMatch &&
        (selectedYear.length === 0 || selectedYear.includes(student.year.toString())) &&
        (selectedDegree.length === 0 || selectedDegree.includes(student.degree)) &&
        (selectedDepartment.length === 0 || selectedDepartment.includes(student.department)) &&
        (selectedSection.length === 0 || selectedSection.includes(student.section || "No Section"))
      );
    };

    // Filter students based on basic details
    const basicFilteredStudents = usersData.filter(matchesBasicFilters);

    basicFilteredStudents.forEach((student) => {
      const placementStudent = placementData.find(
        (pStudent) => pStudent.email === student.email
      );

      let status = "Not Registered";
      let semesters = [];
      if (placementStudent) {
        if (placementStudent.verification === "confirm") status = "Confirmed";
        else if (placementStudent.verification === "verify") status = "Verified";
        else if (placementStudent.verification === "register") status = "Registered";

        // Extract semesters from verificationStatus
        if (placementStudent.verificationStatus && Array.isArray(placementStudent.verificationStatus)) {
          semesters = placementStudent.verificationStatus
            .filter(vs => vs && typeof vs === 'object' && 'semester' in vs)
            .map(vs => vs.semester);
        }


      }

      // If no status filters are selected, include all students
      const includeAllStatuses = !Object.values(categories).some(value => value);

      // Check if the student's status matches any of the selected status filters
      const matchesStatusFilter =
        includeAllStatuses ||
        (categories.registered && status === "Registered") ||
        (categories.notRegistered && status === "Not Registered") ||
        (categories.verified && status === "Verified") ||
        (categories.notVerified && status !== "Verified" && status !== "Not Registered") ||
        (categories.confirmed && status === "Confirmed") ||
        (categories.notConfirmed && status !== "Confirmed");

      if (matchesStatusFilter) {
        studentsToExport.push({
          ...student,
          section: student.section || "No Section",
          status: status,
          semesters: semesters,
        });
      }
    });

    return studentsToExport;
  };
  const exportToExcel = async (
    students: any[],
    fileName: string | undefined
  ) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Student Details");
    worksheet.mergeCells("A1:H1");
    worksheet.getCell("A1").value = `${userInstitution.name}`;
    worksheet.getCell("A1").font = { bold: true, size: 14 };
    worksheet.getCell("A1").alignment = {
      horizontal: "center",
      vertical: "middle",
    };
    worksheet.mergeCells("A2:H2");
    worksheet.getCell(
      "A2"
    ).value = `Student Report for ${selectedDepartment.join(
      ", "
    )} - ${selectedDegree.join(", ")} - Batch ${selectedYear.join(", ")} - Section ${selectedSection.join(", ")}`;
    worksheet.getCell("A2").font = {
      bold: true,
      size: 16,
      color: { argb: "FF000000" },
    };
    worksheet.getCell("A2").alignment = {
      horizontal: "center",
      vertical: "middle",
    };
    worksheet.getCell("A2").fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFF5DD7B" },
    };
    const headerRow = worksheet.addRow([
      "S.No",
      "Name",
      "Email",
      "Department",
      "Degree",
      "Year",
      "Section",
      "Status",
    ]);
    headerRow.eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.alignment = { horizontal: "center", vertical: "middle" };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF99B27F" },
      };
      cell.border = {
        top: { style: "thin", color: { argb: "FF000000" } },
        left: { style: "thin", color: { argb: "FF000000" } },
        bottom: { style: "thin", color: { argb: "FF000000" } },
        right: { style: "thin", color: { argb: "FF000000" } },
      };
    });
    worksheet.autoFilter = { from: "A3", to: "H3" };
    students.forEach(
      (
        student: {
          firstName: any;
          email: any;
          department: any;
          degree: any;
          year: any;
          section: any;
          status: any;
        },
        index: number
      ) => {
        const row = worksheet.addRow([
          index + 1,
          student.firstName,
          student.email,
          student.department,
          student.degree,
          student.year,
          student.section, // Make sure this is included
          student.status,
        ]);
        row.eachCell((cell) => {
          cell.alignment = { horizontal: "center", vertical: "middle" };
          cell.fill = {
            type: "pattern",
            pattern: "solid",
            fgColor: { argb: "FFEEEDBE" },
          };
          cell.border = {
            top: { style: "thin", color: { argb: "FF000000" } },
            left: { style: "thin", color: { argb: "FF000000" } },
            bottom: { style: "thin", color: { argb: "FF000000" } },
            right: { style: "thin", color: { argb: "FF000000" } },
          };
        });
      }
    );
    worksheet.columns.forEach((column) => {
      column.width = 30;
    });
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, fileName);
  };
  const handleExport = async () => {

    const studentsToExport = getFilteredStudents();
    const fileName = `${userInstitution.name}_${selectedDepartment.join(
      "-"
    )}_${selectedDegree.join("-")}_${selectedYear.join(
      "-"
    )}_${selectedSection.join("-")}_students_${new Date().toISOString()}.xlsx`;

    await exportToExcel(studentsToExport, fileName);
  };
  const handlePrint = (data) => {
    setPrintViewData(data || getFilteredStudents());
    setShowPrintView(true);
  };
  const calculateCounts = (students) => {
    const counts = {
      registered: 0,
      notRegistered: 0,
      verified: 0,
      notVerified: 0,
      confirmed: 0,
      notConfirmed: 0
    };

    students.forEach(student => {
      const studentStatus = placementData.find(pStudent => pStudent.email === student.email);
      if (!studentStatus) counts.notRegistered++;
      else if (studentStatus.verification === "register") counts.registered++;
      else if (studentStatus.verification === "verify") counts.verified++;
      else if (studentStatus.verification === "confirm") counts.confirmed++;
      else {
        counts.notVerified++;
        counts.notConfirmed++;
      }
    });

    return counts;
  };
  const validateGeneralReportSelections = () => {
    const isAllBasicDetailsSelected =
      selectedYear.length > 0 &&
      selectedDegree.length > 0 &&
      selectedDepartment.length > 0 &&
      selectedSection.length > 0;

    const isAnyStudentStatusSelected =
      categories.registered || categories.notRegistered;

    const missingFields = [];
    if (selectedYear.length === 0) missingFields.push("Batch");
    if (selectedDegree.length === 0) missingFields.push("Degree");
    if (selectedDepartment.length === 0) missingFields.push("Department");
    if (selectedSection.length === 0) missingFields.push("Section");
    if (!isAnyStudentStatusSelected) missingFields.push("Student Status");

    return { isValid: isAllBasicDetailsSelected && isAnyStudentStatusSelected, missingFields };
  };
  // const handleSubmit = () => {
  //   if (reportType === 'gendral') {
  //     const { isValid, missingFields } = validateGeneralReportSelections();
  //     if (!isValid) {
  //       toast({
  //         title: "Incomplete Selection",
  //         description: `Please select all basic details and at least one student status. Missing: ${missingFields.join(", ")}`,
  //         variant: "destructive",
  //       });
  //       return;
  //     }
  //   } else {
  //     // Existing validation for customized report
  //     const isAnyFilterSelected =
  //       selectedYear.length > 0 ||
  //       selectedDegree.length > 0 ||
  //       selectedDepartment.length > 0 ||
  //       selectedSection.length > 0 ||
  //       Object.values(categories).some(value => value) ||
  //       isAnySemesterSelected();

  //     if (!isAnyFilterSelected) {
  //       toast({
  //         title: "No filters selected",
  //         description: "Please select at least one filter before submitting.",
  //         variant: "destructive",
  //       });
  //       setShowFilteredData(false);
  //       setShowTable(false);
  //       return;
  //     }
  //   }

  //   // If validation passes, proceed with existing logic
  //   const filteredStudents = getFilteredStudents();
  //   setFilteredStudents(filteredStudents);
  //   setStatusCounts({
  //     registered: filteredStudents.filter(s => s.status === "Registered").length,
  //     notRegistered: filteredStudents.filter(s => s.status === "Not Registered").length,
  //     verified: filteredStudents.filter(s => s.status === "Verified").length,
  //     notVerified: filteredStudents.filter(s => s.status !== "Verified" && s.status !== "Not Registered").length,
  //     confirmed: filteredStudents.filter(s => s.status === "Confirmed").length,
  //     notConfirmed: filteredStudents.filter(s => s.status !== "Confirmed").length
  //   });
  //   setShowFilteredData(true);
  //   setShowTable(true);
  // };



  const handleSubmit = () => {


    const semestersSelected = isAnySemesterSelected();

    // Check if any filters are selected
    const isAnyFilterSelected =
      selectedYear.length > 0 ||
      selectedDegree.length > 0 ||
      selectedDepartment.length > 0 ||
      selectedSection.length > 0 ||
      Object.values(categories).some(value => value) ||
      semestersSelected;


    if (!isAnyFilterSelected) {
      // If no filters are selected, show a toast message
      toast({
        title: "No filters selected",
        description: "Please select at least one filter before submitting.",
        variant: "destructive",
      });
      setShowFilteredData(false);
      setShowTable(false);
      return;
    }

    // If filters are selected, proceed with the existing logic
    const filteredStudents = getFilteredStudents();

    setFilteredStudents(filteredStudents);
    setStatusCounts({
      registered: filteredStudents.filter(s => s.status === "Registered").length,
      notRegistered: filteredStudents.filter(s => s.status === "Not Registered").length,
      verified: filteredStudents.filter(s => s.status === "Verified").length,
      notVerified: filteredStudents.filter(s => s.status !== "Verified" && s.status !== "Not Registered").length,
      confirmed: filteredStudents.filter(s => s.status === "Confirmed").length,
      notConfirmed: filteredStudents.filter(s => s.status !== "Confirmed").length
    });
    setShowFilteredData(true);
    setShowTable(true);
  };

  const selectedFilters = {
    years: selectedYear,
    degrees: selectedDegree,
    departments: selectedDepartment,
    sections: selectedSection,
    statuses: Object.entries(categories)
      .filter(([key, value]) => value && ['registered', 'notRegistered', 'verified', 'notVerified', 'confirmed', 'notConfirmed'].includes(key))
      .map(([key]) => key)
  };
  const CustomDropdown = ({ label, options, selectedOptions, onChange, allSelected, onSelectAll, disabled = false }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
      const handleClickOutside = (event) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
          setIsOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => {
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }, []);

    const handleOptionChange = (option) => {
      const updatedSelection = selectedOptions.includes(option)
        ? selectedOptions.filter(item => item !== option)
        : [...selectedOptions, option];
      onChange(updatedSelection);
    };

    const getPlaceholderText = () => {
      if (selectedOptions.length > 0) {
        return selectedOptions.join(', ');
      }
      return `Select ${label}`;
    };

    return (
      <div className={`mb-4 relative ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`} ref={dropdownRef}>
        <label className="block mb-2 text-lg font-bold">{label}</label>
        <div
          className={`border border-gray-300 rounded p-2 cursor-pointer bg-white flex justify-between items-center ${disabled ? 'cursor-not-allowed' : ''}`}
          onClick={() => !disabled && setIsOpen(!isOpen)}
        >
          <span>{getPlaceholderText()}</span>
          <ChevronDown className="h-5 w-5 text-gray-400" />
        </div>
        {/* {isOpen && !disabled && (
          <div className="absolute z-10 w-full bg-white border border-gray-300 mt-1 rounded max-h-60 overflow-y-auto">
            <div className="p-2">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => onSelectAll(e.target.checked)}
                  className="mr-2 accent-green-600 cursor-pointer"
                />
                <span className="font-semibold">Select All {label}</span>
              </label>
            </div>
            {options.map((option) => (
              <div key={option} className="p-2">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedOptions.includes(option)}
                    onChange={() => handleOptionChange(option)}
                    className="mr-2 cursor-pointer"
                  />
                  {option}
                </label>
              </div>
            ))}
          </div>
        )} */}


        {isOpen && !disabled && (
          <div className="absolute z-10 w-full bg-white border border-gray-300 mt-1 rounded max-h-60 overflow-y-auto">
            <div className="p-2">
              {/* "Select All" clickable text without hover effect */}
              <span
                className="font-semibold cursor-pointer" // Removed hover effect
                onClick={() => onSelectAll(!allSelected)} // Click to select/deselect all
              >
                Select All {label}
              </span>
            </div>

            {/* Individual options */}
            {options.map((option) => (
              <div
                key={option}
                className="p-2 cursor-pointer hover:bg-gray-100"
                onClick={() => handleOptionChange(option)} // Click to select/deselect individual options
              >
                <label className="flex items-center">
                  {option}
                </label>
              </div>
            ))}
          </div>
        )}

      </div>
    );
  };
  const handleSelectAllStatus = (category) => {
    setCategories(prev => {
      const newCategories = { ...prev };
      if (category === "students") {
        newCategories.registered = !prev.selectAllStudents;
        newCategories.notRegistered = !prev.selectAllStudents;
        newCategories.selectAllStudents = !prev.selectAllStudents;
      } else if (category === "coordinators") {
        newCategories.verified = !prev.selectAllCoordinators;
        newCategories.notVerified = !prev.selectAllCoordinators;
        newCategories.selectAllCoordinators = !prev.selectAllCoordinators;
      } else if (category === "hods") {
        newCategories.confirmed = !prev.selectAllHODs;
        newCategories.notConfirmed = !prev.selectAllHODs;
        newCategories.selectAllHODs = !prev.selectAllHODs;
      }
      return newCategories;
    });
  };
  const handleReportTypeChange = (type) => {
    setReportType(type);
    setShowFilters(true);
    setShowTable(false);

    // Reset all selections when changing report type
    setSelectedYear([]);
    setSelectedDegree([]);
    setSelectedDepartment([]);
    setSelectedSection([]);
    setCategories({
      registered: false,
      notRegistered: false,
      verified: false,
      notVerified: false,
      confirmed: false,
      notConfirmed: false,
      selectAllStudents: false,
      selectAllCoordinators: false,
      selectAllHODs: false,
    });
    setSemesterSelections({});
    setSelectedSemesters({});
    setAllYearsSelected(false);
    setAllDegreesSelected(false);
    setAllDepartmentsSelected(false);
    setAllSectionsSelected(false);
    setAllSemestersSelected({});
  };
  const handleClearAll = () => {
    setSelectedYear([]);
    setSelectedDegree([]);
    setSelectedDepartment([]);
    setSelectedSection([]);
    setCategories({
      registered: false,
      notRegistered: false,
      verified: false,
      notVerified: false,
      confirmed: false,
      notConfirmed: false,
      selectAllStudents: false,
      selectAllCoordinators: false,
      selectAllHODs: false,
    });
    setSemesterSelections({});
    setSelectedSemesters({});
    setAllYearsSelected(false);
    setAllDegreesSelected(false);
    setAllDepartmentsSelected(false);
    setAllSectionsSelected(false);
    setAllSemestersSelected({});
    setShowFilteredData(false);
    setShowTable(false);
  };
  const FilteredDataTable = ({ students, setShowFilteredData, handleExport, handlePrint, selectedFilters }) => {
    const [tableData, setTableData] = useState([]);
    const [selectedStudents, setSelectedStudents] = useState([]);
    const [selectedColumn, setSelectedColumn] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(5);
    const [dialogCurrentPage, setDialogCurrentPage] = useState(1);
    const [dialogItemsPerPage, setDialogItemsPerPage] = useState(5);

    const getStatusString = (verificationStatus) => {
      const statuses = [];
      if (verificationStatus.status === 'Confirmed' || verificationStatus.status === 'Verified' || verificationStatus.status === 'Registered') {
        statuses.push('Registered');
      } else {
        statuses.push('Not Registered');
      }
      if (verificationStatus.status === 'Confirmed' || verificationStatus.status === 'Verified') {
        statuses.push('Verified');
      } else {
        statuses.push('Not Verified');
      }
      if (verificationStatus.status === 'Confirmed') {
        statuses.push('Confirmed');
      } else {
        statuses.push('Not Confirmed');
      }
      return statuses.join(', ');
    };
    const isSemestersSelected = Object.values(selectedSemesters).some(semestersArray =>
      semestersArray && semestersArray.length > 0
    );

    const isStatusSelected = selectedFilters.statuses.length > 0;
    useEffect(() => {
      const processedData = processStudentData(students, selectedFilters, selectedSemesters);
      setTableData(processedData);
    }, [students, selectedFilters, selectedSemesters]);
    const processStudentData = (students, filters, semesterSelections) => {
      const data = {};
      students.forEach(student => {
        const matchesFilters =
          (filters.years.length === 0 || filters.years.includes(student.year.toString())) &&
          (filters.degrees.length === 0 || filters.degrees.includes(student.degree)) &&
          (filters.departments.length === 0 || filters.departments.includes(student.department)) &&
          (filters.sections.length === 0 || filters.sections.includes(student.section || 'N/A'));

        const selectedSemestersForDegree = semesterSelections[student.degree] || [];
        const anySemestersSelected = selectedSemestersForDegree.length > 0;

        const placementStudent = placementData.find(pStudent => pStudent.email === student.email);
        let verificationStatus = [];
        if (placementStudent && placementStudent.verificationStatus) {
          verificationStatus = placementStudent.verificationStatus.map(vs => ({
            semester: vs.semester,
            status: vs.confirmAt ? 'Confirmed' : vs.verifyAt ? 'Verified' : vs.registerAt ? 'Registered' : 'Not Registered'
          }));
        }

        const matchingSemesters = anySemestersSelected
          ? verificationStatus.filter(vs => selectedSemestersForDegree.includes(vs.semester))
          : verificationStatus;

        const matchesSemesters = !anySemestersSelected || matchingSemesters.length > 0;

        if (matchesFilters && matchesSemesters) {
          const key = getFilterKey(student, filters, semesterSelections);

          if (!data[key]) {
            data[key] = {
              batch: student.year,
              degree: student.degree,
              department: student.department,
              section: student.section || 'N/A',
              semesters: new Set(),
              students: []
            };
          }

          matchingSemesters.forEach(vs => data[key].semesters.add(vs.semester));
          data[key].students.push({
            ...student,
            verificationStatus: matchingSemesters
          });
        }
      });

      Object.values(data).forEach(entry => {
        entry.semesters = Array.from(entry.semesters).sort((a, b) => a - b);
      });

      return Object.values(data);
    };

    const getFilterKey = (student, filters, semesterSelections) => {
      const keyParts = [];
      if (filters.years.length > 0) keyParts.push(student.year);
      if (filters.degrees.length > 0) keyParts.push(student.degree);
      if (filters.departments.length > 0) keyParts.push(student.department);
      if (filters.sections.length > 0) keyParts.push(student.section || 'N/A');
      const selectedSemestersForDegree = semesterSelections[student.degree] || [];
      if (selectedSemestersForDegree.length > 0) keyParts.push(selectedSemestersForDegree.join('-'));
      return keyParts.join('-');
    };

    const getSelectedColumns = () => {
      const columns = [];
      if (selectedFilters.years.length > 0) columns.push('Batch');
      if (selectedFilters.degrees.length > 0) columns.push('Degree');
      if (selectedFilters.departments.length > 0) columns.push('Department');
      if (selectedFilters.sections.length > 0) columns.push('Section');

      const hasSemestersSelected = Object.values(selectedSemesters).some(semestersArray =>
        semestersArray && semestersArray.length > 0
      );

      if (hasSemestersSelected) {
        columns.push('Semesters');
      }
      columns.push('Total Count');
      return columns;
    };

    const getStatusColumns = () => {
      const availableStatuses = ['Registered', 'Not Registered', 'Verified', 'Not Verified', 'Confirmed', 'Not Confirmed'];
      const trimmedSelectedStatuses = selectedFilters.statuses.map(status => status.trim().toLowerCase());
      return availableStatuses.filter(status => {
        const normalizedStatus = status.toLowerCase().replace(' ', '');
        return trimmedSelectedStatuses.includes(normalizedStatus);
      });
    };


    const handleViewList = (students, column) => {
      setSelectedStudents(students);
      setSelectedColumn(column);
      setDialogCurrentPage(1);
    };

    const selectedColumns = getSelectedColumns();
    const statusColumns = getStatusColumns();

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentTableData = tableData.slice(indexOfFirstItem, indexOfLastItem);

    const dialogIndexOfLastItem = dialogCurrentPage * dialogItemsPerPage;
    const dialogIndexOfFirstItem = dialogIndexOfLastItem - dialogItemsPerPage;
    const currentDialogData = selectedStudents.slice(dialogIndexOfFirstItem, dialogIndexOfLastItem);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);
    const dialogPaginate = (pageNumber) => setDialogCurrentPage(pageNumber);

    const generatePageSizeOptions = (totalItems) => {
      const options = [5, 10, 20, 50, 100];
      const filteredOptions = options.filter((option) => option < totalItems);
      return Array.from(new Set([...filteredOptions, totalItems]));
    };

    const pageSizeOptions = generatePageSizeOptions(tableData.length);
    const dialogPageSizeOptions = generatePageSizeOptions(selectedStudents.length);

    const handleItemsPerPageChange = (value) => {
      const newItemsPerPage = value === tableData.length.toString() ? tableData.length : Number(value);
      setItemsPerPage(newItemsPerPage);
      setCurrentPage(1);
    };

    const handleDialogItemsPerPageChange = (value) => {
      const newItemsPerPage = value === selectedStudents.length.toString() ? selectedStudents.length : Number(value);
      setDialogItemsPerPage(newItemsPerPage);
      setDialogCurrentPage(1);
    };


    const getSelectedSemesters = (student) => {
      const selectedSemestersForDegree = selectedSemesters[student.degree] || [];
      if (selectedSemestersForDegree.length === 0) return student.verificationStatus;
      return student.verificationStatus.filter(vs =>
        selectedSemestersForDegree.includes(vs.semester)
      );
    };
    return (
      <Card className="bg-gray-100 border-none rounded-lg mt-7">
        <CardContent>
          <div className="overflow-x-auto">
            <table className="table-auto w-full border-collapse  border border-gray-600 mt-7">
              <thead className="text-white" style={{ backgroundColor: "#6482AD", color: "white" }}>
                <tr>
                  {selectedColumns.map(column => (
                    <th key={column} className="px-4 py-2 border border-gray-600 text-center">{column}</th>
                  ))}
                  {statusColumns.map(column => (
                    <th key={column} className="px-4 py-2 border border-gray-600 text-center">{column}</th>
                  ))}
                  <th className="px-4 py-2 border border-gray-600 text-center">View Data</th>
                </tr>
              </thead>
              <tbody>
                {currentTableData.map((row, index) => (
                  <tr key={index} className={index % 2 === 0 ? "bg-white text-gray-800" : "bg-gray-100 text-gray-800"}>
                    {getSelectedColumns().map(column => {
                      if (column === 'Total Count') {
                        return (
                          <td key={column} className="px-4 py-2 border border-gray-600 text-center">
                            {row.students.length}
                          </td>
                        );
                      }
                      if (column === 'Semesters') {
                        return (
                          <td key={column} className="px-4 py-2 border border-gray-600 text-center">
                            {row.semesters.join(', ')}
                          </td>
                        );
                      }
                      return (
                        <td key={column} className="px-4 py-2 border border-gray-600 text-center">
                          {row[column.toLowerCase()]}
                        </td>
                      );
                    })}
                    {statusColumns.map(column => {
                      const normalizedStatus = column.toLowerCase().replace(' ', '');

                      const studentsWithStatus = row.students.filter(student => {
                        const statuses = student.status.split(', ');
                        return statuses.some(status => status.toLowerCase().replace(' ', '') === normalizedStatus);
                      });
                      return (
                        <td key={column} className="px-4 py-2 border border-gray-600">
                          <div className="flex justify-center items-center">
                            <span>{studentsWithStatus.length}</span>
                          </div>
                        </td>
                      );
                    })}
                    <td className="px-4 py-2 border border-gray-600">
                      <div className="flex justify-center items-center h-full">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              onClick={() => handleViewList(row.students)}
                              variant="outline"
                              size="sm"
                              className="w-full max-w-[100px]"
                            >
                              View List
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[80%] max-h-[90vh] overflow-y-auto">
                            <DialogHeader>
                              <div className="flex justify-between items-center w-full">
                                <DialogTitle>{row[selectedColumns[0]?.toLowerCase()]} Student List</DialogTitle>
                                <div className="text-sm font-medium">
                                  Total Count: {selectedStudents.length}
                                </div>
                              </div>
                            </DialogHeader>
                            <Card className="p-4">

                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Degree</TableHead>
                                    <TableHead>Department</TableHead>
                                    <TableHead>Section</TableHead>
                                    {isSemestersSelected && <TableHead>Semesters</TableHead>}
                                    {isStatusSelected && <TableHead>Status</TableHead>}
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {currentDialogData.map((student, index) => (
                                    <TableRow key={index}>
                                      <TableCell>{student.firstName}</TableCell>
                                      <TableCell>{student.email}</TableCell>
                                      <TableCell>{student.degree}</TableCell>
                                      <TableCell>{student.department}</TableCell>
                                      <TableCell>{student.section || 'N/A'}</TableCell>
                                      {isSemestersSelected && (
                                        <TableCell>
                                          {student.verificationStatus.map((vs, i) => (
                                            <div key={i}>
                                              Semester {vs.semester}
                                            </div>
                                          ))}
                                        </TableCell>
                                      )}
                                      {isStatusSelected && <TableCell>{student.status}</TableCell>}
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                              <div className="mt-3">
                                <PaginationWithEllipsis
                                  currentPage={dialogCurrentPage}
                                  totalPages={Math.ceil(selectedStudents.length / dialogItemsPerPage)}
                                  onPageChange={dialogPaginate}
                                  itemsPerPage={dialogItemsPerPage}
                                  onItemsPerPageChange={handleDialogItemsPerPageChange}
                                  pageSizeOptions={dialogPageSizeOptions}
                                  totalItems={selectedStudents.length}
                                />
                              </div>
                              <div className="mt-6 flex flex-wrap justify-center space-y-4 sm:space-y-0 sm:space-x-10">
                                <div className="flex items-center mb-1 w-full sm:w-auto">
                                  <div className="flex items-center">
                                    <ExportButton loading={undefined} handleExport={() => handleExport(selectedStudents)} />
                                  </div>
                                  <div className="ml-2">
                                    <HelpTooltip content="Export the student list to a CSV file." />
                                  </div>
                                </div>
                                <div className="flex items-center mb-1 w-full sm:w-auto">
                                  <div className="flex items-center">
                                    <SetPrintButton loading={undefined} handlePrint={() => handlePrint(selectedStudents)} />
                                  </div>
                                  <div className="ml-2">
                                    <HelpTooltip content="Print the student list or save as PDF." />
                                  </div>
                                </div>
                              </div>
                            </Card>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-3">
            <PaginationWithEllipsis
              currentPage={currentPage}
              totalPages={Math.ceil(tableData.length / itemsPerPage)}
              onPageChange={paginate}
              itemsPerPage={itemsPerPage}
              onItemsPerPageChange={handleItemsPerPageChange}
              pageSizeOptions={pageSizeOptions}
              totalItems={tableData.length}
            />
          </div>
          <div className="mt-6 flex flex-wrap justify-center space-y-4 sm:space-y-0 sm:space-x-10">
            <div className="flex items-center mb-1 w-full sm:w-auto">
              <div className="flex items-center">
                <ExportButton loading={undefined} handleExport={handleExport} />
              </div>
              <div className="ml-2">
                <HelpTooltip content="Export the filtered data summary to a CSV file." />
              </div>
            </div>
            <div className="flex items-center mb-1 w-full sm:w-auto">
              <div className="flex items-center">
                <SetPrintButton loading={undefined} handlePrint={() => handlePrint(currentTableData)} />
              </div>
              <div className="ml-2">
                <HelpTooltip content="Print the filtered data summary or save as PDF." />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <>
      {showPrintView ? (
        <OuterPrintView
          students={printViewData}
          institutionName={userInstitution.name}
          selectedDepartment={selectedDepartment}
          selectedDegree={selectedDegree}
          selectedYear={selectedYear}
          selectedSection={selectedSection}
          onClose={() => setShowPrintView(false)}
          selectedFilters={{
            ...selectedFilters,
            selectedSemesters: selectedSemesters
          }}
          tableData={printViewData}
        />
      ) : (
        <>
          <div className="flex-grow flex justify-center mb-8">
            <h2
              className="scroll-m-20 text-2xl font-semibold tracking-tight text-center p-4 relative"
              style={{
                color: "#6482AD",
                borderBottom: "3px solid #405189",
                letterSpacing: "0.1em",
                textTransform: "uppercase",
              }}
            >
              Placement Registration Report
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
            </h2>
          </div>
          <Card className=" bg-gray-100 shadow-md rounded-lg">
            <CardContent>
              <div className="grid gap-3">
                {/* <h2 className="text-2xl font-semibold text-[#4490db] mt-7 mb-3">Report Type</h2> */}
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-semibold text-[#4490db] mt-7 mb-3">Report Type</h2>
                  <ClearAllButton loading={undefined} handleClearAll={handleClearAll}>
                    Clear All
                  </ClearAllButton>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="gendral-report"
                      name="report-type"
                      value="gendral"
                      checked={reportType === 'gendral'}
                      onChange={() => handleReportTypeChange('gendral')}
                      className="mr-2"
                    />
                    <label htmlFor="gendral-report">Gendral Report</label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="customized-report"
                      name="report-type"
                      value="customized"
                      checked={reportType === 'customized'}
                      onChange={() => handleReportTypeChange('customized')}
                      className="mr-2"
                    />
                    <label htmlFor="customized-report">Customized Report</label>
                  </div>
                </div>
              </div>

              {showFilters && (
                <>
                  <div className="grid gap-3">
                    <h2 className="text-2xl font-semibold text-[#4490db] mt-7 ">Basic Details</h2>
                    {reportType === 'gendral' ? (
                      <div className="space-y-6">
                        <Card>
                          <CardHeader>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-2 gap-4">
                              <CustomDropdown
                                label="Batch"
                                options={Array.from(availableFilters.years)}
                                selectedOptions={selectedYear}
                                onChange={setSelectedYear}
                                allSelected={allYearsSelected}
                                onSelectAll={(checked) => handleYearChange("All")}
                              />
                              <CustomDropdown
                                label="Degree"
                                options={Array.from(availableDegreesForBatch)}
                                selectedOptions={selectedDegree}
                                onChange={setSelectedDegree}
                                allSelected={allDegreesSelected}
                                onSelectAll={(checked) => handleDegreeChange("All")}
                                disabled={selectedYear.length === 0}
                              />
                              <CustomDropdown
                                label="Department"
                                options={Array.from(availableDepartmentsForDegree)}
                                selectedOptions={selectedDepartment}
                                onChange={setSelectedDepartment}
                                allSelected={allDepartmentsSelected}
                                onSelectAll={(checked) => handleDepartmentChange("All")}
                                disabled={selectedDegree.length === 0}
                              />
                              <CustomDropdown
                                label="Section"
                                options={Array.from(availableSectionsForDepartment)}
                                selectedOptions={selectedSection}
                                onChange={setSelectedSection}
                                allSelected={allSectionsSelected}
                                onSelectAll={(checked) => handleSectionChange("All")}
                                disabled={selectedDepartment.length === 0}
                              />
                            </div>
                          </CardContent>
                        </Card>
                        <h2 className="text-2xl font-semibold text-[#4490db] mt-7 mb-3">Status Details</h2>
                        <Card>
                          <CardHeader>
                          </CardHeader>
                          <CardContent>
                            <div className="grid grid-cols-2 gap-4">
                              <CustomDropdown
                                label="Student Status"
                                options={['Registered', 'Not Registered']}
                                selectedOptions={[
                                  ...(categories.registered ? ['Registered'] : []),
                                  ...(categories.notRegistered ? ['Not Registered'] : [])
                                ]}
                                onChange={(selected) => {
                                  setCategories(prev => ({
                                    ...prev,
                                    registered: selected.includes('Registered'),
                                    notRegistered: selected.includes('Not Registered'),
                                    selectAllStudents: selected.length === 2
                                  }));
                                }}
                                allSelected={categories.selectAllStudents}
                                onSelectAll={() => handleSelectAllStatus('students')}
                              />
                              <CustomDropdown
                                label="Coordinator Status"
                                options={['Verified', 'Not Verified']}
                                selectedOptions={[
                                  ...(categories.verified ? ['Verified'] : []),
                                  ...(categories.notVerified ? ['Not Verified'] : [])
                                ]}
                                onChange={(selected) => {
                                  setCategories(prev => ({
                                    ...prev,
                                    verified: selected.includes('Verified'),
                                    notVerified: selected.includes('Not Verified'),
                                    selectAllCoordinators: selected.length === 2
                                  }));
                                }}
                                allSelected={categories.selectAllCoordinators}
                                onSelectAll={() => handleSelectAllStatus('coordinators')}
                              />
                              <CustomDropdown
                                label="HOD Status"
                                options={['Confirmed', 'Not Confirmed']}
                                selectedOptions={[
                                  ...(categories.confirmed ? ['Confirmed'] : []),
                                  ...(categories.notConfirmed ? ['Not Confirmed'] : [])
                                ]}
                                onChange={(selected) => {
                                  setCategories(prev => ({
                                    ...prev,
                                    confirmed: selected.includes('Confirmed'),
                                    notConfirmed: selected.includes('Not Confirmed'),
                                    selectAllHODs: selected.length === 2
                                  }));
                                }}
                                allSelected={categories.selectAllHODs}
                                onSelectAll={() => handleSelectAllStatus('hods')}
                              />
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    ) : (
                      <>
                        {/* Batch selection */}
                        < div className="w-full flex border-b border-gray-300 pb-2">
                          <label htmlFor="batch-filter" className="mb-1 text-lg font-bold">
                            Batch:
                          </label>
                          <div className="flex flex-wrap gap-3 ml-7">
                            {Array.from(availableFilters.years).map((year) => (
                              <div key={year} className="flex items-center">
                                <input
                                  type="checkbox"
                                  id={`year-${year}`}
                                  checked={selectedYear.includes(year)}
                                  onChange={() => handleYearChange(year)}
                                  className="mr-2 cursor-pointer"
                                />
                                <label htmlFor={`year-${year}`}>{year}</label>
                              </div>
                            ))}

                          </div>
                        </div>
                        {/* Degree selection */}
                        <div className="w-full flex border-b border-gray-300 pb-2">
                          <label htmlFor="degree-filter" className="mb-1 text-lg font-bold">
                            Degree:
                          </label>
                          <div className="flex flex-wrap gap-3 ml-7">
                            {Array.from(allDegrees).map((degree) => (
                              <div key={degree} className="flex items-center">
                                <input
                                  type="checkbox"
                                  id={`degree-${degree}`}
                                  checked={selectedDegree.includes(degree)}
                                  onChange={() => handleDegreeChange(degree)}
                                  className="mr-2 cursor-pointer"
                                  disabled={!filteredDegrees.has(degree)}
                                />
                                <label
                                  htmlFor={`degree-${degree}`}
                                  className={!filteredDegrees.has(degree) ? "text-gray-400" : ""}
                                >
                                  {degree}
                                </label>
                              </div>
                            ))}

                          </div>
                        </div>
                        <div className=""></div>
                        <div className="w-full flex border-b border-gray-300 pb-2">
                          <label className="mb-2 text-lg font-bold">Semester:</label>
                          <div className="flex flex-wrap gap-6 ml-7">
                            {educationInfo && getAvailableDegrees().map(degree => {
                              const info = educationInfo.find(info => info.degree === degree);
                              if (!info) return null;
                              const isDisabled = isSemesterDisabled(degree);
                              return (
                                <div key={degree} className="mb-4">
                                  <p className="mb-2">{degree}</p>
                                  <div className="flex flex-wrap gap-2">
                                    {Array.from({ length: parseInt(info.semester) }, (_, i) => (
                                      <div key={`${degree}-${i + 1}`} className="flex items-center">
                                        <input
                                          type="checkbox"
                                          id={`semester-${degree}-${i + 1}`}
                                          checked={semesterSelections[degree]?.[i] || false}
                                          onChange={() => handleSemesterChange(degree, i)}
                                          className="mr-1 cursor-pointer"
                                          disabled={isDisabled}
                                        />
                                        <label
                                          htmlFor={`semester-${degree}-${i + 1}`}
                                          className={`text-sm ${isDisabled ? 'text-gray-400' : ''}`}
                                        >
                                          {i + 1}
                                        </label>
                                      </div>
                                    ))}

                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        {/* Department selection */}
                        <div className="w-full flex border-b border-gray-300 pb-2">
                          <label htmlFor="department-filter" className="mb-1 text-lg font-bold">
                            Department:
                          </label>
                          <div className="flex flex-wrap gap-3 ml-7">
                            {Array.from(allDepartments).map((dept) => (
                              <div key={dept} className="flex items-center">
                                <input
                                  disabled={selectedDegree.length === 0}
                                  type="checkbox"
                                  id={`department-${dept}`}
                                  checked={selectedDepartment.includes(dept)}
                                  onChange={() => handleDepartmentChange(dept)}
                                  className="mr-2 cursor-pointer"
                                  disabled={!filteredDepartments.has(dept)}
                                />
                                <label
                                  htmlFor={`department-${dept}`}
                                  className={!filteredDepartments.has(dept) ? "text-gray-400" : ""}
                                >
                                  {dept}
                                </label>
                              </div>
                            ))}

                          </div>
                        </div>
                        {/* Section selection */}
                        <div className="w-full flex border-b border-gray-300 pb-2 ">
                          <label htmlFor="section-filter" className="mb-1 text-lg font-bold">
                            Section:
                          </label>
                          <div className="flex flex-wrap gap-3 ml-7">
                            {Array.from(allSections).map((section) => (
                              <div key={section} className="flex items-center">
                                <input
                                  disabled={selectedDepartment.length === 0}
                                  type="checkbox"
                                  id={`section-${section}`}
                                  checked={selectedSection.includes(section)}
                                  onChange={() => handleSectionChange(section)}
                                  className="mr-2 cursor-pointer"
                                  disabled={!filteredSections.has(section)}
                                />
                                <label
                                  htmlFor={`section-${section}`}
                                  className={!filteredSections.has(section) ? "text-gray-400" : ""}
                                >
                                  {section}
                                </label>
                              </div>
                            ))}

                          </div>
                        </div>
                        <h2 className="text-2xl font-semibold text-[#4490db] mt-7">Status Details</h2>
                        <div className="grid gap-6 mb-6">
                          <div className="w-full flex border-b border-gray-300 pb-2">
                            <label className="mb-1 text-lg font-bold">Student:</label>
                            <div className="flex flex-wrap gap-3 ml-7">
                              <div className="flex items-center">
                                <input
                                  type="checkbox"
                                  id="student-registered"
                                  checked={categories.registered}
                                  onChange={() => handleCheckboxChange("registered")}
                                  className="mr-2 cursor-pointer"
                                />
                                <label htmlFor="student-registered">Registered</label>
                              </div>
                              <div className="flex items-center">
                                <input
                                  type="checkbox"
                                  id="student-not-registered"
                                  checked={categories.notRegistered}
                                  onChange={() => handleCheckboxChange("notRegistered")}
                                  className="mr-2 cursor-pointer"
                                />
                                <label htmlFor="student-not-registered">Not Registered</label>
                              </div>

                            </div>
                          </div>
                          {/* Department Coordinator Status */}
                          <div className="w-full flex border-b border-gray-300 pb-2">
                            <label className="mb-1 text-lg font-bold">Department Coordinator:</label>
                            <div className="flex flex-wrap gap-3 ml-7">
                              <div className="flex items-center">
                                <input
                                  type="checkbox"
                                  id="coordinator-verified"
                                  checked={categories.verified}
                                  onChange={() => handleCheckboxChange("verified")}
                                  className="mr-2 cursor-pointer"
                                />
                                <label htmlFor="coordinator-verified">Verified</label>
                              </div>
                              <div className="flex items-center">
                                <input
                                  type="checkbox"
                                  id="coordinator-not-verified"
                                  checked={categories.notVerified}
                                  onChange={() => handleCheckboxChange("notVerified")}
                                  className="mr-2 cursor-pointer"
                                />
                                <label htmlFor="coordinator-not-verified">Not Verified</label>
                              </div>

                            </div>
                          </div>
                          {/* HOD Status */}
                          <div className="w-full flex border-b border-gray-300 pb-2">
                            <label className="mb-1 text-md font-bold">HOD:</label>
                            <div className="flex flex-wrap gap-3 ml-7">
                              <div className="flex items-center">
                                <input
                                  type="checkbox"
                                  id="hod-confirmed"
                                  checked={categories.confirmed}
                                  onChange={() => handleCheckboxChange("confirmed")}
                                  className="mr-2 cursor-pointer"
                                />
                                <label htmlFor="hod-confirmed">Confirmed</label>
                              </div>
                              <div className="flex items-center">
                                <input
                                  type="checkbox"
                                  id="hod-not-confirmed"
                                  checked={categories.notConfirmed}
                                  onChange={() => handleCheckboxChange("notConfirmed")}
                                  className="mr-2 cursor-pointer"
                                />
                                <label htmlFor="hod-not-confirmed">Not Confirmed</label>
                              </div>

                            </div>
                          </div>
                        </div>
                      </>
                    )}

                  </div>
                  <div className="flex justify-between items-center mt-2 mb-6">
                    <div className="ml-auto">
                      <SubmitButton handleSubmit={handleSubmit} loading={undefined} />
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
          {showTable && (
            <FilteredDataTable
              students={filteredStudents}
              setShowFilteredData={setShowFilteredData}
              handleExport={handleExport}
              handlePrint={handlePrint}
              selectedFilters={selectedFilters}
            />
          )}
        </>
      )}
    </>
  );
}


export default PlacementReport;

