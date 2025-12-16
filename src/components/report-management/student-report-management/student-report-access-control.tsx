"use client";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { fetchUsers } from "@/redux/slice/addUser/adduser";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import React, { useEffect, useState } from "react";
import { useCookies } from "react-cookie";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { fetchAllInstitutions } from "@/redux/slice/institution/institution";
import {
  fetchPlacementData,
  setPlacementData,
} from "@/redux/slice/placementRegistration/placementRegistration";

const StudentReportAccess = () => {
  const dispatch = useAppDispatch();
  const users = useAppSelector((state) => state.userAccess.users);
  const [cookies] = useCookies(["token"]);
  const user = useAppSelector((state) => state.userSignIn.user);
  const [filteredData, setFilteredData] = useState([]);
  const [userInstitution, setUserInstitution] = useState({ name: "", id: "" });


  const [filters, setFilters] = useState({
    uniqueYears: new Set(),
    uniqueDegrees: new Set(),
    uniqueDepartments: new Set(),
    ugCgpas: new Set(),
    pgCgpas: new Set(),
    sslcs: new Set(),
    hslcs: new Set(),
    sName: new Set(),
    internships: new Set(),
    programmingLanguages: new Set(),
    toolsTechnologies: new Set(),
    others: new Set(),
    softSkills: new Set(),
    selectedYear: new Set(),
    selectedDegree: new Set(),
    selectedDepartments: new Set(),
    selectedUgCgpa: new Set(),
    selectedSslc: new Set(),
    selectedHslc: new Set(),
    selectedSname: new Set(),
    selectedPgCgpa: new Set(),
    selectedInternships: new Set(),
    selectedProgrammingLanguages: new Set(),
    selectedToolsTechnologies: new Set(),
    selectedOthers: new Set(),
    selectedSoftSkills: new Set(),
    selectAll: {
      year: false,
      degree: false,
      department: false,
      ugCgpa: false,
      sslc: false,
      hslc: false,
      sName: false,
      pgCgpa: false,
      internships: false,
      programmingLanguages: false,
      toolsTechnologies: false,
      others: false,
      softSkills: false,
    },
  });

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
    if (user && user.user && user.user.institution) {
      const userInstitutionId = user.user.institution._id;
      const userInstitutionName = user.user.institution.inst_name;

      setUserInstitution({
        name: userInstitutionName,
        id: userInstitutionId,
      });
      const studentUsers = users.filter(
        (u) =>
          u.role.role === "student" && u.institution._id === userInstitutionId
      );

      const years = new Set(studentUsers.map((user) => user.year));
      const degrees = new Set(studentUsers.map((user) => user.degree));
      const departments = new Set(studentUsers.map((user) => user.department));

      setFilters((prevFilters) => ({
        ...prevFilters,
        uniqueYears: years,
        uniqueDegrees: degrees,
        uniqueDepartments: departments,
      }));
    }
  }, [users, user]);

  useEffect(() => {
    // Update available degrees based on selected years
    if (filters.selectedYear.size > 0) {
      const degreesForSelectedYears = new Set(
        users
          .filter(
            (u) =>
              u.role.role === "student" &&
              u.institution._id === userInstitution.id &&
              filters.selectedYear.has(u.year)
          )
          .map((u) => u.degree)
      );

      setFilters((prevFilters) => ({
        ...prevFilters,
        uniqueDegrees: degreesForSelectedYears,
        selectedDegree: new Set(
          [...prevFilters.selectedDegree].filter((degree) =>
            degreesForSelectedYears.has(degree)
          )
        ),
      }));
    } else {
      // If no year is selected, reset to all degrees
      setFilters((prevFilters) => ({
        ...prevFilters,
        uniqueDegrees: new Set(
          users
            .filter(
              (u) =>
                u.role.role === "student" &&
                u.institution._id === userInstitution.id
            )
            .map((u) => u.degree)
        ),
        selectedDegree: new Set(),
      }));
    }
  }, [filters.selectedYear, users, userInstitution.id]);

  useEffect(() => {
    // Update available departments based on selected years and degrees
    if (filters.selectedYear.size > 0 && filters.selectedDegree.size > 0) {
      const departmentsForSelectedYearsAndDegrees = new Set(
        users
          .filter(
            (u) =>
              u.role.role === "student" &&
              u.institution._id === userInstitution.id &&
              filters.selectedYear.has(u.year) &&
              filters.selectedDegree.has(u.degree)
          )
          .map((u) => u.department)
      );

      setFilters((prevFilters) => ({
        ...prevFilters,
        uniqueDepartments: departmentsForSelectedYearsAndDegrees,
        selectedDepartments: new Set(
          [...prevFilters.selectedDepartments].filter((department) =>
            departmentsForSelectedYearsAndDegrees.has(department)
          )
        ),
      }));
    } else {
      // If no year or degree is selected, reset to all departments
      setFilters((prevFilters) => ({
        ...prevFilters,
        uniqueDepartments: new Set(
          users
            .filter(
              (u) =>
                u.role.role === "student" &&
                u.institution._id === userInstitution.id
            )
            .map((u) => u.department)
        ),
        selectedDepartments: new Set(),
      }));
    }
  }, [filters.selectedYear, filters.selectedDegree, users, userInstitution.id]);


  useEffect(() => {
    const fetchFilteredData = async () => {
      if (
        filters.selectedYear.size > 0 ||
        filters.selectedDegree.size > 0 ||
        filters.selectedDepartments.size > 0
      ) {
        if (
          filters.selectedUgCgpa.size > 0 ||
          filters.selectedSslc.size > 0 ||
          filters.selectedHslc.size > 0
        ) {
          // Fetch data from placementData
          const response = await dispatch(fetchPlacementData());
          const allPlacementData = response.payload;
          const userInstitutionId = user?.user?.institution?._id;

          const filteredPlacementData = allPlacementData.filter((student) => {
            const yearMatch =
              filters.selectedYear.size === 0 ||
              filters.selectedYear.has(student.year);
            const degreeMatch =
              filters.selectedDegree.size === 0 ||
              filters.selectedDegree.has(
                student.educationalBackground.undergraduate.degree
              );
            const departmentMatch =
              filters.selectedDepartments.size === 0 ||
              filters.selectedDepartments.has(
                student.educationalBackground.undergraduate.department
              );
            const ugCgpaMatch =
              filters.selectedUgCgpa.size === 0 ||
              filters.selectedUgCgpa.has(
                student.educationalBackground.undergraduate.currentGpaPercentage
              );
            const sslcMatch =
              filters.selectedSslc.size === 0 ||
              filters.selectedSslc.has(
                student.educationalBackground.sslc.percentage
              );
            const hslcMatch =
              filters.selectedHslc.size === 0 ||
              filters.selectedHslc.has(
                student.educationalBackground.hslc.percentage
              );

            return (
              student.institution === userInstitutionId &&
              yearMatch &&
              degreeMatch &&
              departmentMatch &&
              ugCgpaMatch &&
              sslcMatch &&
              hslcMatch
            );
          });

          setFilteredData(filteredPlacementData);
        } else {
          // Filter data from userAccess
          const filteredUserData = users.filter((user) => {
            const yearMatch =
              filters.selectedYear.size === 0 ||
              filters.selectedYear.has(user.year);
            const degreeMatch =
              filters.selectedDegree.size === 0 ||
              filters.selectedDegree.has(user.degree);
            const departmentMatch =
              filters.selectedDepartments.size === 0 ||
              filters.selectedDepartments.has(user.department);
            const institutionMatch =
              user?.institution?._id === userInstitution.id;

            return (
              yearMatch && degreeMatch && departmentMatch && institutionMatch
            );
          });

          setFilteredData(filteredUserData);
        }
      } else {
        setFilteredData([]);
      }
    };

    fetchFilteredData();
  }, [
    filters.selectedYear,
    filters.selectedDegree,
    filters.selectedDepartments,
    filters.selectedUgCgpa,
    filters.selectedSslc,
    filters.selectedHslc,
    dispatch,
    users,
    user,
    userInstitution,
  ]);

  useEffect(() => {
    if (user) {
      dispatch(fetchPlacementData())
        .then((response) => {
          const allPlacementData = response.payload;
          const userInstitutionId = user.user.institution._id;

          const filteredPlacementData = allPlacementData.filter(
            (student) => student.institution === userInstitutionId
          );

          setFilters((prevFilters) => {
            const newFilters = { ...prevFilters };

            // Filter UG CGPA, SSLC, HSLC, and PG CGPA as before
            newFilters.ugCgpas = new Set(
              filteredPlacementData
                .filter(
                  (student) =>
                    student.educationalBackground?.undergraduate
                      ?.currentGpaPercentage &&
                    prevFilters.selectedYear.has(
                      student.educationalBackground.undergraduate.graduationYear
                    ) &&
                    prevFilters.selectedDegree.has(
                      student.educationalBackground.undergraduate.degree
                    ) &&
                    prevFilters.selectedDepartments.has(
                      student.educationalBackground.undergraduate.department
                    )
                )
                .map(
                  (student) =>
                    student.educationalBackground.undergraduate
                      .currentGpaPercentage
                )
            );

            newFilters.sslcs = new Set(
              filteredPlacementData
                .filter((student) => {
                  const hasYearMatch = prevFilters.selectedYear.has(
                    student.year
                  );
                  const hasDegreeMatch = prevFilters.selectedDegree.has(
                    student.educationalBackground.undergraduate.degree
                  );
                  const hasDepartmentMatch =
                    prevFilters.selectedDepartments.has(
                      student.educationalBackground.undergraduate.department
                    );
                  return (
                    student.educationalBackground?.sslc?.percentage &&
                    hasDegreeMatch &&
                    hasDepartmentMatch &&
                    hasYearMatch
                  );
                })
                .map((student) => student.educationalBackground.sslc.percentage)
            );

            newFilters.hslcs = new Set(
              filteredPlacementData
                .filter((student) => {
                  const hasYearMatch = prevFilters.selectedYear.has(
                    student.year
                  );
                  const hasDegreeMatch = prevFilters.selectedDegree.has(
                    student.educationalBackground.undergraduate.degree
                  );
                  const hasDepartmentMatch =
                    prevFilters.selectedDepartments.has(
                      student.educationalBackground.undergraduate.department
                    );
                  return (
                    student.educationalBackground?.hslc?.percentage &&
                    hasDegreeMatch &&
                    hasDepartmentMatch &&
                    hasYearMatch
                  );
                })
                .map((student) => student.educationalBackground.hslc.percentage)
            );

            newFilters.pgCgpas = new Set(
              filteredPlacementData
                .filter(
                  (student) =>
                    student.educationalBackground?.postgraduate?.marksheet
                      ?.length > 0
                )
                .flatMap((student) =>
                  student.educationalBackground.postgraduate.marksheet.map(
                    (marksheet) => marksheet.cgpa
                  )
                )
            );

            // Conditionally filter student names
            if (
              prevFilters.selectedUgCgpa.size > 0 ||
              prevFilters.selectedSslc.size > 0 ||
              prevFilters.selectedHslc.size > 0
            ) {
              newFilters.sName = new Set(
                filteredPlacementData
                  .filter((student) => {
                    const matchesYear =
                      prevFilters.selectedYear.size === 0 ||
                      prevFilters.selectedYear.has(student.year);
                    const matchesDegree =
                      prevFilters.selectedDegree.size === 0 ||
                      prevFilters.selectedDegree.has(
                        student.educationalBackground.undergraduate.degree
                      );
                    const matchesDepartment =
                      prevFilters.selectedDepartments.size === 0 ||
                      prevFilters.selectedDepartments.has(
                        student.educationalBackground.undergraduate.department
                      );
                    const matchesUgCgpa =
                      prevFilters.selectedUgCgpa.size === 0 ||
                      prevFilters.selectedUgCgpa.has(
                        student.educationalBackground.undergraduate
                          .currentGpaPercentage
                      );
                    const matchesSslc =
                      prevFilters.selectedSslc.size === 0 ||
                      prevFilters.selectedSslc.has(
                        student.educationalBackground.sslc.percentage
                      );
                    const matchesHslc =
                      prevFilters.selectedHslc.size === 0 ||
                      prevFilters.selectedHslc.has(
                        student.educationalBackground.hslc.percentage
                      );

                    return (
                      matchesYear &&
                      matchesDegree &&
                      matchesDepartment &&
                      matchesUgCgpa &&
                      matchesSslc &&
                      matchesHslc
                    );
                  })
                  .map(
                    (student) =>
                      `${student.firstName} ${student.lastName} (${student.email
                      }) - UG: ${student.educationalBackground?.undergraduate
                        ?.currentGpaPercentage || "N/A"
                      }, SSLC: ${student.educationalBackground?.sslc?.percentage || "N/A"
                      }, HSLC: ${student.educationalBackground?.hslc?.percentage || "N/A"
                      }`
                  )
              );
            } else {
              const studentUsers = users.filter(
                (user) =>
                  prevFilters.selectedYear.has(user.year) &&
                  prevFilters.selectedDegree.has(user.degree) &&
                  prevFilters.selectedDepartments.has(user.department) &&
                  user?.institution?._id === userInstitutionId
              );
              newFilters.sName = new Set(
                studentUsers.map(
                  (user) =>
                    `${user.firstName} ${user.lastName} (${user.email}) - UG: N/A, SSLC: N/A, HSLC: N/A`
                )
              );
            }

            // Filter internships
            newFilters.internships = new Set(
              filteredPlacementData
                .filter((student) =>
                  prevFilters.selectedSname.has(
                    `${student.firstName} ${student.lastName} (${student.email
                    }) - UG: ${student.educationalBackground?.undergraduate
                      ?.currentGpaPercentage || "N/A"
                    }, SSLC: ${student.educationalBackground?.sslc?.percentage || "N/A"
                    }, HSLC: ${student.educationalBackground?.hslc?.percentage || "N/A"
                    }`
                  )
                )
                .flatMap((student) =>
                  (student.professionalExperience?.internships || [])
                    .filter(
                      (internship) =>
                        internship.companyName && internship.jobTitle
                    ) // Filter out empty internships
                    .map(
                      (internship) =>
                        `${student.firstName} ${student.lastName} (${student.email}) - Internship Details : ${internship.companyName} - ${internship.jobTitle}`
                    )
                )
                .filter(Boolean)
            );

            // Filter programming languages based on selected student names
            newFilters.programmingLanguages = new Set(
              filteredPlacementData
                .filter((student) =>
                  prevFilters.selectedSname.has(
                    `${student.firstName} ${student.lastName} (${student.email
                    }) - UG: ${student.educationalBackground?.undergraduate
                      ?.currentGpaPercentage || "N/A"
                    }, SSLC: ${student.educationalBackground?.sslc?.percentage || "N/A"
                    }, HSLC: ${student.educationalBackground?.hslc?.percentage || "N/A"
                    }`
                  )
                )
                .flatMap(
                  (student) =>
                    student.professionalExperience?.skillset?.programmingLanguages.map(
                      (lang) =>
                        `${student.firstName} ${student.lastName} (${student.email}) - Programming Languages : ${lang}`
                    ) || []
                )
            );

            // Filter tools & technologies based on selected student names
            newFilters.toolsTechnologies = new Set(
              filteredPlacementData
                .filter((student) =>
                  prevFilters.selectedSname.has(
                    `${student.firstName} ${student.lastName} (${student.email
                    }) - UG: ${student.educationalBackground?.undergraduate
                      ?.currentGpaPercentage || "N/A"
                    }, SSLC: ${student.educationalBackground?.sslc?.percentage || "N/A"
                    }, HSLC: ${student.educationalBackground?.hslc?.percentage || "N/A"
                    }`
                  )
                )
                .flatMap(
                  (student) =>
                    student.professionalExperience?.skillset?.toolsTechnologies.map(
                      (tools) =>
                        `${student.firstName} ${student.lastName} (${student.email}) - Tools & Technologies : ${tools}`
                    ) || []
                )
            );

            // Filter others based on selected student names
            newFilters.others = new Set(
              filteredPlacementData
                .filter((student) =>
                  prevFilters.selectedSname.has(
                    `${student.firstName} ${student.lastName} (${student.email
                    }) - UG: ${student.educationalBackground?.undergraduate
                      ?.currentGpaPercentage || "N/A"
                    }, SSLC: ${student.educationalBackground?.sslc?.percentage || "N/A"
                    }, HSLC: ${student.educationalBackground?.hslc?.percentage || "N/A"
                    }`
                  )
                )
                .flatMap(
                  (student) =>
                    student.professionalExperience?.skillset?.others.map(
                      (other) =>
                        `${student.firstName} ${student.lastName} (${student.email}) - Others : ${other}`
                    ) || []
                )
            );

            // Filter soft skills based on selected student names
            newFilters.softSkills = new Set(
              filteredPlacementData
                .filter((student) =>
                  prevFilters.selectedSname.has(
                    `${student.firstName} ${student.lastName} (${student.email
                    }) - UG: ${student.educationalBackground?.undergraduate
                      ?.currentGpaPercentage || "N/A"
                    }, SSLC: ${student.educationalBackground?.sslc?.percentage || "N/A"
                    }, HSLC: ${student.educationalBackground?.hslc?.percentage || "N/A"
                    }`
                  )
                )
                .flatMap(
                  (student) =>
                    student.professionalExperience?.skillset?.softSkills.map(
                      (softskill) =>
                        `${student.firstName} ${student.lastName} (${student.email}) - Softskill : ${softskill}`
                    ) || []
                )
            );

            return newFilters;
          });
        })
        .catch((error) => console.error("Error fetching data:", error));
    }
  }, [
    user,
    dispatch,
    filters.selectedYear,
    filters.selectedDegree,
    filters.selectedDepartments,
    filters.selectedUgCgpa,
    filters.selectedSslc,
    filters.selectedHslc,
    filters.selectedSname,
  ]);


  const handleSelectChange = (
    key: string,
    value: string | number,
    checked: boolean
  ) => {
    setFilters((prevFilters) => {
      let updatedState = { ...prevFilters };
      const updatedSet = new Set(prevFilters[key]);
      if (checked) {
        updatedSet.add(value);
      } else {
        updatedSet.delete(value);
      }
      updatedState[key] = updatedSet;
      // If year is being changed, reset degree selection
      if (key === "selectedYear") {
        updatedState.selectedDegree = new Set();
        updatedState.selectedDepartments = new Set();
        updatedState.selectAll.degree = false;
        updatedState.selectAll.department = false;
      }

      // If degree is being changed, reset department selection
      if (key === "selectedDegree") {
        updatedState.selectedDepartments = new Set();
        updatedState.selectAll.department = false;
      }
      const correspondingOptionsKey =
        key.replace("selected", "").toLowerCase() + "s";
      const correspondingOptions =
        prevFilters[correspondingOptionsKey] || new Set();
      updatedState.selectAll = {
        ...prevFilters.selectAll,
        [key.replace("selected", "").toLowerCase()]:
          updatedSet.size === correspondingOptions.size,
      };

      if (key === "selectedDegree") {
        // Update departments
        updatedState.selectedDepartments = new Set(
          Array.from(prevFilters.selectedDepartments).filter((dept) =>
            Array.from(updatedSet).some((degree) =>
              filteredData.some(
                (student) =>
                  student.degree === degree && student.department === dept
              )
            )
          )
        );
        updatedState.selectedUgCgpa = new Set(
          Array.from(prevFilters.selectedUgCgpa).filter((cgpa) =>
            Array.from(updatedSet).some((degree) =>
              filteredData.some(
                (student) =>
                  student.degree === degree &&
                  student.educationalBackground?.undergraduate
                    ?.currentGpaPercentage === cgpa
              )
            )
          )
        );
        updatedState.selectedSslc = new Set(
          Array.from(prevFilters.selectedSslc).filter((cgpa) =>
            Array.from(updatedSet).some((degree) =>
              filteredData.some(
                (student) =>
                  student.degree === degree &&
                  student.educationalBackground?.sslc?.percentage === cgpa
              )
            )
          )
        );
        updatedState.selectedHslc = new Set(
          Array.from(prevFilters.selectedHslc).filter((cgpa) =>
            Array.from(updatedSet).some((degree) =>
              filteredData.some(
                (student) =>
                  student.degree === degree &&
                  student.educationalBackground?.hslc?.percentage === cgpa
              )
            )
          )
        );
        // Update SSLC and HSLC similarly
      }
      if (key === "selectedDepartments") {
        // Update UG CGPA based on selected departments
        updatedState.selectedUgCgpa = new Set(
          Array.from(prevFilters.selectedUgCgpa).filter((cgpa) =>
            Array.from(updatedSet).some((dept) =>
              filteredData.some(
                (student) =>
                  student.department === dept &&
                  student.educationalBackground?.undergraduate
                    ?.currentGpaPercentage === cgpa
              )
            )
          )
        );
        updatedState.selectedSslc = new Set(
          Array.from(prevFilters.selectedSslc).filter((cgpa) =>
            Array.from(updatedSet).some((dept) =>
              filteredData.some(
                (student) =>
                  student.department === dept &&
                  student.educationalBackground?.sslc?.percentage === cgpa
              )
            )
          )
        );
        updatedState.selectedHslc = new Set(
          Array.from(prevFilters.selectedHslc).filter((cgpa) =>
            Array.from(updatedSet).some((dept) =>
              filteredData.some(
                (student) =>
                  student.department === dept &&
                  student.educationalBackground?.hslc?.percentage === cgpa
              )
            )
          )
        );

        // Update SSLC and HSLC similarly
      }

      updatedState.selectedSname = new Set(
        Array.from(prevFilters.selectedSname).filter((name) => {
          const [studentName, details] = name.split(" - ");
          const [email] = studentName.match(/\((.*?)\)/);
          const student = filteredData.find(
            (s) => s.email === email.slice(1, -1)
          );
          return (
            student &&
            updatedState.selectedDegree.has(student.degree) &&
            updatedState.selectedDepartments.has(student.department) &&
            updatedState.selectedUgCgpa.has(
              student.educationalBackground?.undergraduate?.currentGpaPercentage
            ) &&
            updatedState.selectedSslc.has(
              student.educationalBackground?.sslc?.percentage
            ) &&
            updatedState.selectedHslc.has(
              student.educationalBackground?.hslc?.percentage
            )
          );
        })
      );
      updatedState = updateLowerLevelFilters(updatedState, filteredData);

      return updatedState;
    });
  };


  const handleSelectAll = (
    key: string,
    options: Set<any>,
    checked: boolean
  ) => {
    setFilters((prevFilters) => {
      let updatedState = { ...prevFilters };
      const updatedSet = checked ? new Set(options) : new Set();

      updatedState[key] = updatedSet;
      updatedState.selectAll = {
        ...prevFilters.selectAll,
        [key.replace("selected", "").toLowerCase()]: checked,
      };
      // If selecting/deselecting all years, reset degree and department selection
      if (key === "selectedYear") {
        updatedState.selectedDegree = new Set();
        updatedState.selectedDepartments = new Set();
        updatedState.selectAll.degree = false;
        updatedState.selectAll.department = false;
      }

      // If selecting/deselecting all degrees, reset department selection
      if (key === "selectedDegree") {
        updatedState.selectedDepartments = new Set();
        updatedState.selectAll.department = false;
      }


      // Handle deselection of related fields
      if (!checked) {
        if (key === "selectedDegree") {
          updatedState.selectedDepartments = new Set();
          updatedState.selectedUgCgpa = new Set();
          updatedState.selectedSslc = new Set();
          updatedState.selectedHslc = new Set();
          updatedState.selectedSname = new Set(); // Clear selectedSname
          updatedState.selectAll = {
            ...updatedState.selectAll,
            department: false,
            ugCgpa: false,
            sslc: false,
            hslc: false,
          };
        } else if (key === "selectedDepartments") {
          updatedState.selectedUgCgpa = new Set();
          updatedState.selectedSslc = new Set();
          updatedState.selectedHslc = new Set();
          updatedState.selectedSname = new Set(); // Clear selectedSname
          updatedState.selectAll = {
            ...updatedState.selectAll,
            ugCgpa: false,
            sslc: false,
            hslc: false,
          };
        }
        // New conditions for UG, SSLC, and HSLC
        else if (key === "selectedUgCgpa" || key === "selectedSslc" || key === "selectedHslc") {
          updatedState.selectedSname = new Set(); // Clear selectedSname
          updatedState.selectAll = {
            ...updatedState.selectAll,
            [key.replace("selected", "").toLowerCase()]: false,
          };
        }
      }

      // Only update selectedSname if it's not already cleared
      if (updatedState.selectedSname.size > 0) {
        updatedState.selectedSname = new Set(
          Array.from(prevFilters.selectedSname).filter((name) => {
            const [studentName, details] = name.split(" - ");
            const [email] = studentName.match(/\((.*?)\)/);
            const student = filteredData.find(
              (s) => s.email === email.slice(1, -1)
            );
            return (
              student &&
              (updatedState.selectedDegree.size === 0 || updatedState.selectedDegree.has(student.degree)) &&
              (updatedState.selectedDepartments.size === 0 || updatedState.selectedDepartments.has(student.department)) &&
              (updatedState.selectedUgCgpa.size === 0 || updatedState.selectedUgCgpa.has(
                student.educationalBackground?.undergraduate?.currentGpaPercentage
              )) &&
              (updatedState.selectedSslc.size === 0 || updatedState.selectedSslc.has(
                student.educationalBackground?.sslc?.percentage
              )) &&
              (updatedState.selectedHslc.size === 0 || updatedState.selectedHslc.has(
                student.educationalBackground?.hslc?.percentage
              ))
            );
          })
        );
      }

      // Update lower-level filters
      updatedState = updateLowerLevelFilters(updatedState, filteredData);

      return updatedState;
    });
  };

  // Helper function to update lower-level filters
  const updateLowerLevelFilters = (state, data) => {
    const selectedStudents = Array.from(state.selectedSname).map((name) => {
      const [studentName] = name.split(" - ");
      const [email] = studentName.match(/\((.*?)\)/);
      return data.find((s) => s.email === email.slice(1, -1));
    });

    const updateField = (fieldName, getItems) => {
      const newItems = new Set(
        selectedStudents.flatMap((student) =>
          getItems(student).map(
            (item) =>
              `${student.firstName} ${student.lastName} (${student.email}) - ${fieldName} : ${item}`
          )
        )
      );

      // Preserve existing selections that are still valid
      const selectedField = state[`selected${fieldName}`];
      const updatedSelection = new Set(
        selectedField
          ? Array.from(selectedField).filter((item) => newItems.has(item))
          : []
      );

      return updatedSelection;
    };

    // Update all related fields based on the selectedSname
    state.selectedInternships = updateField("Internship Details", (student) =>
      (student.professionalExperience?.internships || []).map(
        (internship) => `${internship.companyName} - ${internship.jobTitle}`
      )
    );

    state.selectedProgrammingLanguages = updateField(
      "Programming Languages",
      (student) =>
        student.professionalExperience?.skillset?.programmingLanguages || []
    );

    state.selectedToolsTechnologies = updateField(
      "Tools & Technologies",
      (student) =>
        student.professionalExperience?.skillset?.toolsTechnologies || []
    );

    state.selectedOthers = updateField("Others", (student) =>
      student.professionalExperience?.skillset?.others || []
    );

    state.selectedSoftSkills = updateField("Softskill", (student) =>
      student.professionalExperience?.skillset?.softSkills || []
    );

    // If selectedSname is empty, clear all related fields
    if (state.selectedSname.size === 0) {
      state.selectedInternships = new Set();
      state.selectedProgrammingLanguages = new Set();
      state.selectedToolsTechnologies = new Set();
      state.selectedOthers = new Set();
      state.selectedSoftSkills = new Set();
    }

    return state;
  };

  const exportToExcel = async (
    students,
    batch,
    fileName,
    department,
    degree
  ) => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Student Details");

    // Define the columns based on selected filters
    const columns = [
      { header: "S.No", key: "sno", width: 10 },
      { header: "Roll No.", key: "rollno", width: 15 },
      { header: "First Name", key: "firstName", width: 15 },
      { header: "Last Name", key: "lastName", width: 15 },
      { header: "Email", key: "email", width: 30 },
      { header: "Degree", key: "degree", width: 30 },
      { header: "Department", key: "department", width: 30 },
      { header: "Year", key: "year", width: 10 },
      { header: "Phone", key: "phone", width: 15 },
      { header: "Gender", key: "gender", width: 15 },
      ...(filters.selectedUgCgpa.size > 0
        ? [{ header: "UG CGPA", key: "ugCgpa", width: 15 }]
        : []),
      ...(filters.selectedSslc.size > 0
        ? [{ header: "SSLC %", key: "sslc", width: 10 }]
        : []),
      ...(filters.selectedHslc.size > 0
        ? [{ header: "HSLC %", key: "hslc", width: 10 }]
        : []),
      ...(filters.selectedInternships.size > 0
        ? [{ header: "Internships", key: "internships", width: 30 }]
        : []),
      ...(filters.selectedProgrammingLanguages.size > 0
        ? [
          {
            header: "Programming Languages",
            key: "programmingLanguages",
            width: 30,
          },
        ]
        : []),
      ...(filters.selectedToolsTechnologies.size > 0
        ? [
          {
            header: "Tools & Technologies",
            key: "toolsTechnologies",
            width: 30,
          },
        ]
        : []),
      ...(filters.selectedOthers.size > 0
        ? [{ header: "Other Skills", key: "otherSkills", width: 30 }]
        : []),
      ...(filters.selectedSoftSkills.size > 0
        ? [{ header: "Soft Skills", key: "softSkills", width: 30 }]
        : []),
    ];

    worksheet.columns = columns;

    // Calculate total width
    const totalWidth = columns.reduce((sum, col) => sum + col.width, 0);

    // Add institution name
    worksheet.mergeCells(1, 1, 1, columns.length);
    const institutionCell = worksheet.getCell("A1");
    institutionCell.value = userInstitution.name;
    institutionCell.font = { bold: true, size: 14 };
    institutionCell.alignment = { horizontal: "center", vertical: "middle" };

    // Add report title with department and degree
    const reportTitle = `Student Report for Batch ${batch} - ${degree} - ${department}`;
    const titleCell = worksheet.getCell("A2");
    titleCell.value = reportTitle;
    titleCell.font = { bold: true, size: 16, color: { argb: "FF000000" } };
    titleCell.alignment = {
      horizontal: "center",
      vertical: "middle",
      wrapText: true,
    };
    titleCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFF5DD7B" },
    };

    // Adjust row height based on content
    const titleRowHeight = Math.ceil(reportTitle.length / (totalWidth / 7)) * 8; // Approximate 15 points per line
    worksheet.getRow(2).height = Math.max(30, titleRowHeight); // Minimum height of 30

    worksheet.mergeCells(2, 1, 2, columns.length);

    // Add table header
    const headerRow = worksheet.addRow(columns.map((col) => col.header));
    headerRow.eachCell((cell, colNumber) => {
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

    // Add auto-filter
    worksheet.autoFilter = {
      from: { row: 3, column: 1 },
      to: { row: 3, column: columns.length },
    };

    // Add data rows
    students.forEach((student, index) => {
      const rowData = [
        index + 1,
        student.rollno || "N/A",
        student.firstName,
        student.lastName,
        student.email,
        student.degree,
        student.department,
        student.year,
        student.phone,
        student.gender || "N/A",
        ...(filters.selectedUgCgpa.size > 0
          ? [
            student.educationalBackground?.undergraduate
              ?.currentGpaPercentage || "N/A",
          ]
          : []),
        ...(filters.selectedSslc.size > 0
          ? [student.educationalBackground?.sslc?.percentage || "N/A"]
          : []),
        ...(filters.selectedHslc.size > 0
          ? [student.educationalBackground?.hslc?.percentage || "N/A"]
          : []),
        ...(filters.selectedInternships.size > 0
          ? [
            (student.professionalExperience?.internships || [])
              .filter((internship) => {
                const internshipString = `${student.firstName} ${student.lastName} (${student.email}) - Internship Details : ${internship.companyName} - ${internship.jobTitle}`;
                return filters.selectedInternships.has(internshipString);
              })
              .map(
                (internship) =>
                  `${internship.companyName} - ${internship.jobTitle}`
              )
              .join(", "),
          ]
          : []),
        ...(filters.selectedProgrammingLanguages.size > 0
          ? [
            (
              student.professionalExperience?.skillset
                ?.programmingLanguages || []
            )
              .filter((lang) => {
                const programmingString = `${student.firstName} ${student.lastName} (${student.email}) - Programming Languages : ${lang}`;
                return filters.selectedProgrammingLanguages.has(
                  programmingString
                );
              })
              .map((lang) => `${lang}`)
              .join(", "),
          ]
          : []),
        ...(filters.selectedToolsTechnologies.size > 0
          ? [
            (
              student.professionalExperience?.skillset?.toolsTechnologies ||
              []
            )
              .filter((tools) => {
                const toolsString = `${student.firstName} ${student.lastName} (${student.email}) - Tools & Technologies : ${tools}`;
                return filters.selectedToolsTechnologies.has(toolsString);
              })
              .map((tools) => `${tools}`)
              .join(", "),
          ]
          : []),
        ...(filters.selectedOthers.size > 0
          ? [
            (student.professionalExperience?.skillset?.others || [])
              .filter((other) => {
                const othersString = `${student.firstName} ${student.lastName} (${student.email}) - Others : ${other}`;
                return filters.selectedOthers.has(othersString);
              })
              .map((other) => `${other}`)
              .join(", "),
          ]
          : []),
        ...(filters.selectedSoftSkills.size > 0
          ? [
            (student.professionalExperience?.skillset?.softSkills || [])
              .filter((softskill) => {
                const softskillString = `${student.firstName} ${student.lastName} (${student.email}) - Softskill : ${softskill}`;
                return filters.selectedSoftSkills.has(softskillString);
              })
              .map((softskill) => `${softskill}`)
              .join(", "),
          ]
          : []),
      ];

      const row = worksheet.addRow(rowData);
      row.eachCell((cell) => {
        cell.alignment = {
          horizontal: "center",
          vertical: "middle",
          wrapText: true,
        };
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
    });

    // Generate and save the file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, fileName);
  };

  const handleExport = async () => {
    const studentsToExport = [];

    const isSpecificStudentsSelected = filters.selectedSname.size > 0;

    // Filter students based on selected filters
    filteredData.forEach((student) => {
      const statuses = [];
      if (
        filters.selectedUgCgpa.size > 0 ||
        filters.selectedSslc.size > 0 ||
        filters.selectedHslc.size > 0 ||
        isSpecificStudentsSelected
      ) {
        if (
          (filters.selectedUgCgpa.size === 0 ||
            filters.selectedUgCgpa.has(
              student.educationalBackground?.undergraduate?.currentGpaPercentage
            )) &&
          (filters.selectedSslc.size === 0 ||
            filters.selectedSslc.has(
              student.educationalBackground?.sslc?.percentage
            )) &&
          (filters.selectedHslc.size === 0 ||
            filters.selectedHslc.has(
              student.educationalBackground?.hslc?.percentage
            )) &&
          (isSpecificStudentsSelected
            ? filters.selectedSname.has(
              `${student.firstName} ${student.lastName} (${student.email
              }) - UG: ${student.educationalBackground?.undergraduate
                ?.currentGpaPercentage || "N/A"
              }, SSLC: ${student.educationalBackground?.sslc?.percentage || "N/A"
              }, HSLC: ${student.educationalBackground?.hslc?.percentage || "N/A"
              }`
            )
            : true)
        ) {
          studentsToExport.push(student);
        }
      } else {
        const matchesYear =
          filters.selectedYear.size === 0 ||
          filters.selectedYear.has(student.year);
        const matchesDegree =
          filters.selectedDegree.size === 0 ||
          filters.selectedDegree.has(student.degree);
        const matchesDepartment =
          filters.selectedDepartments.size === 0 ||
          filters.selectedDepartments.has(student.department);
        if (matchesYear && matchesDegree && matchesDepartment) {
          studentsToExport.push(student);
        }
      }
    });

    const degrees = [...filters.selectedDegree].join(", ");
    const years = [...filters.selectedYear].join(", ");
    const fileName = `${userInstitution.name}_${degrees}_${[
      ...filters.selectedDepartments,
    ].join(",")}_${years}_students_report_${new Date().toISOString()}.xlsx`;

    await exportToExcel(
      studentsToExport,
      years,
      fileName,
      [...filters.selectedDepartments].join(", "),
      degrees
    );
  };

  const isFiltersSelected = () => {
    return (
      filters.selectedDegree.size > 0 &&
      filters.selectedDepartments.size > 0 &&
      filters.selectedYear.size > 0
    );
  };

  const renderDropdown = (
    options: Set<any>,
    label: string,
    key: string,
    includeAllOption: boolean = false,
    isCheckbox: boolean = false,
    isEnabled: boolean = true
  ) => {
    const selectedCount = filters[key].size;
    const allSelected = selectedCount === options.size;
    const displayText =
      selectedCount > 0
        ? `Selected: ${selectedCount} ${label}${selectedCount > 1 ? "s" : ""}`
        : label;

    return (
      <div
        className={`w-full ${!isEnabled ? "opacity-50 pointer-events-none" : ""
          }`}
      >
        <label className="block mb-2 text-lg">{label}</label>
        <Select disabled={!isEnabled}>
          <SelectTrigger className="w-full">
            <span>{displayText}</span>
          </SelectTrigger>
          <SelectContent>
            {includeAllOption && (
              <div className="flex items-center">
                <Checkbox
                  checked={allSelected}
                  onCheckedChange={(checked) =>
                    handleSelectAll(key, options, checked)
                  }
                  id={`${key}-select-all`}
                  className="mr-2"
                />
                <label htmlFor={`${key}-select-all`} className="cursor-pointer">
                  Select All
                </label>
              </div>
            )}
            {Array.from(options).map((option) => (
              <div key={option} className="flex items-center p-2">
                <Checkbox
                  checked={filters[key].has(option)}
                  onCheckedChange={(checked) =>
                    handleSelectChange(key, option, checked)
                  }
                  id={`${key}-${option}`}
                  className="mr-2"
                />
                <label htmlFor={`${key}-${option}`} className="cursor-pointer">
                  {option}
                </label>
              </div>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  };
  const renderInternshipsDropdown = () => {
    const allInternships = Array.from(filters.internships);
    const allSelected =
      allInternships.length > 0 &&
      allInternships.every((internship) =>
        filters.selectedInternships.has(internship)
      );

    const handleSelectAllInternships = (checked) => {
      setFilters((prevFilters) => ({
        ...prevFilters,
        selectedInternships: checked
          ? new Set(
            allInternships.filter((internship) => {
              const studentEmail = internship.split(" (")[1].split(")")[0];
              return Array.from(prevFilters.selectedSname).some((s) =>
                s.includes(studentEmail)
              );
            })
          )
          : new Set(),
        selectAll: {
          ...prevFilters.selectAll,
          internships: checked,
        },
      }));
    };

    const handleSelectInternship = (internship, checked) => {
      setFilters((prevFilters) => {
        const newSelectedInternships = new Set(prevFilters.selectedInternships);
        if (checked) {
          newSelectedInternships.add(internship);
        } else {
          newSelectedInternships.delete(internship);
        }
        return {
          ...prevFilters,
          selectedInternships: newSelectedInternships,
          selectAll: {
            ...prevFilters.selectAll,
            internships:
              newSelectedInternships.size ===
              allInternships.filter((internship) => {
                const studentEmail = internship.split(" (")[1].split(")")[0];
                return Array.from(prevFilters.selectedSname).some((s) =>
                  s.includes(studentEmail)
                );
              }).length,
          },
        };
      });
    };

    return (
      <div className="w-full">
        <label className="block mb-2 text-lg">Internships</label>
        <Select>
          <SelectTrigger className="w-full">
            <span>
              {filters.selectedInternships.size > 0
                ? `Selected: ${filters.selectedInternships.size} internships`
                : "Internships"}
            </span>
          </SelectTrigger>
          <SelectContent className="w-full max-h-96 overflow-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2 border">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={handleSelectAllInternships}
                      id="internships-select-all"
                    />
                  </th>
                  <th className="p-2 border">Student</th>
                  <th className="p-2 border">Company</th>
                  <th className="p-2 border">Job Title</th>
                </tr>
              </thead>
              <tbody>
                {allInternships.map((internship) => {
                  const [studentInfo, internshipDetails] = internship.split(
                    " - Internship Details : "
                  );
                  const [companyName, jobTitle] =
                    internshipDetails.split(" - ");
                  return (
                    <tr key={internship} className="hover:bg-gray-50">
                      <td className="p-2 border">
                        <Checkbox
                          checked={filters.selectedInternships.has(internship)}
                          onCheckedChange={(checked) =>
                            handleSelectInternship(internship, checked)
                          }
                          id={`internship-${internship}`}
                        />
                      </td>
                      <td className="p-2 border">{studentInfo}</td>
                      <td className="p-2 border">{companyName}</td>
                      <td className="p-2 border">{jobTitle}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </SelectContent>
        </Select>
      </div>
    );
  };

  const renderStudentNameDropdown = () => {
    const allStudents = Array.from(filters.sName);
    const allSelected =
      allStudents.length > 0 &&
      allStudents.every((student) => filters.selectedSname.has(student));

    const handleSelectAllStudents = (checked) => {
      setFilters((prevFilters) => {
        const newSelectedStudents = checked ? new Set(allStudents) : new Set();
        const updatedState = {
          ...prevFilters,
          selectedSname: newSelectedStudents,
          selectAll: {
            ...prevFilters.selectAll,
            sName: checked,
          },
        };

        // Clear all related fields if deselecting all students
        if (!checked) {
          updatedState.selectedInternships = new Set();
          updatedState.selectedProgrammingLanguages = new Set();
          updatedState.selectedToolsTechnologies = new Set();
          updatedState.selectedOthers = new Set();
          updatedState.selectedSoftSkills = new Set();
        }

        // Update lower-level filters based on the updated selectedSname
        return updateLowerLevelFilters(updatedState, filteredData);
      });
    };

    const handleSelectStudent = (student, checked) => {
      setFilters((prevFilters) => {
        const newSelectedStudents = new Set(prevFilters.selectedSname);
        if (checked) {
          newSelectedStudents.add(student);
        } else {
          newSelectedStudents.delete(student);
        }

        const updatedState = {
          ...prevFilters,
          selectedSname: newSelectedStudents,
          selectAll: {
            ...prevFilters.selectAll,
            sName: newSelectedStudents.size === allStudents.length,
          },
        };
        if (!checked) {
          // Update other fields based on the selected/deselected student
          const studentEmail = student.split(" (")[1].split(")")[0];
          [
            "internships",
            "programmingLanguages",
            "toolsTechnologies",
            "others",
            "softSkills",
          ].forEach((field) => {
            const selectedField = `selected${field.charAt(0).toUpperCase() + field.slice(1)
              }`;
            updatedState[selectedField] = new Set(
              Array.from(prevFilters[selectedField]).filter((item) => {
                const itemEmail = item.split(" (")[1].split(")")[0];
                return itemEmail !== studentEmail || checked;
              })
            );
          });
        }
        return updatedState;
      });
    };

    return (
      <div className="w-full">
        <label className="block mb-2 text-lg">Student Name</label>
        <Select>
          <SelectTrigger className="w-full">
            <span>
              {filters.selectedSname.size > 0
                ? `Selected: ${filters.selectedSname.size} students`
                : "Student Name"}
            </span>
          </SelectTrigger>
          <SelectContent className="w-full max-h-96 overflow-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2 border">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={handleSelectAllStudents}
                      id="students-select-all"
                    />
                  </th>
                  <th className="p-2 border">Name</th>
                  <th className="p-2 border">Email</th>
                  <th className="p-2 border">UG CGPA</th>
                  <th className="p-2 border">SSLC</th>
                  <th className="p-2 border">HSLC</th>
                </tr>
              </thead>
              <tbody>
                {allStudents.map((student) => {
                  const [name, details] = student.split(" (");
                  const [email, scores] = details.split(") - ");
                  const [ug, sslc, hslc] = scores.split(", ");
                  return (
                    <tr key={student} className="hover:bg-gray-50">
                      <td className="p-2 border">
                        <Checkbox
                          checked={filters.selectedSname.has(student)}
                          onCheckedChange={(checked) =>
                            handleSelectStudent(student, checked)
                          }
                          id={`student-${student}`}
                        />
                      </td>
                      <td className="p-2 border">{name}</td>
                      <td className="p-2 border">{email}</td>
                      <td className="p-2 border">{ug}</td>
                      <td className="p-2 border">{sslc}</td>
                      <td className="p-2 border">{hslc}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </SelectContent>
        </Select>
      </div>
    );
  };
  const renderToolsTechnologiesDropdown = () => {
    const allTools = Array.from(filters.toolsTechnologies);
    const allSelected =
      allTools.length > 0 &&
      allTools.every((tool) => filters.selectedToolsTechnologies.has(tool));

    const handleSelectAllTools = (checked) => {
      setFilters((prevFilters) => ({
        ...prevFilters,
        selectedToolsTechnologies: checked
          ? new Set(
            allTools.filter((tools) => {
              const studentEmail = tools.split(" (")[1].split(")")[0];
              return Array.from(prevFilters.selectedSname).some((s) =>
                s.includes(studentEmail)
              );
            })
          )
          : new Set(),
        selectAll: {
          ...prevFilters.selectAll,
          toolsTechnologies: checked,
        },
      }));
    };

    const handleSelectTool = (tool, checked) => {
      setFilters((prevFilters) => {
        const newSelectedTools = new Set(prevFilters.selectedToolsTechnologies);
        if (checked) {
          newSelectedTools.add(tool);
        } else {
          newSelectedTools.delete(tool);
        }
        return {
          ...prevFilters,
          selectedToolsTechnologies: newSelectedTools,
          selectAll: {
            ...prevFilters.selectAll,
            toolsTechnologies:
              newSelectedTools.size ===
              allTools.filter((tools) => {
                const studentEmail = tools.split(" (")[1].split(")")[0];
                return Array.from(prevFilters.selectedSname).some((s) =>
                  s.includes(studentEmail)
                );
              }).length,
          },
        };
      });
    };

    return (
      <div className="w-full">
        <label className="block mb-2 text-lg">Tools & Technologies</label>
        <Select>
          <SelectTrigger className="w-full">
            <span>
              {filters.selectedToolsTechnologies.size > 0
                ? `Selected: ${filters.selectedToolsTechnologies.size} tools`
                : "Tools & Technologies"}
            </span>
          </SelectTrigger>
          <SelectContent className="w-full max-h-96 overflow-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2 border">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={handleSelectAllTools}
                      id="tools-select-all"
                    />
                  </th>
                  <th className="p-2 border">Student</th>
                  <th className="p-2 border">Tool/Technology</th>
                </tr>
              </thead>
              <tbody>
                {allTools.map((tool) => {
                  const [student, toolInfo] = tool.split(
                    " - Tools & Technologies : "
                  );
                  return (
                    <tr key={tool} className="hover:bg-gray-50">
                      <td className="p-2 border">
                        <Checkbox
                          checked={filters.selectedToolsTechnologies.has(tool)}
                          onCheckedChange={(checked) =>
                            handleSelectTool(tool, checked)
                          }
                          id={`tool-${tool}`}
                        />
                      </td>
                      <td className="p-2 border">{student}</td>
                      <td className="p-2 border">{toolInfo}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </SelectContent>
        </Select>
      </div>
    );
  };
  const renderProgrammingLanguagesDropdown = () => {
    const allLanguages = Array.from(filters.programmingLanguages);
    const allSelected =
      allLanguages.length > 0 &&
      allLanguages.every((lang) =>
        filters.selectedProgrammingLanguages.has(lang)
      );

    const handleSelectAllLanguages = (checked) => {
      setFilters((prevFilters) => ({
        ...prevFilters,
        selectedProgrammingLanguages: checked
          ? new Set(
            allLanguages.filter((lang) => {
              const studentEmail = lang.split(" (")[1].split(")")[0];
              return Array.from(prevFilters.selectedSname).some((s) =>
                s.includes(studentEmail)
              );
            })
          )
          : new Set(),
        selectAll: {
          ...prevFilters.selectAll,
          programmingLanguages: checked,
        },
      }));
    };

    const handleSelectLanguage = (lang, checked) => {
      setFilters((prevFilters) => {
        const newSelectedLanguages = new Set(
          prevFilters.selectedProgrammingLanguages
        );
        if (checked) {
          newSelectedLanguages.add(lang);
        } else {
          newSelectedLanguages.delete(lang);
        }
        return {
          ...prevFilters,
          selectedProgrammingLanguages: newSelectedLanguages,
          selectAll: {
            ...prevFilters.selectAll,
            programmingLanguages:
              newSelectedLanguages.size ===
              allLanguages.filter((lang) => {
                const studentEmail = lang.split(" (")[1].split(")")[0];
                return Array.from(prevFilters.selectedSname).some((s) =>
                  s.includes(studentEmail)
                );
              }).length,
          },
        };
      });
    };

    return (
      <div className="w-full">
        <label className="block mb-2 text-lg">Programming Languages</label>
        <Select>
          <SelectTrigger className="w-full">
            <span>
              {filters.selectedProgrammingLanguages.size > 0
                ? `Selected: ${filters.selectedProgrammingLanguages.size} languages`
                : "Programming Languages"}
            </span>
          </SelectTrigger>
          <SelectContent className="w-full max-h-96 overflow-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2 border">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={handleSelectAllLanguages}
                      id="languages-select-all"
                    />
                  </th>
                  <th className="p-2 border">Student</th>
                  <th className="p-2 border">Language</th>
                </tr>
              </thead>
              <tbody>
                {allLanguages.map((lang) => {
                  const [student, language] = lang.split(
                    " - Programming Languages : "
                  );
                  return (
                    <tr key={lang} className="hover:bg-gray-50">
                      <td className="p-2 border">
                        <Checkbox
                          checked={filters.selectedProgrammingLanguages.has(
                            lang
                          )}
                          onCheckedChange={(checked) =>
                            handleSelectLanguage(lang, checked)
                          }
                          id={`lang-${lang}`}
                        />
                      </td>
                      <td className="p-2 border">{student}</td>
                      <td className="p-2 border">{language}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </SelectContent>
        </Select>
      </div>
    );
  };
  const renderOtherSkillsDropdown = () => {
    const allSkills = Array.from(filters.others);
    const allSelected =
      allSkills.length > 0 &&
      allSkills.every((skill) => filters.selectedOthers.has(skill));

    const handleSelectAllSkills = (checked) => {
      setFilters((prevFilters) => ({
        ...prevFilters,
        selectedOthers: checked
          ? new Set(
            allSkills.filter((skill) => {
              const studentEmail = skill.split(" (")[1].split(")")[0];
              return Array.from(prevFilters.selectedSname).some((s) =>
                s.includes(studentEmail)
              );
            })
          )
          : new Set(),
        selectAll: {
          ...prevFilters.selectAll,
          others: checked,
        },
      }));
    };

    const handleSelectSkill = (skill, checked) => {
      setFilters((prevFilters) => {
        const newSelectedSkills = new Set(prevFilters.selectedOthers);
        if (checked) {
          newSelectedSkills.add(skill);
        } else {
          newSelectedSkills.delete(skill);
        }
        return {
          ...prevFilters,
          selectedOthers: newSelectedSkills,
          selectAll: {
            ...prevFilters.selectAll,
            others:
              newSelectedSkills.size ===
              allSkills.filter((skill) => {
                const studentEmail = skill.split(" (")[1].split(")")[0];
                return Array.from(prevFilters.selectedSname).some((s) =>
                  s.includes(studentEmail)
                );
              }).length,
          },
        };
      });
    };

    return (
      <div className="w-full">
        <label className="block mb-2 text-lg">Other Skills</label>
        <Select>
          <SelectTrigger className="w-full">
            <span>
              {filters.selectedOthers.size > 0
                ? `Selected: ${filters.selectedOthers.size} skills`
                : "Other Skills"}
            </span>
          </SelectTrigger>
          <SelectContent className="w-full max-h-96 overflow-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2 border">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={handleSelectAllSkills}
                      id="other-skills-select-all"
                    />
                  </th>
                  <th className="p-2 border">Student</th>
                  <th className="p-2 border">Skill</th>
                </tr>
              </thead>
              <tbody>
                {allSkills.map((skill) => {
                  const [student, skillInfo] = skill.split(" - Others : ");
                  return (
                    <tr key={skill} className="hover:bg-gray-50">
                      <td className="p-2 border">
                        <Checkbox
                          checked={filters.selectedOthers.has(skill)}
                          onCheckedChange={(checked) =>
                            handleSelectSkill(skill, checked)
                          }
                          id={`skill-${skill}`}
                        />
                      </td>
                      <td className="p-2 border">{student}</td>
                      <td className="p-2 border">{skillInfo}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </SelectContent>
        </Select>
      </div>
    );
  };
  const renderSoftSkillsDropdown = () => {
    const allSoftSkills = Array.from(filters.softSkills);
    const allSelected =
      allSoftSkills.length > 0 &&
      allSoftSkills.every((skill) => filters.selectedSoftSkills.has(skill));

    const handleSelectAllSoftSkills = (checked) => {
      setFilters((prevFilters) => ({
        ...prevFilters,
        selectedSoftSkills: checked
          ? new Set(
            allSoftSkills.filter((skill) => {
              const studentEmail = skill.split(" (")[1].split(")")[0];
              return Array.from(prevFilters.selectedSname).some((s) =>
                s.includes(studentEmail)
              );
            })
          )
          : new Set(),
        selectAll: {
          ...prevFilters.selectAll,
          softSkills: checked,
        },
      }));
    };

    const handleSelectSoftSkill = (skill, checked) => {
      setFilters((prevFilters) => {
        const newSelectedSoftSkills = new Set(prevFilters.selectedSoftSkills);
        if (checked) {
          newSelectedSoftSkills.add(skill);
        } else {
          newSelectedSoftSkills.delete(skill);
        }
        return {
          ...prevFilters,
          selectedSoftSkills: newSelectedSoftSkills,
          selectAll: {
            ...prevFilters.selectAll,
            softSkills:
              newSelectedSoftSkills.size ===
              allSoftSkills.filter((skill) => {
                const studentEmail = skill.split(" (")[1].split(")")[0];
                return Array.from(prevFilters.selectedSname).some((s) =>
                  s.includes(studentEmail)
                );
              }).length,
          },
        };
      });
    };

    return (
      <div className="w-full">
        <label className="block mb-2 text-lg">Soft Skills</label>
        <Select>
          <SelectTrigger className="w-full">
            <span>
              {filters.selectedSoftSkills.size > 0
                ? `Selected: ${filters.selectedSoftSkills.size} soft skills`
                : "Soft Skills"}
            </span>
          </SelectTrigger>
          <SelectContent className="w-full max-h-96 overflow-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-2 border">
                    <Checkbox
                      checked={allSelected}
                      onCheckedChange={handleSelectAllSoftSkills}
                      id="soft-skills-select-all"
                    />
                  </th>
                  <th className="p-2 border">Student</th>
                  <th className="p-2 border">Soft Skill</th>
                </tr>
              </thead>
              <tbody>
                {allSoftSkills.map((skill) => {
                  const [student, softSkill] = skill.split(" - Softskill : ");
                  return (
                    <tr key={skill} className="hover:bg-gray-50">
                      <td className="p-2 border">
                        <Checkbox
                          checked={filters.selectedSoftSkills.has(skill)}
                          onCheckedChange={(checked) =>
                            handleSelectSoftSkill(skill, checked)
                          }
                          id={`skill-${skill}`}
                        />
                      </td>
                      <td className="p-2 border">{student}</td>
                      <td className="p-2 border">{softSkill}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </SelectContent>
        </Select>
      </div>
    );
  };

  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold">Student Report Access</h1>
      <div className="grid grid-cols-3 gap-4 mt-4">
        {renderDropdown(
          filters.uniqueYears,
          "Batch",
          "selectedYear",
          true,
          true
        )}
        {renderDropdown(
          filters.uniqueDegrees,
          "Degree",
          "selectedDegree",
          true,
          true,
          filters.selectedYear.size > 0
        )}
        {renderDropdown(
          filters.uniqueDepartments,
          "Department",
          "selectedDepartments",
          true,
          true,
          filters.selectedDegree.size > 0
        )}
        {renderDropdown(
          filters.ugCgpas,
          "UG CGPA",
          "selectedUgCgpa",
          true,
          true
        )}
        {renderDropdown(filters.sslcs, "SSLC", "selectedSslc", true, true)}
        {renderDropdown(filters.hslcs, "HSLC", "selectedHslc", true, true)}
        {renderDropdown(
          filters.pgCgpas,
          "PG CGPA",
          "selectedPgCgpa",
          true,
          true
        )}
        {renderStudentNameDropdown()}
        {renderInternshipsDropdown()}
        {renderProgrammingLanguagesDropdown()}
        {renderToolsTechnologiesDropdown()}
        {renderOtherSkillsDropdown()}
        {renderSoftSkillsDropdown()}
      </div>
      <div className="mt-8">
        <button
          onClick={handleExport}
          disabled={!isFiltersSelected()}
          className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded disabled:cursor-not-allowed disabled:opacity-50"
        >
          Export to Excel
        </button>
      </div>
    </div>
  );
};

export default StudentReportAccess;
