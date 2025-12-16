import React from 'react';
import { Mail, Phone, MapPin, Linkedin, Github, Plus, X, Edit } from 'lucide-react';
 
const Resume = () => {
  return (
    <div className="flex">
      {/* Left Side */}
      <div className="w-1/3 bg-[#F7EED3] p-6">
        {/* Profile Picture */}
        <div className="flex justify-center mb-6">
          <img
            src="https://via.placeholder.com/100"
            alt="Profile"
            className="rounded-full w-32 h-32 border-4 border-[#6C4E31]"
          />
        </div>
 
        {/* Contact List */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-3">Contact Details</h2>
          <div className="flex flex-col space-y-3">
            <div className="flex items-center text-[#6C4E31]">
              <Mail size={20} className="mr-3" /> <span>royce15@gmail.com</span>
            </div>
            <div className="flex items-center text-[#6C4E31]">
              <Phone size={20} className="mr-3" /> <span>+1-234-567-8901</span>
            </div>
            <div className="flex items-center text-[#6C4E31]">
              <MapPin size={20} className="mr-3" /> <span>123 Main St, Anytown, USA</span>
            </div>
            <div className="flex items-center text-[#6C4E31]">
              <Linkedin size={20} className="mr-3" /> <span>linkedin.com/in/rohanroyce</span>
            </div>
            <div className="flex items-center text-[#6C4E31]">
              <Github size={20} className="mr-3" /> <span>github.com/rohanroyce</span>
            </div>
          </div>
        </div>
 
        {/* Education List */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-3">Education</h2>
          <ul className="list-disc pl-5 text-[#6C4E31]">
            <li>
              <strong>Master of Science in Computer Science</strong>, XYZ University, 2020
            </li>
            <li>
              <strong>Bachelor of Science in Computer Science</strong>, ABC College, 2018
            </li>
          </ul>
        </div>
 
        {/* Skills List */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-3">Skills</h2>
          <ul className="list-disc pl-5 text-[#6C4E31]">
            <li>React.js, Next.js</li>
            <li>JavaScript, TypeScript</li>
            <li>HTML, CSS, Tailwind CSS</li>
            <li>REST APIs, GraphQL</li>
          </ul>
        </div>
      </div>
 
      {/* Right Side */}
      <div className="w-2/3 bg-white p-6">
        {/* Header Section */}
        <div className="relative mb-6">
          <div className="absolute -top-6 left-0 right-0">
            <div className="bg-[#FFF8E8] p-4 rounded shadow-md">
              <h1 className="text-3xl font-bold">Rohan Royce</h1>
              <p className="text-xl font-semibold">React.js Developer</p>
              <p className="mt-4">
                A highly motivated and experienced React.js Developer with a passion for building dynamic, responsive, and user-friendly applications. Skilled in integrating frontend technologies with back-end systems and creating seamless user experiences.
              </p>
            </div>
          </div>
        </div>
 
        {/* Experience List */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-3">Work Experience</h2>
          <ul className="list-disc pl-5 text-[#6C4E31]">
            <li>
              <strong>Software Engineer</strong>, Tech Company, 2021 - Present
              <ul className="list-disc pl-5 mt-1">
                <li>Developed and maintained React applications.</li>
                <li>Implemented user interfaces and integrated APIs.</li>
              </ul>
            </li>
            <li>
              <strong>Junior Developer</strong>, Another Company, 2019 - 2021
              <ul className="list-disc pl-5 mt-1">
                <li>Assisted in frontend development and bug fixing.</li>
                <li>Contributed to the design and development of features.</li>
              </ul>
            </li>
          </ul>
        </div>
 
        {/* Languages List */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-3">Languages</h2>
          <ul className="list-disc pl-5 text-[#6C4E31]">
            <li>English (Fluent)</li>
            <li>Spanish (Intermediate)</li>
          </ul>
        </div>
 
        {/* References List */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold mb-3">References</h2>
          <ul className="list-disc pl-5 text-[#6C4E31]">
            <li>Available upon request.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
 
export default Resume;