import { fetchUsers, User } from "@/redux/slice/addUser/adduser";
import { AppDispatch, RootState } from "@/redux/store";
import axios from "axios";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

function StaffPage() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch<AppDispatch>();
  const users = useSelector((state: RootState) => state.userAccess.users);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const detailsRef = useRef<HTMLDivElement>(null);
  const [profileImageHeight, setProfileImageHeight] = useState(200);

  useEffect(() => {
    if (id && users.length > 0) {
      const foundUser = users.find((user: User) => user._id === id);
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
    function handleResize() {
      if (detailsRef.current) {
        const detailsHeight = detailsRef.current.clientHeight;
        setProfileImageHeight(detailsHeight);
      }
    }
    window.addEventListener("resize", handleResize);
    handleResize(); // Initial adjustment
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
    <div style={styles.pageContainer}>
      <div style={styles.cardContainer}>
        <div style={styles.header}>
          <img
            style={styles.logo}
            src="https://th.bing.com/th/id/OIP.Le4sT5Qw94tY2US9tNaktgAAAA?w=176&h=180&c=7&r=0&o=5&dpr=1.5&pid=1.7"
            alt="School Logo"
          />
          <h1 style={styles.schoolName}>SmartCliff Placement Hub</h1>
        </div>
        <div style={styles.cardBody}>
          <div style={styles.imageContainer}>
            <img
              style={styles.profileImage}
              src={user.profile || "/default-profile.png"}
              alt="User Image"
            />
          </div>
          <div style={styles.detailsContainer} ref={detailsRef}>
            <h2 style={styles.cardTitle}>{user.designation}</h2>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Name:</span>
              <span style={styles.detailValue}>
                {user.firstName} {user.lastName}
              </span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Emp.id:</span>
              <span style={styles.detailValue}>{user.empid}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Department:</span>
              <span style={styles.detailValue}>{user.department}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Role:</span>
              <span style={styles.detailValue}>{user.role?.role}</span>
            </div>
          </div>
        </div>
        <div style={styles.footer}>
          <img
            style={styles.barcode}
            src="https://via.placeholder.com/100x30"
            alt="Barcode"
          />
        </div>
      </div>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  pageContainer: {
    width: "100%",
    height: "100vh",
    backgroundImage: "url('/staff.jpg')",
    backgroundSize: "cover",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
  },
  cardContainer: {
    width: "350px",
    height: "auto",
    margin: "20px",
    border: "1px solid #333A73",
    borderRadius: "10px",
    overflow: "hidden",
    fontFamily: "Arial, sans-serif",
    position: "relative",
    backgroundColor: "#fff",
    boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "10px 0",
    background: "#FBA834",
    borderBottom: "5px solid #333A73",
  },
  logo: {
    width: "80px",
    height: "80px",
    borderRadius: "50%",
    marginBottom: "10px",
  },
  schoolName: {
    fontSize: "1.5rem",
    color: "#000",
    textAlign: "center",
  },
  cardBody: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "20px",
  },
  imageContainer: {
    marginBottom: "20px",
  },
  profileImage: {
    width: "150px",
    height: "150px",
    borderRadius: "10px",
  },
  detailsContainer: {
    textAlign: "left",
    width: "100%",
  },
  cardTitle: {
    backgroundColor: "#FBA834",
    padding: "5px 10px",
    color: "#fff",
    borderRadius: "5px",
    display: "inline-block",
    marginBottom: "10px",
    textAlign: "center",
    fontSize: "1.2rem",
  },
  detailItem: {
    display: "flex",
    marginBottom: "10px",
    color: "#333",
    padding: "5px 0",
  },
  detailLabel: {
    fontWeight: "bold",
    marginRight: "5px",
    color: "#333A73",
  },
  detailValue: {
    color: "#555",
  },
  footer: {
    padding: "10px 20px",
    backgroundColor: "#333A73",
    display: "flex",
    justifyContent: "center",
  },
  barcode: {
    width: "100px",
    height: "30px",
  },
};

export default StaffPage;
