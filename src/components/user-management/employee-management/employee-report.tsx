"use client";
import ExportButton from "@/components/common/export";
import PrintButton from "@/components/common/print";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchUsers } from "@/redux/slice/addUser/adduser";
import { fetchPlacementData } from "@/redux/slice/placementRegistration/placementRegistration";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { CheckIcon, ChevronDownIcon, X } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { useCookies } from "react-cookie";
import { toast } from "@/components/ui/use-toast";
import RequiredTooltip from "@/components/common/requiredTooltip";
import HelpTooltip from "@/components/common/helpTooltip";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import BackButton from "@/components/common/backButton";
import SetPrintButton from "@/components/common/setPrint";

interface Employee {
  firstName: string;
  email: string;
  degree: string;
  department: string;
  designation: string;
  gender: string;
  level: string;
}

interface PrintViewProps {
  employees: Employee[];
  institutionName: string;
  selectedDepartments: string[];
  selectedDesignations: string[];
  onClose: () => void;
}


const PrintView: React.FC<PrintViewProps> = ({
  employees,
  institutionName,
  selectedDepartments,
  selectedDesignations,
  onClose,
}) => {
  const [filteredEmployees, setFilteredEmployees] = useState<Employee[]>(employees);
  const [currentPage, setCurrentPage] = useState(1);
  const [employeesPerPage, setEmployeesPerPage] = useState<number | 'All'>(5);
  const [nameFilter, setNameFilter] = useState('');
  const [degreeFilter, setDegreeFilter] = useState<string[]>([]);
  const [departmentFilter, setDepartmentFilter] = useState<string[]>([]);
  const [designationFilter, setDesignationFilter] = useState<string[]>([]);
  const [genderFilter, setGenderFilter] = useState<string[]>([]);
  const [levelFilter, setLevelFilter] = useState<string[]>([]);
  const [currentDepartments, setCurrentDepartments] = useState<string[]>(selectedDepartments);
  const [currentDesignations, setCurrentDesignations] = useState<string[]>(selectedDesignations);


  useEffect(() => {
    let result = employees;

    if (nameFilter) {
      result = result.filter(employee =>
        employee.firstName.toLowerCase().includes(nameFilter.toLowerCase())
      );
    }

    if (degreeFilter.length > 0 && !degreeFilter.includes('All')) {
      result = result.filter(employee =>
        degreeFilter.includes(employee.degree)
      );
    }

    if (departmentFilter.length > 0 && !departmentFilter.includes('All')) {
      result = result.filter(employee =>
        departmentFilter.includes(employee.department)
      );
    }

    if (designationFilter.length > 0 && !designationFilter.includes('All')) {
      result = result.filter(employee =>
        designationFilter.includes(employee.designation)
      );
    }

    if (genderFilter.length > 0 && !genderFilter.includes('All')) {
      result = result.filter(employee =>
        genderFilter.includes(employee.gender)
      );
    }

    if (levelFilter.length > 0 && !levelFilter.includes('All')) {
      result = result.filter(employee =>
        levelFilter.includes(employee.level)
      );
    }

    setFilteredEmployees(result);
    setCurrentPage(1);
    // Update current departments and designations based on filters
    setCurrentDepartments(
      departmentFilter.length > 0 && !departmentFilter.includes('All')
        ? departmentFilter
        : Array.from(new Set(result.map(e => e.department)))
    );
    setCurrentDesignations(
      designationFilter.length > 0 && !designationFilter.includes('All')
        ? designationFilter
        : Array.from(new Set(result.map(e => e.designation)))
    );
  }, [nameFilter, degreeFilter, departmentFilter, designationFilter, genderFilter, levelFilter, employees]);

  // const handlePrint = () => {
  //   window.print();
  // };

  const handleFilterChange = (filterType: string, value: string) => {
    const setFilter = {
      degree: setDegreeFilter,
      department: setDepartmentFilter,
      designation: setDesignationFilter,
      gender: setGenderFilter,
      level: setLevelFilter,
    }[filterType];

    setFilter(prev => {
      if (value === 'All') return ['All'];
      const newFilter = prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value];
      return newFilter.filter(item => item !== 'All');
    });
  };

  const removeFilter = (filterType: string, value: string) => {
    const setFilter = {
      degree: setDegreeFilter,
      department: setDepartmentFilter,
      designation: setDesignationFilter,
      gender: setGenderFilter,
      level: setLevelFilter,
    }[filterType];

    setFilter(prev => prev.filter(item => item !== value));
  };

  const indexOfLastEmployee = employeesPerPage === 'All' ? filteredEmployees.length : currentPage * Number(employeesPerPage);
  const indexOfFirstEmployee = employeesPerPage === 'All' ? 0 : indexOfLastEmployee - Number(employeesPerPage);
  const currentEmployees = filteredEmployees.slice(indexOfFirstEmployee, indexOfLastEmployee);

  const getBadgeColor = (filterType: string) => {
    switch (filterType) {
      case 'degree':
        return 'bg-purple-100 text-purple-600';
      case 'department':
        return 'bg-blue-100 text-blue-600';
      case 'designation':
        return 'bg-green-100 text-green-600';
      case 'gender':
        return 'bg-pink-100 text-pink-600';
      case 'level':
        return 'bg-yellow-100 text-yellow-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '', 'height=800,width=1200');
    let content = '';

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
        h1, h2 {
          text-align: center;
          color: #003366;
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
        tbody tr:nth-child(odd) {
          background-color: #f9f9f9;
        }
        tbody tr:nth-child(even) {
          background-color: #fff;
        }
      </style>
    `;

    content += `
      <div class="print-content">
        <h1>Employee Report</h1>
        <h2>${institutionName}</h2>
        <p><strong>Departments:</strong> ${currentDepartments.join(', ')}</p>
        <p><strong>Designations:</strong> ${currentDesignations.join(', ')}</p>
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Degree</th>
              <th>Department</th>
              <th>Designation</th>
              <th>Gender</th>
              <th>Level</th>
            </tr>
          </thead>
          <tbody>
            ${filteredEmployees.slice(0, employeesPerPage === 'All' ? filteredEmployees.length : employeesPerPage).map((employee) => `
              <tr>
                <td>${employee.firstName}</td>
                <td>${employee.email}</td>
                <td>${employee.degree}</td>
                <td>${employee.department}</td>
                <td>${employee.designation}</td>
                <td>${employee.gender}</td>
                <td>${employee.level}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <div style="page-break-after: always;"></div>
    `;

    const totalPages = employeesPerPage === 'All' ? 1 : Math.ceil(filteredEmployees.length / employeesPerPage);

    for (let page = 1; page < totalPages; page++) {
      const indexOfLastEmployeePage = (page + 1) * (employeesPerPage === 'All' ? filteredEmployees.length : employeesPerPage);
      const indexOfFirstEmployeePage = indexOfLastEmployeePage - (employeesPerPage === 'All' ? filteredEmployees.length : employeesPerPage);
      const currentEmployeesPage = filteredEmployees.slice(indexOfFirstEmployeePage, indexOfLastEmployeePage);

      content += `
        <div class="print-content" style="page-break-after: always;">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Degree</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Gender</th>
                <th>Level</th>
              </tr>
            </thead>
            <tbody>
              ${currentEmployeesPage.map((employee) => `
                <tr>
                  <td>${employee.firstName}</td>
                  <td>${employee.email}</td>
                  <td>${employee.degree}</td>
                  <td>${employee.department}</td>
                  <td>${employee.designation}</td>
                  <td>${employee.gender}</td>
                  <td>${employee.level}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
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





  return (
    <div className="fixed inset-0 bg-white z-50 overflow-auto p-8">

      <div className="print:hidden mb-4 flex justify-between">
        <BackButton loading={undefined} handleBack={onClose} />
        <PrintButton loading={undefined} handlePrint={handlePrint} />
      </div>
      <h1 className="text-2xl font-bold mb-4" >Employee Report</h1>
      <h2 className="text-xl font-semibold mb-2">{institutionName}</h2>
      <p><strong>Departments:</strong> {currentDepartments.join(', ')}</p>
      <p><strong>Designations:</strong> {currentDesignations.join(', ')}</p>

      <div className="print:hidden my-4 flex space-x-4 flex-wrap">
        {['degree', 'department', 'designation', 'gender', 'level'].map((filterType) => (
          <div key={filterType} className="flex flex-col mb-2">
            <label htmlFor={`${filterType}-filter`} className="mb-1 text-sm font-medium capitalize">{filterType}:</label>
            <Select onValueChange={(value) => handleFilterChange(filterType, value)}>
              <SelectTrigger id={`${filterType}-filter`} className="w-[180px]">
                <SelectValue placeholder={`Filter by ${filterType}`} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                {Array.from(new Set(employees.map(e => e[filterType as keyof Employee]))).map(value => (
                  <SelectItem key={value} value={value}>
                    {value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}

        <div className="flex flex-col mb-2">
          <label htmlFor="employees-per-page" className="mb-1 text-sm font-medium">Employees per page:</label>
          <Select
            onValueChange={(value) => {
              setEmployeesPerPage(value === 'All' ? 'All' : parseInt(value, 10));
              setCurrentPage(1);
            }}
            value={employeesPerPage.toString()}
          >
            <SelectTrigger id="employees-per-page" className="w-[100px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All</SelectItem>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="15">15</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="print:hidden flex flex-wrap gap-2 mt-3">
        {['degree', 'department', 'designation', 'gender', 'level'].map((filterType) => (
          React.createElement(React.Fragment, { key: filterType },
            {
              degree: degreeFilter,
              department: departmentFilter,
              designation: designationFilter,
              gender: genderFilter,
              level: levelFilter,
            }[filterType].map((value) => (
              <Badge
                key={`${filterType}-${value}`}
                variant="secondary"
                // className="flex items-center bg-blue-100 text-blue-600"
                className={`flex items-center ${getBadgeColor(filterType)}`}
              >
                {value}
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-2 p-0"
                  onClick={() => removeFilter(filterType, value)}
                >
                  {/* <X className="h-4 w-4 text-blue-600" /> */}
                  <X className={`h-4 w-4 ${getBadgeColor(filterType).split(' ')[1]}`} />
                </Button>
              </Badge>
            ))
          )
        ))}
      </div>

      <table className="min-w-full border-collapse border border-gray-200 mt-4">
        <thead>
          <tr>
            <th className="border border-gray-300 px-4 py-2">Name</th>
            <th className="border border-gray-300 px-4 py-2">Email</th>
            <th className="border border-gray-300 px-4 py-2">Degree</th>
            <th className="border border-gray-300 px-4 py-2">Department</th>
            <th className="border border-gray-300 px-4 py-2">Designation</th>
            <th className="border border-gray-300 px-4 py-2">Gender</th>
            <th className="border border-gray-300 px-4 py-2">Level</th>
          </tr>
        </thead>
        <tbody>
          {currentEmployees.map((employee, index) => (
            <tr key={employee.id}>
              <td className="border border-gray-300 px-4 py-2">{employee.firstName}</td>
              <td className="border border-gray-300 px-4 py-2">{employee.email}</td>
              <td className="border border-gray-300 px-4 py-2">{employee.degree}</td>
              <td className="border border-gray-300 px-4 py-2">{employee.department}</td>
              <td className="border border-gray-300 px-4 py-2">{employee.designation}</td>
              <td className="border border-gray-300 px-4 py-2">{employee.gender}</td>
              <td className="border border-gray-300 px-4 py-2">{employee.level}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {
        employeesPerPage !== 'All' && (
          <div className="print:hidden mt-4 flex justify-center">
            {Array.from({ length: Math.ceil(filteredEmployees.length / Number(employeesPerPage)) }, (_, index) => (
              <Button
                key={index}
                onClick={() => setCurrentPage(index + 1)}
                variant={currentPage === index + 1 ? 'default' : 'outline'}
                className="mx-1"
              >
                {index + 1}
              </Button>
            ))}
          </div>
        )
      }
    </div >
  );
};

const EmployeeReport = () => {
  const dispatch = useAppDispatch();
  const users = useAppSelector((state) => state.userAccess.users);
  const loggedInUser = useAppSelector((state) => state.userSignIn.user);
  const [cookies] = useCookies(["token"]);
  // const [selectedDegrees, setSelectedDegrees] = useState<string[]>([]);
  // const [selectedDepartments, setSelectedDepartments] = useState<string[]>([]);
  const [selectedDegrees, setSelectedDegrees] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [isEmailDropdownEnabled, setIsEmailDropdownEnabled] = useState(false);

  const [selectedDesignations, setSelectedDesignations] = useState<string[]>(
    []
  );
  const [selectedGenders, setSelectedGenders] = useState<string[]>([]);
  const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
  const [placementData, setPlacementData] = useState<any[]>([]);
  const [isPrintViewVisible, setIsPrintViewVisible] = useState(false);

  const [selectedLevelTwoEmails, setSelectedLevelTwoEmails] = useState<string[]>([]);
  const [selectedLevelOneEmails, setSelectedLevelOneEmails] = useState<string[]>([]);
  const [employeesWithLevel, setEmployeesWithLevel] = useState([]);

  const degrees = [
    ...new Set(users.map((user) => user.degree).filter(Boolean)),
  ];
  const departments = [
    ...new Set(users.map((user) => user.department).filter(Boolean)),
  ];
  const designations = [
    ...new Set(users.map((user) => user.designation).filter(Boolean)),
  ];
  const genders = [
    ...new Set(users.map((user) => user.gender).filter(Boolean)),
  ];

  const filteredUsers = users.filter((user) => {
    return (
      user.role?.role !== "student" &&
      user.institution?._id === loggedInUser?.user?.institution?._id &&
      (!selectedDegrees.length || selectedDegrees.includes(user.degree)) &&
      (!selectedDepartments.length ||
        selectedDepartments.includes(user.department)) &&
      (!selectedDesignations.length ||
        selectedDesignations.includes(user.designation)) &&
      (!selectedGenders.length || selectedGenders.includes(user.gender))
    );
  });

  const filteredEmails = [
    ...new Set(filteredUsers.map((user) => user.email).filter(Boolean)),
  ];

  const handleEmailSelection = (email) => {
    setSelectedEmails((prevEmails) => {
      const newEmails = prevEmails.includes(email)
        ? prevEmails.filter((e) => e !== email)
        : [...prevEmails, email];

      // Update level emails based on all selected emails
      updateLevelEmails(newEmails);

      return newEmails;
    });
  };

  const updateLevelEmails = (selectedEmails) => {
    const newLevelTwoEmails = [];
    const newLevelOneEmails = [];

    selectedEmails.forEach((email) => {
      const placement = placementData.find(
        (p) => p.levelOne === email || p.levelTwo === email
      );
      if (placement) {
        if (placement.levelTwo === email) {
          newLevelTwoEmails.push(email);
        } else if (placement.levelOne === email) {
          newLevelOneEmails.push(email);
        }
      }
    });
  };

  const handleLevelEmailSelection = (
    email: string,
    level: "levelTwo" | "levelOne"
  ) => {
    if (level === "levelTwo") {
      setSelectedLevelTwoEmails((prev) =>
        prev.includes(email)
          ? prev.filter((e) => e !== email)
          : [...prev, email]
      );
    } else {
      setSelectedLevelOneEmails((prev) =>
        prev.includes(email)
          ? prev.filter((e) => e !== email)
          : [...prev, email]
      );
    }
  };

  const checkMissingFields = () => {
    const missingFields = [];
    if (selectedDegrees.length === 0) missingFields.push("degree");
    if (selectedDepartments.length === 0) missingFields.push("department");
    if (selectedDesignations.length === 0) missingFields.push("designation");
    if (selectedGenders.length === 0) missingFields.push("gender");

    const emailsSelected = selectedEmails.length > 0;
    const levelTwoSelected = selectedLevelTwoEmails.length > 0;
    const levelOneSelected = selectedLevelOneEmails.length > 0;

    if (!emailsSelected && !levelTwoSelected && !levelOneSelected) {
      missingFields.push("email");
    }

    // if (emailsSelected && !levelTwoSelected && !levelOneSelected) {
    //   missingFields.push("level");
    // }

    return missingFields;
  };

  useEffect(() => {
    setIsEmailDropdownEnabled(
      selectedDegrees.length > 0 && selectedDepartments.length > 0
    );
  }, [selectedDegrees, selectedDepartments]);

  useEffect(() => {
    if (!cookies.token) {
      dispatch(resetSignIn());
    } else {
      dispatch(userVerify({ token: cookies.token }));
    }
  }, [cookies.token, dispatch]);

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  useEffect(() => {
    if (loggedInUser) {
      dispatch(fetchPlacementData())
        .then((response) => {
          const allPlacementData = response.payload;
          const userInstitutionId = loggedInUser.user.institution._id;

          const filteredPlacementData = allPlacementData.filter(
            (placement) => placement.institution === userInstitutionId
          );

          setPlacementData(filteredPlacementData);

          // Extract levelTwo and levelOne values
          const levelTwoValues = new Set(
            filteredPlacementData
              .map((placement) => placement.levelTwo)
              .filter(Boolean)
          );
          const levelOneValues = new Set(
            filteredPlacementData
              .map((placement) => placement.levelOne)
              .filter(Boolean)
          );
        })
        .catch((error) =>
          console.error("Error fetching placement data:", error)
        );
    }
  }, [loggedInUser, dispatch, cookies.token]);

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
      setSelectedItems(options); // Select all
    }
  };

  const isSelectedAll = (options: string[], selectedItems: string[]) =>
    selectedItems.length === options.length;
  const renderSelectedItems = (selectedItems, allItems, dropdownName) => {
    if (selectedItems.length === 0) {
      switch (dropdownName) {
        case "degrees":
          return "Select Degrees";
        case "departments":
          return "Select Departments";
        case "designations":
          return "Select Designations";
        case "genders":
          return "Select Genders";
        case "emails":
          return "Select Emails";
        default:
          return "Select options";
      }
    }
    if (selectedItems.length === 1) return selectedItems[0];
    if (selectedItems.length === allItems.length) return "All selected";
    return `${selectedItems.length} selected`;
  };

  const getLevelForEmail = (email) => {
    const placement = placementData.find(
      (p) => p.levelOne === email || p.levelTwo === email
    );
    if (placement) {
      return placement.levelTwo === email ? "levelTwo" : "levelOne";
    }
    return null;
  };

  const levelTwoEmails = selectedEmails.filter(
    (email) => getLevelForEmail(email) === "levelTwo"
  );
  const levelOneEmails = selectedEmails.filter(
    (email) => getLevelForEmail(email) === "levelOne"
  );

  const handleExport = async () => {
    const missingFields = checkMissingFields();
    if (missingFields.length > 0) {
      let description = `Please select at least one ${missingFields.join(
        ", "
      )}.`;
      if (missingFields.includes("level")) {
        description =
          "Please select at least one Level Two or Level One email.";
      }
      toast({
        title: "Error",
        description: description,
        variant: "destructive",
      });
      return;
    }
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Employee Report");

    // Add institution name
    worksheet.mergeCells("A1:G1");
    worksheet.getCell("A1").value =
      loggedInUser?.user?.institution?.inst_name || "Institution Name";
    worksheet.getCell("A1").font = { bold: true, size: 14 };
    worksheet.getCell("A1").alignment = {
      horizontal: "center",
      vertical: "middle",
    };

    // Add report title
    worksheet.mergeCells("A2:G2");
    worksheet.getCell("A2").value = "Employee Report";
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

    // Add headers
    const headerRow = worksheet.addRow([
      "Name",
      "Email",
      "Degree",
      "Department",
      "Designation",
      "Gender",
      "Level",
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

    // Add data rows
    filteredUsers.forEach((user, index) => {
      if (
        selectedEmails.includes(user.email) ||
        selectedLevelTwoEmails.includes(user.email) ||
        selectedLevelOneEmails.includes(user.email)
      ) {
        let level = "No Level";
        if (selectedLevelTwoEmails.includes(user.email)) {
          level = "Level Two";
        } else if (selectedLevelOneEmails.includes(user.email)) {
          level = "Level One";
        }

        const row = worksheet.addRow([
          user.firstName,
          user.email,
          user.degree,
          user.department,
          user.designation,
          user.gender,
          level,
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
    });

    // Set column widths
    worksheet.columns.forEach((column, index) => {
      let maxLength = 0;
      column.eachCell({ includeEmpty: true }, (cell) => {
        maxLength = Math.max(
          maxLength,
          cell.value ? cell.value.toString().length : 0
        );
      });
      column.width = Math.min(maxLength + 2, 30);
    });

    // Generate and save the file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, `EmployeeReport_${new Date().toISOString()}.xlsx`);
  };

  const printRef = useRef();

  // const handlePrint = () => {
  //   const missingFields = checkMissingFields();
  //   if (missingFields.length > 0) {
  //     let description = `Please select at least one ${missingFields.join(
  //       ", "
  //     )}.`;
  //     if (missingFields.includes("level")) {
  //       description =
  //         "Please select at least one Level Two or Level One email.";
  //     }
  //     toast({
  //       title: "Error",
  //       description: description,
  //       variant: "destructive",
  //     });
  //     return;
  //   }

  //   const printContent = generatePrintContent();

  //   // Create a hidden iframe for printing
  //   const iframe = document.createElement("iframe");
  //   iframe.style.display = "none";
  //   document.body.appendChild(iframe);

  //   // Write the print content to the iframe and print it
  //   iframe.contentDocument.write(printContent);
  //   iframe.contentDocument.close();
  //   iframe.contentWindow.print();

  //   // Remove the iframe after printing
  //   setTimeout(() => {
  //     document.body.removeChild(iframe);
  //   }, 100);
  // };


  const handlePrint = () => {
    const missingFields = checkMissingFields();


    if (missingFields.length > 0) {
      let description = `Please select at least one ${missingFields.join(", ")}.`;
      if (missingFields.includes("level")) {
        description = "Please select at least one Level Two or Level One email.";
      }
      toast({
        title: "Error",
        description: description,
        variant: "destructive",
      });
      return;
    }

    const employeesWithLevel = filteredUsers
      .filter(user =>
        selectedEmails.includes(user.email) ||
        selectedLevelTwoEmails.includes(user.email) ||
        selectedLevelOneEmails.includes(user.email)
      )
      .map(user => ({
        ...user,
        level: selectedLevelTwoEmails.includes(user.email) ? "Level Two" :
          selectedLevelOneEmails.includes(user.email) ? "Level One" : "No Level"
      }));

    setEmployeesWithLevel(employeesWithLevel); // Add this line
    setIsPrintViewVisible(true);
  };

  return (
    <>
      {isPrintViewVisible ? (
        <PrintView
          employees={employeesWithLevel}
          institutionName={loggedInUser?.user?.institution?.inst_name || "Institution Name"}
          selectedDepartments={selectedDepartments}
          selectedDesignations={selectedDesignations}
          onClose={() => setIsPrintViewVisible(false)}
        />
      ) : (
        <>
          <Card className="p-6 bg-white shadow-md rounded-lg">
            <CardHeader>
              <div className="p-6 bg-gray-100 rounded-md shadow-md">
                <h2 className="text-lg mb-2 font-bold">
                  What is the Employee Report about?
                </h2>
                <div className="text-sm text-justify">
                  <i>
                    The Employee Report provides a comprehensive overview of the
                    staff members in your institution. It allows you to filter and
                    view employee information based on various criteria such as
                    department, designation, degree, and gender.
                    <ul className="list-disc ml-4 mt-2">
                      <li>
                        Use the filters to select specific departments,
                        designations, degrees, or genders you want to include in
                        your report.
                      </li>
                      <li>
                        The report includes both general employee information and
                        their levels (Level One or Level Two) if applicable.
                      </li>
                      <li>
                        You can export the filtered data to an Excel file or print
                        it for further analysis or record-keeping.
                      </li>
                    </ul>
                  </i>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* <div className="filters flex gap-6 mb-4"> */}
              <h2 className="scroll-m-20 pb-4 text-xl font-semibold tracking-tight first:mt-0">
                Basic Details:
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                {/* Degree Filter */}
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
                        {renderSelectedItems(selectedDegrees, degrees, "degrees")}
                        <ChevronDownIcon className="w-5 h-5 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                      <DropdownMenuCheckboxItem
                        checked={isSelectedAll(degrees, selectedDegrees)}
                        onCheckedChange={() =>
                          handleSelectAll(
                            degrees,
                            selectedDegrees,
                            setSelectedDegrees
                          )
                        }
                        className="flex items-center"
                      >
                        <Checkbox checked={isSelectedAll(degrees, selectedDegrees)}>
                          {isSelectedAll(degrees, selectedDegrees) && <CheckIcon />}
                        </Checkbox>
                        <span className="ml-2">Select All</span>
                      </DropdownMenuCheckboxItem>
                      {degrees.map((degree) => (
                        <DropdownMenuCheckboxItem
                          key={degree}
                          checked={selectedDegrees.includes(degree)}
                          onCheckedChange={() =>
                            handleCheckboxChange(
                              selectedDegrees,
                              setSelectedDegrees,
                              degree
                            )
                          }
                        >
                          <Checkbox checked={selectedDegrees.includes(degree)}>
                            {selectedDegrees.includes(degree) && <CheckIcon />}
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
                          selectedDepartments,
                          departments,
                          "departments"
                        )}{" "}
                        <ChevronDownIcon className="w-5 h-5 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                      <DropdownMenuCheckboxItem
                        checked={isSelectedAll(departments, selectedDepartments)}
                        onCheckedChange={() =>
                          handleSelectAll(
                            departments,
                            selectedDepartments,
                            setSelectedDepartments
                          )
                        }
                        className="flex items-center"
                      >
                        <Checkbox
                          checked={isSelectedAll(departments, selectedDepartments)}
                        >
                          {isSelectedAll(departments, selectedDepartments) && (
                            <CheckIcon />
                          )}
                        </Checkbox>
                        <span className="ml-2">Select All</span>
                      </DropdownMenuCheckboxItem>
                      {departments.map((department) => (
                        <DropdownMenuCheckboxItem
                          key={department}
                          checked={selectedDepartments.includes(department)}
                          onCheckedChange={() =>
                            handleCheckboxChange(
                              selectedDepartments,
                              setSelectedDepartments,
                              department
                            )
                          }
                          className="flex items-center"
                        >
                          <Checkbox
                            checked={selectedDepartments.includes(department)}
                          >
                            {selectedDepartments.includes(department) && (
                              <CheckIcon />
                            )}
                          </Checkbox>
                          <span className="ml-2">{department}</span>
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                {/* Designation Filter */}
                <div className="flex flex-col items-start">
                  {/* Label and Required Tooltip */}
                  <div className="flex items-center mb-2">
                    <label className="block">Designation:</label>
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
                          selectedDesignations,
                          designations,
                          "designations"
                        )}{" "}
                        <ChevronDownIcon className="w-5 h-5 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                      <DropdownMenuCheckboxItem
                        checked={isSelectedAll(designations, selectedDesignations)}
                        onCheckedChange={() =>
                          handleSelectAll(
                            designations,
                            selectedDesignations,
                            setSelectedDesignations
                          )
                        }
                        className="flex items-center"
                      >
                        <Checkbox
                          checked={isSelectedAll(
                            designations,
                            selectedDesignations
                          )}
                        >
                          {isSelectedAll(designations, selectedDesignations) && (
                            <CheckIcon />
                          )}
                        </Checkbox>
                        <span className="ml-2">Select All</span>
                      </DropdownMenuCheckboxItem>
                      {designations.map((designation) => (
                        <DropdownMenuCheckboxItem
                          key={designation}
                          checked={selectedDesignations.includes(designation)}
                          onCheckedChange={() =>
                            handleCheckboxChange(
                              selectedDesignations,
                              setSelectedDesignations,
                              designation
                            )
                          }
                          className="flex items-center"
                        >
                          <Checkbox
                            checked={selectedDesignations.includes(designation)}
                          >
                            {selectedDesignations.includes(designation) && (
                              <CheckIcon />
                            )}
                          </Checkbox>
                          <span className="ml-2">{designation}</span>
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                {/* Gender Filter */}
                <div className="flex flex-col items-start">
                  {/* Label and Required Tooltip */}
                  <div className="flex items-center mb-2">
                    <label className="block">Gender:</label>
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
                        {renderSelectedItems(selectedGenders, genders, "genders")}{" "}
                        <ChevronDownIcon className="w-5 h-5 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                      <DropdownMenuCheckboxItem
                        checked={isSelectedAll(genders, selectedGenders)}
                        onCheckedChange={() =>
                          handleSelectAll(
                            genders,
                            selectedGenders,
                            setSelectedGenders
                          )
                        }
                        className="flex items-center"
                      >
                        <Checkbox checked={isSelectedAll(genders, selectedGenders)}>
                          {isSelectedAll(genders, selectedGenders) && <CheckIcon />}
                        </Checkbox>
                        <span className="ml-2">Select All</span>
                      </DropdownMenuCheckboxItem>
                      {genders.map((gender) => (
                        <DropdownMenuCheckboxItem
                          key={gender}
                          checked={selectedGenders.includes(gender)}
                          onCheckedChange={() =>
                            handleCheckboxChange(
                              selectedGenders,
                              setSelectedGenders,
                              gender
                            )
                          }
                          className="flex items-center"
                        >
                          <Checkbox checked={selectedGenders.includes(gender)}>
                            {selectedGenders.includes(gender) && <CheckIcon />}
                          </Checkbox>
                          <span className="ml-2">{gender}</span>
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div style={{ borderTop: "1px solid grey" }}></div>
              <h2 className="scroll-m-20 pb-4 text-xl font-semibold tracking-tight first:mt-0 mt-3">
                Get Email:
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                {/* email */}
                <div className="flex flex-col items-start">
                  {/* Label and Required Tooltip */}
                  <div className="flex items-center mb-2">
                    <label className="block">Email:</label>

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
                        disabled={!isEmailDropdownEnabled}
                        style={{ cursor: "not-allowed" }}
                      >
                        {selectedEmails.length
                          ? `${selectedEmails.length} Email(s) Selected`
                          : "Select Emails"}{" "}
                        <ChevronDownIcon className="w-5 h-5 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                      {filteredEmails.map((email) => (
                        <DropdownMenuCheckboxItem
                          key={email}
                          checked={selectedEmails.includes(email)}
                          onCheckedChange={() => handleEmailSelection(email)}
                          className="flex items-center"
                        >
                          <Checkbox checked={selectedEmails.includes(email)}>
                            {selectedEmails.includes(email) && <CheckIcon />}
                          </Checkbox>
                          <span className="ml-2">{email}</span>
                        </DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div style={{ borderTop: "1px solid grey" }}></div>
              <h2 className="scroll-m-20 pb-4 text-xl font-semibold tracking-tight first:mt-0 mt-3">
                Get Level:
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                {/* Level Two Emails Dropdown */}
                <div className="flex flex-col items-start">
                  {/* Label and Required Tooltip */}
                  <div className="flex items-center mb-2">
                    <label className="block">Level two:</label>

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
                        Level Two Emails ({selectedLevelTwoEmails.length}){" "}
                        <ChevronDownIcon className="w-5 h-5 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                      {levelTwoEmails.length ? (
                        levelTwoEmails.map((email) => (
                          <DropdownMenuCheckboxItem
                            key={email}
                            checked={selectedLevelTwoEmails.includes(email)}
                            onCheckedChange={() =>
                              handleLevelEmailSelection(email, "levelTwo")
                            }
                            className="flex items-center"
                          >
                            <Checkbox
                              checked={selectedLevelTwoEmails.includes(email)}
                            >
                              {selectedLevelTwoEmails.includes(email) && (
                                <CheckIcon />
                              )}
                            </Checkbox>
                            <span className="ml-2">{email}</span>
                          </DropdownMenuCheckboxItem>
                        ))
                      ) : (
                        <DropdownMenuCheckboxItem disabled>
                          No Level Two Emails
                        </DropdownMenuCheckboxItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                {/* Level One Emails Dropdown */}
                <div className="flex flex-col items-start">
                  {/* Label and Required Tooltip */}
                  <div className="flex items-center mb-2">
                    <label className="block">Level One:</label>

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
                        Level One Emails ({selectedLevelOneEmails.length}){" "}
                        <ChevronDownIcon className="w-5 h-5 ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-full">
                      {levelOneEmails.length ? (
                        levelOneEmails.map((email) => (
                          <DropdownMenuCheckboxItem
                            key={email}
                            checked={selectedLevelOneEmails.includes(email)}
                            onCheckedChange={() =>
                              handleLevelEmailSelection(email, "levelOne")
                            }
                            className="flex items-center"
                          >
                            <Checkbox
                              checked={selectedLevelOneEmails.includes(email)}
                            >
                              {selectedLevelOneEmails.includes(email) && (
                                <CheckIcon />
                              )}
                            </Checkbox>
                            <span className="ml-2">{email}</span>
                          </DropdownMenuCheckboxItem>
                        ))
                      ) : (
                        <DropdownMenuCheckboxItem disabled>
                          No Level One Emails
                        </DropdownMenuCheckboxItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div className="mt-6 flex justify-center space-x-10">
                <div className="flex items-center mb-1">
                  <div className="flex items-center">
                    <div className="flex items-center mb-1">
                      <div className="flex items-center">
                        <ExportButton loading={undefined} handleExport={handleExport} />
                      </div>
                      <div className="ml-2">
                        <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center mb-1">
                  <div className="flex items-center">
                    <SetPrintButton loading={undefined} handlePrint={handlePrint} />
                  </div>
                  <div className="ml-2">
                    <HelpTooltip content="This is a sample tooltip for temporary purposes. This is a different tooltip content for another part of your project." />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </>
  );
}

export default EmployeeReport;
