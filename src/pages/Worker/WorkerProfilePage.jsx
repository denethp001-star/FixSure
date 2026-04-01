import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";

export default function WorkerProfilePage() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);

  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [skillCategory, setSkillCategory] = useState("");
  const [currentLocation, setCurrentLocation] = useState("");

  const pageStyle = {
    minHeight: "100vh",
    background: "#f1f5f9",
    padding: "20px",
  };

  const containerStyle = {
    maxWidth: "900px",
    margin: "0 auto",
  };

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "20px",
    padding: "20px",
    marginBottom: "20px",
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

  const greenButtonStyle = {
    ...buttonStyle,
    background: "#16a34a",
  };

  const grayButtonStyle = {
    ...buttonStyle,
    background: "#64748b",
  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    marginTop: "8px",
    boxSizing: "border-box",
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/");
        return;
      }

      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfile(data);
          setPhone(data.phone || "");
          setAddress(data.address || "");
          setEducationLevel(data.educationLevel || "");
          setExperienceYears(data.experienceYears || "");
          setSkillCategory(data.skillCategory || "");
          setCurrentLocation(data.currentLocation || "");
        } else {
          setMessage("Profile not found.");
        }
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleSave = async () => {
    setMessage("");

    if (!auth.currentUser) return;

    try {
      const userRef = doc(db, "users", auth.currentUser.uid);

      await updateDoc(userRef, {
        phone,
        address,
        educationLevel,
        experienceYears,
        skillCategory,
        currentLocation,
      });

      setProfile((prev) => ({
        ...prev,
        phone,
        address,
        educationLevel,
        experienceYears,
        skillCategory,
        currentLocation,
      }));

      setEditMode(false);
      setMessage("Profile updated successfully.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const getVerificationColor = (status) => {
    if (status === "verified") return "#16a34a";
    if (status === "pending") return "#f59e0b";
    if (status === "rejected") return "#dc2626";
    return "#64748b";
  };

  const getStageColor = (stage) => {
    if (stage === "expert") return "#16a34a";
    if (stage === "intermediate") return "#2563eb";
    if (stage === "beginner") return "#f59e0b";
    return "#64748b";
  };

  if (loading) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Loading profile...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Worker Profile</h1>
          <button style={grayButtonStyle} onClick={() => navigate("/worker")}>
            Back to Dashboard
          </button>
          <button style={redButtonStyle} onClick={handleLogout}>
            Logout
          </button>
        </div>

        <div style={cardStyle}>
          {profile ? (
            <>
              <h2>My Details</h2>

              <p><strong>Name:</strong> {profile.name || "-"}</p>
              <p><strong>Email:</strong> {profile.email || "-"}</p>

              {!editMode ? (
                <>
                  <p><strong>Phone:</strong> {profile.phone || "-"}</p>
                  <p><strong>Address:</strong> {profile.address || "-"}</p>
                  <p><strong>Education:</strong> {profile.educationLevel || "-"}</p>
                  <p><strong>Experience:</strong> {profile.experienceYears || "-"} years</p>
                  <p><strong>Skill:</strong> {profile.skillCategory || "-"}</p>
                  <p><strong>Current Location:</strong> {profile.currentLocation || "-"}</p>
                </>
              ) : (
                <>
                  <div style={{ marginTop: "16px" }}>
                    <label>Phone</label>
                    <input
                      style={inputStyle}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>

                  <div style={{ marginTop: "16px" }}>
                    <label>Address</label>
                    <input
                      style={inputStyle}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>

                  <div style={{ marginTop: "16px" }}>
                    <label>Education Level</label>
                    <input
                      style={inputStyle}
                      value={educationLevel}
                      onChange={(e) => setEducationLevel(e.target.value)}
                    />
                  </div>

                  <div style={{ marginTop: "16px" }}>
                    <label>Experience Years</label>
                    <input
                      style={inputStyle}
                      value={experienceYears}
                      onChange={(e) => setExperienceYears(e.target.value)}
                    />
                  </div>

                  <div style={{ marginTop: "16px" }}>
                    <label>Skill Category</label>
                    <input
                      style={inputStyle}
                      value={skillCategory}
                      onChange={(e) => setSkillCategory(e.target.value)}
                    />
                  </div>

                  <div style={{ marginTop: "16px" }}>
                    <label>Current Location</label>
                    <input
                      style={inputStyle}
                      value={currentLocation}
                      onChange={(e) => setCurrentLocation(e.target.value)}
                    />
                  </div>
                </>
              )}

              <p>
                <strong>Verification Status:</strong>{" "}
                <span
                  style={{
                    color: getVerificationColor(profile.verificationStatus),
                    fontWeight: "bold",
                  }}
                >
                  {profile.verificationStatus || "pending"}
                </span>
              </p>

              <p>
                <strong>Stage:</strong>{" "}
                <span
                  style={{
                    color: getStageColor(profile.stage),
                    fontWeight: "bold",
                  }}
                >
                  {profile.stage || "beginner"}
                </span>
              </p>

              <p><strong>Rating:</strong> {profile.rating ?? 0}</p>
              <p><strong>Total Jobs:</strong> {profile.totalJobs ?? 0}</p>
              <p><strong>Total Earnings:</strong> {profile.totalEarnings ?? 0}</p>
              <p><strong>Reports:</strong> {profile.reports ?? 0}</p>

              {!editMode ? (
                <button style={buttonStyle} onClick={() => setEditMode(true)}>
                  Edit Profile
                </button>
              ) : (
                <>
                  <button style={greenButtonStyle} onClick={handleSave}>
                    Save Changes
                  </button>
                  <button
                    style={grayButtonStyle}
                    onClick={() => {
                      setEditMode(false);
                      setPhone(profile.phone || "");
                      setAddress(profile.address || "");
                      setEducationLevel(profile.educationLevel || "");
                      setExperienceYears(profile.experienceYears || "");
                      setSkillCategory(profile.skillCategory || "");
                      setCurrentLocation(profile.currentLocation || "");
                    }}
                  >
                    Cancel
                  </button>
                </>
              )}

              {profile.verificationStatus !== "verified" && (
                <p style={{ color: "#dc2626", marginTop: "12px" }}>
                  Your account is not fully verified yet. Admin approval is required before full job access.
                </p>
              )}
            </>
          ) : (
            <p>No profile data found.</p>
          )}

          {message && (
            <p style={{ marginTop: "16px", color: "#2563eb" }}>{message}</p>
          )}
        </div>
      </div>
    </div>
  );
}