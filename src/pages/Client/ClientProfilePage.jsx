import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";

export default function ClientProfilePage() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [permanentLocation, setPermanentLocation] = useState("");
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
          setName(data.name || "");
          setPhone(data.phone || "");
          setAddress(data.address || "");
          setPermanentLocation(data.permanentLocation || "");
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

    if (!name.trim()) {
      setMessage("Please enter your name.");
      return;
    }

    if (!phone.trim()) {
      setMessage("Please enter your phone number.");
      return;
    }

    if (!address.trim()) {
      setMessage("Please enter your address.");
      return;
    }

    try {
      const userRef = doc(db, "users", auth.currentUser.uid);

      await updateDoc(userRef, {
        name,
        phone,
        address,
        permanentLocation,
        currentLocation,
      });

      setProfile((prev) => ({
        ...prev,
        name,
        phone,
        address,
        permanentLocation,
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
          <h1 style={{ marginTop: 0 }}>Client Profile</h1>

          <button
            style={grayButtonStyle}
            onClick={() => navigate("/client")}
          >
            Back to Dashboard
          </button>

          <button
            style={redButtonStyle}
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

        <div style={cardStyle}>
          {profile ? (
            <>
              <h2>My Details</h2>

              {!editMode ? (
                <>
                  <p><strong>Name:</strong> {profile.name || "-"}</p>
                  <p><strong>Email:</strong> {profile.email || "-"}</p>
                  <p><strong>Phone:</strong> {profile.phone || "-"}</p>
                  <p><strong>Address:</strong> {profile.address || "-"}</p>
                  <p><strong>Permanent Location:</strong> {profile.permanentLocation || "-"}</p>
                  <p><strong>Current Location:</strong> {profile.currentLocation || "-"}</p>
                  <p><strong>Total Jobs:</strong> {profile.totalJobs ?? 0}</p>
                  <p><strong>Total Paid:</strong> {profile.totalPaid ?? 0}</p>
                  <p><strong>Reports:</strong> {profile.reports ?? 0}</p>
                </>
              ) : (
                <>
                  <div style={{ marginTop: "16px" }}>
                    <label>Name</label>
                    <input
                      style={inputStyle}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>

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
                    <label>Permanent Location</label>
                    <input
                      style={inputStyle}
                      value={permanentLocation}
                      onChange={(e) => setPermanentLocation(e.target.value)}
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

              {!editMode ? (
                <button
                  style={buttonStyle}
                  onClick={() => setEditMode(true)}
                >
                  Edit Profile
                </button>
              ) : (
                <>
                  <button
                    style={greenButtonStyle}
                    onClick={handleSave}
                  >
                    Save Changes
                  </button>

                  <button
                    style={grayButtonStyle}
                    onClick={() => {
                      setEditMode(false);
                      setName(profile.name || "");
                      setPhone(profile.phone || "");
                      setAddress(profile.address || "");
                      setPermanentLocation(profile.permanentLocation || "");
                      setCurrentLocation(profile.currentLocation || "");
                    }}
                  >
                    Cancel
                  </button>
                </>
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