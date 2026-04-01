import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import StatusBadge from "../../components/StatusBadge";
import Navbar from "../../components/Navbar";

export default function WorkerDashboard() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);

  const pageStyle = {
    minHeight: "100vh",
    background: "#f1f5f9",
  };

  const containerStyle = {
    maxWidth: "1100px",
    margin: "0 auto",
    padding: "20px",
  };

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "20px",
    padding: "20px",
    marginBottom: "20px",
  };

  const summaryGridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
  };

  const summaryCardStyle = {
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "16px",
    padding: "16px",
  };

  const buttonStyle = {
    padding: "10px 16px",
    border: "none",
    borderRadius: "10px",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    marginRight: "10px",
    marginTop: "10px",
  };

  const redButtonStyle = {
    ...buttonStyle,
    background: "#dc2626",
  };

  const avatarStyle = {
    width: "72px",
    height: "72px",
    borderRadius: "50%",
    objectFit: "cover",
    border: "1px solid #cbd5e1",
    marginBottom: "12px",
  };

  const placeholderAvatarStyle = {
    ...avatarStyle,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#e2e8f0",
    color: "#334155",
    fontWeight: "bold",
    fontSize: "24px",
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/");
        return;
      }

      try {
        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          setProfile(userSnap.data());
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const unsubJobs = onSnapshot(collection(db, "jobs"), (snapshot) => {
      const allJobs = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));
      setJobs(allJobs);
    });

    const unsubBids = onSnapshot(collection(db, "bids"), (snapshot) => {
      const allBids = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));
      setBids(allBids);
    });

    return () => {
      unsubJobs();
      unsubBids();
    };
  }, []);

  const logout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const openJobsForMySkill = jobs.filter(
    (job) =>
      job.status === "open" &&
      profile?.skillCategory &&
      job.subCategory === profile.skillCategory
  ).length;

  const activeSelectedJobs = jobs.filter(
    (job) =>
      job.workerId === auth.currentUser?.uid &&
      (job.status === "accepted_by_worker" ||
        job.status === "confirmed_by_client")
  ).length;

  const completedJobs = jobs.filter(
    (job) =>
      job.workerId === auth.currentUser?.uid &&
      job.status === "completed"
  ).length;

  const myBidCount = bids.filter(
    (bid) => bid.workerId === auth.currentUser?.uid
  ).length;

  const acceptedBidCount = bids.filter(
    (bid) =>
      bid.workerId === auth.currentUser?.uid &&
      bid.status === "accepted"
  ).length;

  const numericRating = Number(profile?.rating || 0);
  const ratingStars =
    "★".repeat(Math.max(0, Math.min(5, Math.round(numericRating)))) +
    "☆".repeat(5 - Math.max(0, Math.min(5, Math.round(numericRating))));

  if (loading) {
    return (
      <div style={pageStyle}>
        <Navbar />
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Loading dashboard...</h2>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div style={pageStyle}>
        <Navbar />
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Worker profile not found.</h2>
            <button
              style={buttonStyle}
              onClick={() => navigate("/")}
            >
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <Navbar />

      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Worker Dashboard</h1>

          {profile.profilePhoto ? (
            <img
              src={profile.profilePhoto}
              alt={profile.name || "Worker"}
              style={avatarStyle}
            />
          ) : (
            <div style={placeholderAvatarStyle}>
              {(profile.name || "W").charAt(0).toUpperCase()}
            </div>
          )}

          <p><strong>Name:</strong> {profile.name || "-"}</p>
          <p><strong>Email:</strong> {profile.email || "-"}</p>
          <p><strong>Skill:</strong> {profile.skillCategory || "-"}</p>

          <p>
            <strong>Verification:</strong>{" "}
            <StatusBadge
              type="verification"
              status={profile.verificationStatus || "pending"}
            />
          </p>

          <p>
            <strong>Stage:</strong>{" "}
            <StatusBadge
              type="stage"
              status={profile.stage || "beginner"}
            />
          </p>

          <p>
            <strong>Rating:</strong> {numericRating.toFixed(1)}{" "}
            <span style={{ color: "#f59e0b" }}>{ratingStars}</span>
          </p>

          <button
            style={buttonStyle}
            onClick={() => navigate("/worker/jobs")}
          >
            My Jobs
          </button>

          <button
            style={buttonStyle}
            onClick={() => navigate("/worker/profile")}
          >
            My Profile
          </button>

          <button
            style={buttonStyle}
            onClick={() => navigate("/worker/earnings")}
          >
            Earnings
          </button>

          <button
            style={buttonStyle}
            onClick={() => navigate("/worker/reviews")}
          >
            Reviews
          </button>

          <button
            style={redButtonStyle}
            onClick={logout}
          >
            Logout
          </button>
        </div>

        <div style={summaryGridStyle}>
          <div style={summaryCardStyle}>
            <h3 style={{ marginTop: 0 }}>Open Jobs For My Skill</h3>
            <p>{openJobsForMySkill}</p>
          </div>

          <div style={summaryCardStyle}>
            <h3 style={{ marginTop: 0 }}>Active Selected Jobs</h3>
            <p>{activeSelectedJobs}</p>
          </div>

          <div style={summaryCardStyle}>
            <h3 style={{ marginTop: 0 }}>Completed Jobs</h3>
            <p>{completedJobs}</p>
          </div>

          <div style={summaryCardStyle}>
            <h3 style={{ marginTop: 0 }}>My Offers</h3>
            <p>{myBidCount}</p>
          </div>

          <div style={summaryCardStyle}>
            <h3 style={{ marginTop: 0 }}>Accepted Offers</h3>
            <p>{acceptedBidCount}</p>
          </div>

          <div style={summaryCardStyle}>
            <h3 style={{ marginTop: 0 }}>Total Earnings</h3>
            <p>{profile.totalEarnings ?? 0}</p>
          </div>
        </div>

        <div style={cardStyle}>
          <h2>Quick Worker Summary</h2>
          <p><strong>Phone:</strong> {profile.phone || "-"}</p>
          <p><strong>Address:</strong> {profile.address || "-"}</p>
          <p><strong>Current Location:</strong> {profile.currentLocation || "-"}</p>
          <p><strong>Education:</strong> {profile.educationLevel || "-"}</p>
          <p><strong>Experience:</strong> {profile.experienceYears || "0"} years</p>
          <p><strong>Total Jobs (stored):</strong> {profile.totalJobs ?? 0}</p>
          <p><strong>Reports:</strong> {profile.reports ?? 0}</p>

          {profile.verificationStatus !== "verified" && (
            <p style={{ color: "#dc2626", marginTop: "12px" }}>
              Your account is not fully verified yet. Admin approval is required before full job access.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}