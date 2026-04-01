import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import Navbar from "../../components/Navbar";
import JobCard from "../../components/JobCard";

export default function ClientDashboard() {
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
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

  const heroStyle = {
    background: "linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)",
    color: "#fff",
    borderRadius: "24px",
    padding: "28px",
    marginBottom: "24px",
  };

  const gridStyle = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px",
    marginBottom: "24px",
  };

  const statCardStyle = {
    background: "#fff",
    border: "1px solid #cbd5e1",
    borderRadius: "18px",
    padding: "18px",
  };

  const sectionCardStyle = {
    background: "#fff",
    border: "1px solid #cbd5e1",
    borderRadius: "20px",
    padding: "20px",
    marginBottom: "20px",
  };

  const primaryButtonStyle = {
    padding: "12px 18px",
    border: "none",
    borderRadius: "12px",
    background: "#fff",
    color: "#1d4ed8",
    cursor: "pointer",
    fontWeight: "600",
    marginRight: "10px",
    marginTop: "12px",
  };

  const secondaryButtonStyle = {
    padding: "12px 18px",
    border: "none",
    borderRadius: "12px",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
    marginTop: "12px",
  };

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "jobs"), (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      const myJobs = data.filter((j) => j.clientId === auth.currentUser?.uid);

      myJobs.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0;
        const bTime = b.createdAt?.seconds || 0;
        return bTime - aTime;
      });

      setJobs(myJobs);
      setLoading(false);
    });

    return () => unsub();
  }, []);

  const logout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const openJobs = jobs.filter((j) => j.status === "open").length;
  const activeJobs = jobs.filter(
    (j) => j.status === "accepted_by_worker" || j.status === "confirmed_by_client"
  ).length;
  const completedJobs = jobs.filter((j) => j.status === "completed").length;

  return (
    <div style={pageStyle}>
      <Navbar />

      <div style={containerStyle}>
        <div style={heroStyle}>
          <h1 style={{ marginTop: 0, marginBottom: "10px", fontSize: "34px" }}>Client Dashboard</h1>
          <p style={{ margin: 0, opacity: 0.95 }}>
            Create service requests, compare workers, manage payments, and track your jobs.
          </p>

          <button
            style={primaryButtonStyle}
            onClick={() => navigate("/client/create-job")}
          >
            + Create New Job
          </button>

          <button
            style={secondaryButtonStyle}
            onClick={logout}
          >
            Logout
          </button>
        </div>

        <div style={gridStyle}>
          <div style={statCardStyle}>
            <h3 style={{ marginTop: 0 }}>Total Jobs</h3>
            <p style={{ fontSize: "28px", fontWeight: "700", margin: 0 }}>{jobs.length}</p>
          </div>

          <div style={statCardStyle}>
            <h3 style={{ marginTop: 0 }}>Open Jobs</h3>
            <p style={{ fontSize: "28px", fontWeight: "700", margin: 0 }}>{openJobs}</p>
          </div>

          <div style={statCardStyle}>
            <h3 style={{ marginTop: 0 }}>Active Jobs</h3>
            <p style={{ fontSize: "28px", fontWeight: "700", margin: 0 }}>{activeJobs}</p>
          </div>

          <div style={statCardStyle}>
            <h3 style={{ marginTop: 0 }}>Completed Jobs</h3>
            <p style={{ fontSize: "28px", fontWeight: "700", margin: 0 }}>{completedJobs}</p>
          </div>
        </div>

        <div style={sectionCardStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
            <div>
              <h2 style={{ marginTop: 0 }}>My Recent Jobs</h2>
              <p style={{ color: "#64748b" }}>Open a job to manage bids, worker selection, payment, review, and chat.</p>
            </div>

            <button
              style={{
                padding: "10px 16px",
                border: "none",
                borderRadius: "10px",
                background: "#2563eb",
                color: "#fff",
                cursor: "pointer",
              }}
              onClick={() => navigate("/client/create-job")}
            >
              Create Job
            </button>
          </div>

          {loading && <p>Loading jobs...</p>}

          {!loading && jobs.length === 0 && (
            <p style={{ color: "#64748b" }}>No jobs yet. Create your first request.</p>
          )}

          {!loading &&
            jobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                onView={(selectedJob) => navigate(`/client/job/${selectedJob.id}`)}
                onChat={(selectedJob) => navigate(`/client/chat/${selectedJob.id}`)}
                showActions={true}
              />
            ))}
        </div>
      </div>
    </div>
  );
}