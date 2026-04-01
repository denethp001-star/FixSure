import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot, updateDoc } from "firebase/firestore";
import { auth, db } from "../../firebase";
import StatusBadge from "../../components/StatusBadge";

export default function UsersManagementPage() {
  const navigate = useNavigate();

  const [adminProfile, setAdminProfile] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [roleFilter, setRoleFilter] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [message, setMessage] = useState("");

  const pageStyle = {
    minHeight: "100vh",
    background: "#f1f5f9",
    padding: "20px",
  };

  const containerStyle = {
    maxWidth: "1100px",
    margin: "0 auto",
  };

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "20px",
    padding: "20px",
    marginBottom: "20px",
  };

  const inputStyle = {
    width: "100%",
    padding: "10px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    marginTop: "8px",
    boxSizing: "border-box",
  };

  const rowGridStyle = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "16px",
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

  const greenButtonStyle = {
    ...buttonStyle,
    background: "#16a34a",
  };

  const redButtonStyle = {
    ...buttonStyle,
    background: "#dc2626",
  };

  const grayButtonStyle = {
    ...buttonStyle,
    background: "#64748b",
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
          setAdminProfile(userSnap.data());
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
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const allUsers = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      allUsers.sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime;
      });

      setUsers(allUsers);
    });

    return () => unsubscribe();
  }, []);

  const updateWorkerVerification = async (userId, verificationStatus) => {
    setMessage("");

    try {
      await updateDoc(doc(db, "users", userId), {
        verificationStatus,
      });
      setMessage("Verification status updated.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const updateWorkerStage = async (userId, stage) => {
    setMessage("");

    try {
      await updateDoc(doc(db, "users", userId), {
        stage,
      });
      setMessage("Worker stage updated.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const updateUserRating = async (userId, currentRating, change) => {
    setMessage("");

    try {
      const newRating = Math.max(0, Number((Number(currentRating || 0) + change).toFixed(1)));

      await updateDoc(doc(db, "users", userId), {
        rating: newRating,
      });

      setMessage("User rating updated.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const logout = async () => {
    sessionStorage.removeItem("fixsure_admin_verified");
    await signOut(auth);
    navigate("/");
  };

  const filteredUsers = users.filter((user) => {
    const matchesRole = roleFilter === "all" ? true : user.role === roleFilter;

    const text = searchText.trim().toLowerCase();
    const matchesSearch =
      !text ||
      String(user.name || "").toLowerCase().includes(text) ||
      String(user.email || "").toLowerCase().includes(text);

    return matchesRole && matchesSearch;
  });

  const totalClients = users.filter((u) => u.role === "client").length;
  const totalWorkers = users.filter((u) => u.role === "worker").length;
  const totalAdmins = users.filter((u) => u.role === "admin").length;

  if (loading) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Loading users management...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Users Management</h1>
          <p>Welcome {adminProfile?.name || "Admin"}</p>

          <button
            style={grayButtonStyle}
            onClick={() => navigate("/admin")}
          >
            Back to Dashboard
          </button>

          <button
            style={redButtonStyle}
            onClick={logout}
          >
            Logout
          </button>

          {message && (
            <p style={{ marginTop: "12px", color: "#2563eb" }}>{message}</p>
          )}
        </div>

        <div style={cardStyle}>
          <h2>Users Summary</h2>
          <p><strong>Clients:</strong> {totalClients}</p>
          <p><strong>Workers:</strong> {totalWorkers}</p>
          <p><strong>Admins:</strong> {totalAdmins}</p>
        </div>

        <div style={cardStyle}>
          <h2>Filters</h2>

          <div style={rowGridStyle}>
            <div>
              <label>Filter by Role</label>
              <select
                style={inputStyle}
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All Users</option>
                <option value="client">Clients</option>
                <option value="worker">Workers</option>
                <option value="admin">Admins</option>
              </select>
            </div>

            <div>
              <label>Search by Name / Email</label>
              <input
                style={inputStyle}
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search users"
              />
            </div>
          </div>
        </div>

        <div style={cardStyle}>
          <h2>All Users</h2>

          {filteredUsers.length === 0 && <p>No users found.</p>}

          {filteredUsers.map((user) => (
            <div
              key={user.id}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "16px",
                marginTop: "16px",
                background: "#f8fafc",
              }}
            >
              <p><strong>Name:</strong> {user.name || "-"}</p>
              <p><strong>Email:</strong> {user.email || "-"}</p>
              <p><strong>Role:</strong> {user.role || "-"}</p>
              <p><strong>Phone:</strong> {user.phone || "-"}</p>
              <p><strong>Address:</strong> {user.address || "-"}</p>
              <p><strong>Rating:</strong> {user.rating ?? 0}</p>
              <p><strong>Reports:</strong> {user.reports ?? 0}</p>
              <p><strong>Total Jobs:</strong> {user.totalJobs ?? 0}</p>

              {user.role === "worker" && (
                <>
                  <p><strong>Education:</strong> {user.educationLevel || "-"}</p>
                  <p><strong>Experience:</strong> {user.experienceYears || "0"} years</p>
                  <p><strong>Skill:</strong> {user.skillCategory || "-"}</p>

                  <p>
                    <strong>Verification:</strong>{" "}
                    <StatusBadge
                      type="verification"
                      status={user.verificationStatus || "pending"}
                    />
                  </p>

                  <p>
                    <strong>Stage:</strong>{" "}
                    <StatusBadge
                      type="stage"
                      status={user.stage || "beginner"}
                    />
                  </p>

                  <div style={{ marginTop: "10px" }}>
                    <button
                      style={greenButtonStyle}
                      onClick={() => updateWorkerVerification(user.id, "verified")}
                    >
                      Set Verified
                    </button>

                    <button
                      style={redButtonStyle}
                      onClick={() => updateWorkerVerification(user.id, "rejected")}
                    >
                      Set Rejected
                    </button>

                    <button
                      style={grayButtonStyle}
                      onClick={() => updateWorkerVerification(user.id, "pending")}
                    >
                      Set Pending
                    </button>
                  </div>

                  <div style={{ marginTop: "10px" }}>
                    <button
                      style={grayButtonStyle}
                      onClick={() => updateWorkerStage(user.id, "beginner")}
                    >
                      Beginner
                    </button>

                    <button
                      style={grayButtonStyle}
                      onClick={() => updateWorkerStage(user.id, "intermediate")}
                    >
                      Intermediate
                    </button>

                    <button
                      style={grayButtonStyle}
                      onClick={() => updateWorkerStage(user.id, "expert")}
                    >
                      Expert
                    </button>
                  </div>
                </>
              )}

              <div style={{ marginTop: "10px" }}>
                <button
                  style={greenButtonStyle}
                  onClick={() => updateUserRating(user.id, user.rating, 0.5)}
                >
                  Increase Rating
                </button>

                <button
                  style={redButtonStyle}
                  onClick={() => updateUserRating(user.id, user.rating, -0.5)}
                >
                  Decrease Rating
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}