"use client"
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CheckCircle, CircleX } from "lucide-react";
import Sidebar from "../sidebar";

const batches = [
  {
    batch: "2021",
    degree: "B.E",
    department: "CSE",
    registered: "10",
    notregistered: "40",
    verified: "8",
    notverified: "2",
  },
  {
    batch: "2022",
    degree: "B.E",
    department: "ECE",
    registered: "5",
    notregistered: "40",
    verified: "8",
    notverified: "2",
  },
  {
    batch: "2021",
    degree: "B.E",
    department: "CSE",
    registered: "10",
    notregistered: "40",
    verified: "8",
    notverified: "2",
  },
  {
  batch: "2022",
  degree: "B.E",
  department: "ECE",
  registered: "5",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
}, {
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2022",
  degree: "B.E",
  department: "ECE",
  registered: "5",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
}, {
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2022",
  degree: "B.E",
  department: "ECE",
  registered: "5",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
}, {
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2022",
  degree: "B.E",
  department: "ECE",
  registered: "5",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
}, {
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2022",
  degree: "B.E",
  department: "ECE",
  registered: "5",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
}, {
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2022",
  degree: "B.E",
  department: "ECE",
  registered: "5",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
}, {
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2022",
  degree: "B.E",
  department: "ECE",
  registered: "5",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
{
  batch: "2021",
  degree: "B.E",
  department: "CSE",
  registered: "10",
  notregistered: "40",
  verified: "8",
  notverified: "2",
},
  
  
 
];

export function PlacementDetailsBatch() {
  return (
   
   
    <div className="relative flex flex-col "style={{minHeight: "87vh",  overflow: "hidden"}}>
{/* Background Image with Blur */}
<div
  className="absolute inset-0 bg-cover bg-center z-0"
  style={{
    backgroundImage: "url('/control-background-1.jpeg')",
    filter: "blur(8px)", // Apply blur here
    backgroundSize: "cover",
    backgroundPosition: "center",
  }}
></div>
      <div className="flex-1 flex flex-col justify-center p-6 z-10">
        <h2 className="scroll-m-20 border-b border-black pb-2 text-3xl font-semibold tracking-tight first:mt-0 text-center mb-6">
          Placement Batch Details
        </h2>
        <Card className="shadow-xl mx-auto bg-white rounded-lg overflow-x-auto" style={{width: "100%" , maxHeight:"60vh" ,boxShadow: "0px 4px 8px grey" }}>
        <div className="overflow-x-auto">
          <Table className="table table-striped table-bordered shadow-xl w-full overflow-x-auto">
            <TableCaption className="text-center font-semibold my-4">
              A list of your recent batches
            </TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead rowSpan={2} className="text-center px-4 py-2 border text-white" style={{background:"#061133"}}>
                  Batch
                </TableHead>             
                <TableHead rowSpan={2} className="text-center px-4 py-2 border text-white" style={{background:"#061133"}}>
                  Degree
                </TableHead>
                <TableHead rowSpan={2} className="text-center px-4 py-2 border  text-white" style={{background:"#061133"}}>
                  Department
                </TableHead>
                <TableHead colSpan={2} className="text-center px-4 py-2 border  text-white" style={{background:"#061133"}}>
                  Status
                </TableHead>
                <TableHead colSpan={2} className="text-center px-4 py-2 border  text-white"style={{background:"#061133"}}>
                  Verification
                </TableHead>
                <TableHead rowSpan={2} className="text-center px-4 py-2 border  text-white" style={{background:"#061133"}}>
                  Action
                </TableHead>
              </TableRow>
              <TableRow>
                <TableHead className="text-center px-4 py-2 border  text-white" style={{background:"#061133"}}>
                  Registered
                </TableHead>
                <TableHead className="text-center px-4 py-2 border  text-white" style={{background:"#061133"}}>
                  Not Registered
                </TableHead>
                <TableHead className="text-center px-4 py-2 border  text-white" style={{background:"#061133"}}>
                  Verified
                </TableHead>
                <TableHead className="text-center px-4 py-2 border  text-white" style={{background:"#061133"}}>
                  Not Verified
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="overflow-y-auto" style={{ maxHeight: "40vh" }}>
              {batches.map((batch) => (
                <TableRow key={batch.batch} className="hover:bg-light">
                  <TableCell className="px-4 py-2 border font-semibold text-center">
                    {batch.batch}
                  </TableCell>
                  <TableCell className="px-4 py-2 border text-center">
                    {batch.degree}
                  </TableCell>
                  <TableCell className="px-4 py-2 border text-center">
                    {batch.department}
                  </TableCell>
                  <TableCell className="px-4 py-2 border text-center">
                    {batch.registered}
                  </TableCell>
                  <TableCell className="px-4 py-2 border text-center">
                    {batch.notregistered}
                  </TableCell>
                  <TableCell className="px-4 py-2 border text-center">
                    {batch.verified}
                  </TableCell>
                  <TableCell className="px-4 py-2 border text-center">
                    {batch.notverified}
                  </TableCell>
                  <TableCell className="px-4 py-2 border text-center">
                    <div className="flex justify-center">
                      <CheckCircle className="h-5 w-5 text-green-500 mx-2" />
                      <CircleX className="h-5 w-5 text-red-500 mx-2" />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </Card>
      </div>
    </div>
   
  );
}
