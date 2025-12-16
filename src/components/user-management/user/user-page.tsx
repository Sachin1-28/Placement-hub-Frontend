import { fetchUsers } from "@/redux/slice/addUser/adduser";
import axios from "axios";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

function UserPage() {
  const router = useRouter();
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  const users = useSelector((state) => state.userAccess.users);
  const [user, setUser] = useState(null);
  const [placementData, setPlacementData] = useState([]);
  const [matchingUser, setMatchingUser] = useState(null); // State to store matching user details

  useEffect(() => {
    if (id && users.length > 0) {
      const foundUser = users.find((user) => user._id === id);
      if (foundUser) {
        setUser(foundUser);
      } else {
        console.error("User not found");
      }
      setLoading(false);
    }
  }, [id, users]);

  useEffect(() => {
    if (id && users.length === 0) {
      dispatch(fetchUsers());
    }
  }, [dispatch, id, users]);

  useEffect(() => {
    if (user) {
      axios
        .get("http://localhost:5335/getAll/placementregister")
        .then((response) => {
          const fetchedData = response.data.getAllPlacementRegister;
          setPlacementData(fetchedData);

          const match = fetchedData.find(
            (student) =>
              student.firstName === user.firstName &&
              student.lastName === user.lastName &&
              student.institution === user.institution._id
          );
          if (match) {
       
            setMatchingUser(match); // Store the matching user details
          } else {
            console.log(
              "No matching user details found in placement register."
            );
          }
        })
        .catch((error) => {
          console.error("Error fetching placement data:", error);
        });
    }
  }, [user]);

  if (!id) {
    return <p>No user ID provided</p>;
  }

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return <p>User not found</p>;
  }

  return (
    <div>
      <div className="relative mb-3">
        <Image
          src={"/students1.jpg"}
          alt="User Image"
          width={900}
          height={200}
          className="w-full h-auto"
          style={{ height: "180px" }}
        />
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center text-white">
          <div className="text-center">
            <h2 className="text-4xl font-bold ml-5">
              Individual Student Details
            </h2>
            <h6>
              Great things are done by a series of small things brought
              together.
            </h6>
          </div>
        </div>
      </div>

      <style jsx>{`
        .card {
          background-color: white;
          padding: 24px;
          border-radius: 8px;
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.5);
          border-left: 6px solid rgb(251, 168, 52);
          margin-bottom: 24px;
        }
        .profile-picture {
          border: 4px solid rgb(251, 168, 52);
        }
        .header {
          color: rgb(51, 58, 115);
        }
        .sub-header {
          color: rgb(251, 168, 52);
          margin-bottom: 8px;
        }
        .no-details {
          color: red;
          font-weight: bold;
        }
        .detail-text {
          color: rgb(51, 58, 115);
          font-weight: 500;
        }
        .card-section {
          margin-bottom: 16px;
        }
      `}</style>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card flex flex-col lg:flex-row items-center">
          <Image
            src={user.profile || "/default-profile.png"}
            alt="Profile Picture"
            width={100}
            height={100}
            className="rounded-full mb-4 lg:mb-0 lg:mr-4 profile-picture"
          />
          <div>
            <h3 className="text-2xl font-bold mb-1 header">Basic Details</h3>
            <h4 className="text-l font-bold mb-2 sub-header">{user.email}</h4>
            <p className="text-gray-600 mb-0.5 detail-text">
              Name: {user.firstName} {user.lastName}
            </p>
            <p className="text-gray-600 mb-0.5 detail-text">
              Role: {user.role.role}
            </p>
            <p className="text-gray-600 mb-0.5 detail-text">DOB: {user.dob}</p>
            <p className="text-gray-600 mb-0.5 detail-text">
              Gender: {user.gender}
            </p>
            <p className="text-gray-600 mb-0.5 detail-text">
              Address: {user.address}
            </p>
            <p className="text-gray-600 mb-0.5 detail-text">
              Degree: {user.degree}
            </p>
            <p className="text-gray-600 mb-0.5 detail-text">
              Department: {user.department}
            </p>
            {user.educationalBackground?.postgraduate && (
              <p className="text-gray-600 mb-0.5 detail-text">
                Postgraduate College:{" "}
                {user.educationalBackground.postgraduate.collegeName || "N/A"}
              </p>
            )}
          </div>
        </div>

        {/* Right Side: Educational Details */}
        <div className="card">
          {matchingUser ? (
            <>
              {matchingUser.educationalBackground.postgraduate && (
                <div className="card-section">
                  <h3 className="text-2xl font-bold mb-1 header">
                    Postgraduate Details
                  </h3>
                  <p className="text-gray-600 mb-0.5 detail-text">
                    College Name:{" "}
                    {
                      matchingUser.educationalBackground.postgraduate
                        .collegeName
                    }
                  </p>
                  <p className="text-gray-600 mb-0.5 detail-text">
                    Degree:{" "}
                    {matchingUser.educationalBackground.postgraduate.degree}
                  </p>
                  <p className="text-gray-600 mb-0.5 detail-text">
                    Department:{" "}
                    {matchingUser.educationalBackground.postgraduate.department}
                  </p>
                  <p className="text-gray-600 mb-0.5 detail-text">
                    Graduation Year:{" "}
                    {
                      matchingUser.educationalBackground.postgraduate
                        .graduationYear
                    }
                  </p>
                </div>
              )}

              {matchingUser.educationalBackground.undergraduate && (
                <div className="card-section">
                  <h3 className="text-2xl font-bold mb-1 header">
                    Undergraduate Details
                  </h3>
                  <p className="text-gray-600 mb-0.5 detail-text">
                    College Name:{" "}
                    {
                      matchingUser.educationalBackground.undergraduate
                        .collegeName
                    }
                  </p>
                  <p className="text-gray-600 mb-0.5 detail-text">
                    Degree:{" "}
                    {matchingUser.educationalBackground.undergraduate.degree}
                  </p>
                  <p className="text-gray-600 mb-0.5 detail-text">
                    Department:{" "}
                    {
                      matchingUser.educationalBackground.undergraduate
                        .department
                    }
                  </p>
                  <p className="text-gray-600 mb-0.5 detail-text">
                    Graduation Year:{" "}
                    {
                      matchingUser.educationalBackground.undergraduate
                        .graduationYear
                    }
                  </p>
                </div>
              )}

              {!matchingUser.educationalBackground.postgraduate &&
                !matchingUser.educationalBackground.undergraduate &&
                matchingUser.educationalBackground.hslc && (
                  <div className="card-section">
                    <h3 className="text-2xl font-bold mb-1 header">
                      HSLC Details
                    </h3>
                    <p className="text-gray-600 mb-0.5 detail-text">
                      School Name:{" "}
                      {matchingUser.educationalBackground.hslc.schoolName}
                    </p>
                    <p className="text-gray-600 mb-0.5 detail-text">
                      Year of Passing:{" "}
                      {matchingUser.educationalBackground.hslc.yearOfPassing}
                    </p>
                  </div>
                )}
            </>
          ) : (
            <p className="no-details">No educational details found.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default UserPage;
