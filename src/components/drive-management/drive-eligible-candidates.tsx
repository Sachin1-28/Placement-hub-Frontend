"use client";

import React, { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "../ui/pagination";
import { fetchEducationInfo } from "@/redux/slice/educationInfo/educationInfo";
import { resetSignIn, userVerify } from "@/redux/slice/user/user";
import { useRouter } from "next/navigation";
import { useCookies } from "react-cookie";
import { getAllDrive } from "@/redux/slice/drive/drive";

interface Drive {
  _id: string;
  driveId: string;
  driveTitle: string;
  institution?: { _id: string };
  eligibleCandidates: Candidate[];
}

interface Candidate {
  _id: string;
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  email: string;
  phone: string;
  degree: string;
  department: string;
}

interface User {
  user?: {
    institution?: { _id: string };
  };
}

export default function DriveEligibleCandidate() {
  const dispatch = useAppDispatch();
  const { drives, loading } = useAppSelector((state) => state.drives);
  const router = useRouter();
  const [cookies] = useCookies(["token"]);
  const loggedInUser = useAppSelector((state) => state.userSignIn.user) as User;

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [expandedDriveId, setExpandedDriveId] = useState<string | null>(null);

  const itemsPerPage = 4;

  useEffect(() => {
    if (!cookies.token) {
      dispatch(resetSignIn());
      router.push("/");
    } else {
      dispatch(userVerify({ token: cookies.token }));
    }
  }, [cookies.token, dispatch, router]);

  useEffect(() => {
    dispatch(getAllDrive());
  }, [dispatch]);

  const filteredDrives = drives
    .filter(
      (info: Drive) =>
        info.driveTitle.toLowerCase().includes(searchQuery.toLowerCase()) &&
        info.institution?._id === loggedInUser.user?.institution?._id
    )
    .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleSearchInputChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearchQuery(event.target.value);
    setCurrentPage(1);
  };

  const paginate = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handleDriveClick = (driveId: string) => {
    setExpandedDriveId((prevId) => (prevId === driveId ? null : driveId));
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <>
      <Card className="w-full max-w-3xl p-4 shadow-md w-[850px]">
        <CardContent>
          <div className="max-h-110">
            <div className="mb-4">
              <Input
                type="text"
                placeholder="Search by Drive name..."
                value={searchQuery}
                onChange={handleSearchInputChange}
                className="border px-2 py-1 rounded-md"
              />
            </div>
            <Table>
              <TableCaption>Drive Information</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Drive ID</TableHead>
                  <TableHead>Drive Title</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDrives.map((info: Drive) => (
                  <React.Fragment key={info._id}>
                    <TableRow
                      onClick={() => handleDriveClick(info._id)}
                      className="cursor-pointer"
                    >
                      <TableCell className="font-medium">
                        {info.driveId}
                      </TableCell>
                      <TableCell>{info.driveTitle}</TableCell>
                    </TableRow>
                    {expandedDriveId === info._id && (
                      <TableRow>
                        <TableCell colSpan={2}>
                          <Card className="w-full mt-2">
                            <CardContent>
                              <Table>
                                <TableCaption>
                                  Eligible Candidates for {info.driveTitle}
                                </TableCaption>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>First Name</TableHead>
                                    <TableHead>Last Name</TableHead>
                                    <TableHead>Date of Birth</TableHead>
                                    <TableHead>Gender</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Phone</TableHead>
                                    <TableHead>Degree</TableHead>
                                    <TableHead>Department</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {info.eligibleCandidates
                                    .slice(
                                      (currentPage - 1) * itemsPerPage,
                                      currentPage * itemsPerPage
                                    )
                                    .map((candidate) => (
                                      <TableRow key={candidate._id}>
                                        <TableCell>
                                          {candidate.firstName}
                                        </TableCell>
                                        <TableCell>
                                          {candidate.lastName}
                                        </TableCell>
                                        <TableCell>{candidate.dob}</TableCell>
                                        <TableCell>
                                          {candidate.gender}
                                        </TableCell>
                                        <TableCell>{candidate.email}</TableCell>
                                        <TableCell>{candidate.phone}</TableCell>
                                        <TableCell>
                                          {candidate.degree}
                                        </TableCell>
                                        <TableCell>
                                          {candidate.department}
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                </TableBody>
                              </Table>
                              {info.eligibleCandidates.length >
                                itemsPerPage && (
                                <div className="flex justify-center mt-4">
                                  <Pagination>
                                    <PaginationContent>
                                      <PaginationItem>
                                        <PaginationPrevious
                                          href="#"
                                          onClick={() =>
                                            paginate(currentPage - 1)
                                          }
                                          disabled={currentPage === 1}
                                        />
                                      </PaginationItem>
                                      {Math.ceil(
                                        info.eligibleCandidates.length /
                                          itemsPerPage
                                      ) > 1 && (
                                        <>
                                          {Array.from(
                                            {
                                              length: Math.ceil(
                                                info.eligibleCandidates.length /
                                                  itemsPerPage
                                              ),
                                            },
                                            (_, i) => (
                                              <PaginationItem key={i}>
                                                <PaginationLink
                                                  href="#"
                                                  onClick={() =>
                                                    paginate(i + 1)
                                                  }
                                                  className={
                                                    currentPage === i + 1
                                                      ? "font-bold"
                                                      : ""
                                                  }
                                                >
                                                  {i + 1}
                                                </PaginationLink>
                                              </PaginationItem>
                                            )
                                          )}
                                        </>
                                      )}
                                      <PaginationItem>
                                        <PaginationNext
                                          href="#"
                                          onClick={() =>
                                            paginate(currentPage + 1)
                                          }
                                          disabled={
                                            currentPage ===
                                            Math.ceil(
                                              info.eligibleCandidates.length /
                                                itemsPerPage
                                            )
                                          }
                                        />
                                      </PaginationItem>
                                    </PaginationContent>
                                  </Pagination>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        </TableCell>
                      </TableRow>
                    )}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      <div className="flex justify-center mt-4">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
              />
            </PaginationItem>
            {drives.length > itemsPerPage && (
              <>
                {Array.from(
                  { length: Math.ceil(drives.length / itemsPerPage) },
                  (_, i) => (
                    <PaginationItem key={i}>
                      <PaginationLink
                        href="#"
                        onClick={() => paginate(i + 1)}
                        className={currentPage === i + 1 ? "font-bold" : ""}
                      >
                        {i + 1}
                      </PaginationLink>
                    </PaginationItem>
                  )
                )}
              </>
            )}
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={() => paginate(currentPage + 1)}
                disabled={
                  currentPage === Math.ceil(drives.length / itemsPerPage)
                }
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </>
  );
}
