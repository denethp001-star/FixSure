import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "../../firebase";

export default function WorkerJobsPage() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [bids, setBids] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const pageStyle = {
    minHeight: "100vh",
    background: "#f1f5f9",
    padding: "20px",
  };

  const containerStyle = {
    maxWidth: "1000px",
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
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "jobs"), (snapshot) => {
      const allJobs = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      const visibleJobs = allJobs.filter((job) => {
        const isOpen = job.status === "open";

        const isSelectedWorker =
          job.workerId === auth.currentUser?.uid &&
          (job.status === "accepted_by_worker" ||
            job.status === "confirmed_by_client" ||
            job.status === "completed");

        return isOpen || isSelectedWorker;
      });

      visibleJobs.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0;
        const bTime = b.createdAt?.seconds || 0;
        return bTime - aTime;
      });

      setJobs(visibleJobs);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "bids"), (snapshot) => {
      const allBids = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      const myBids = allBids.filter(
        (bid) => bid.workerId === auth.currentUser?.uid
      );

      setBids(myBids);
    });

    return () => unsubscribe();
  }, []);

  const sendBid = async (jobId) => {
    if (!profile) return;

    if (profile.verificationStatus !== "verified") {
      alert("Your account is not verified yet.");
      return;
    }

    const price = prompt("Enter your price:");
    const messageText = prompt("Enter your message:");

    if (!price) return;

    try {
      await addDoc(collection(db, "bids"), {
        jobId,
        workerId: auth.currentUser.uid,
        workerName: profile.name,
        workerPhone: profile.phone || "",
        workerSkill: profile.skillCategory || "",
        price,
        message: messageText || "",
        status: "pending",
        createdAt: new Date(),
      });

      alert("Offer sent!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const acceptFixedPriceJob = async (jobId) => {
    if (!profile) return;

    if (profile.verificationStatus !== "verified") {
      alert("Your account is not verified yet.");
      return;
    }

    try {
      await updateDoc(doc(db, "jobs", jobId), {
        status: "accepted_by_worker",
        workerId: auth.currentUser.uid,
      });
      setMessage("Fixed-price job accepted.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const completeJob = async (jobId) => {
    try {
      await updateDoc(doc(db, "jobs", jobId), {
        status: "completed",
        completionRequestedByWorker: true,
      });
      setMessage("Job marked as completed.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const requestMoreTime = async (jobId) => {
    const newDeadline = prompt("Enter requested new deadline (YYYY-MM-DDTHH:MM)");
    if (!newDeadline) return;

    try {
      await updateDoc(doc(db, "jobs", jobId), {
        workerRequestedDeadline: newDeadline,
      });
      setMessage("Deadline extension request sent.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const logout = async () => {
    await signOut(auth);
    navigate("/");
  };

  const getStatusColor = (status) => {
    if (status === "open") return "#f59e0b";
    if (status === "accepted_by_worker") return "#2563eb";
    if (status === "confirmed_by_client") return "#7c3aed";
    if (status === "completed") return "#16a34a";
    if (status === "rejected_by_worker") return "#dc2626";
    if (status === "cancelled") return "#64748b";
    return "#334155";
  };

  const getBidStatusColor = (status) => {
    if (status === "accepted") return "#16a34a";
    if (status === "rejected") return "#dc2626";
    return "#f59e0b";
  };

  if (loading) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Loading jobs...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Worker Jobs</h1>
          <p>Welcome {profile?.name || "Worker"}</p>

          <button
            style={grayButtonStyle}
            onClick={() => navigate("/worker")}
          >
            Back to Dashboard
          </button>

          <button
            style={redButtonStyle}
            onClick={logout}
          >
            Logout
          </button>

          {profile?.verificationStatus !== "verified" && (
            <p style={{ color: "#dc2626", marginTop: "12px" }}>
              Your account is not verified. You cannot accept fixed-price jobs or send offers yet.
            </p>
          )}

          {message && (
            <p style={{ marginTop: "12px", color: "#2563eb" }}>{message}</p>
          )}
        </div>

        <div style={cardStyle}>
          <h2>Available / My Jobs</h2>

          {jobs.length === 0 && <p>No jobs available.</p>}

          {jobs.map((job) => (
            <div
              key={job.id}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "16px",
                marginTop: "16px",
                background: "#f8fafc",
              }}
            >
              <h3 style={{ marginTop: 0 }}>{job.service}</h3>
              <p><strong>Main Category:</strong> {job.mainCategory || "-"}</p>
              <p><strong>Sub Category:</strong> {job.subCategory || "-"}</p>
              <p><strong>Service Mode:</strong> {job.serviceMode || "-"}</p>
              <p><strong>Phone:</strong> {job.phone}</p>
              <p><strong>Address:</strong> {job.address}</p>
              <p><strong>Problem:</strong> {job.problem}</p>
              <p><strong>Date:</strong> {job.serviceDate}</p>
              <p><strong>Time:</strong> {job.serviceTime}</p>
              <p><strong>Pricing Type:</strong> {job.pricingType || "bidding"}</p>

              {job.pricingType === "fixed" && (
                <p><strong>Fixed Price:</strong> {job.fixedPrice}</p>
              )}

              <p><strong>Deadline:</strong> {job.deadline || "-"}</p>

              {job.workerRequestedDeadline && (
                <p>
                  <strong>Requested New Deadline:</strong> {job.workerRequestedDeadline}
                </p>
              )}

              <p>
                <strong>Status:</strong>{" "}
                <span
                  style={{
                    color: getStatusColor(job.status),
                    fontWeight: "bold",
                  }}
                >
                  {job.status}
                </span>
              </p>

              {job.media?.length > 0 && (
                <div style={{ marginTop: "12px" }}>
                  <strong>Media:</strong>
                  {job.media.map((item, index) => (
                    <div key={index}>
                      <a href={item.url} target="_blank" rel="noreferrer">
                        {item.type === "image" ? "View Image" : "View Video"}
                      </a>
                    </div>
                  ))}
                </div>
              )}

              {bids
                .filter((bid) => bid.jobId === job.id)
                .map((bid) => (
                  <p key={bid.id}>
                    <strong>My Offer Status:</strong>{" "}
                    <span
                      style={{
                        color: getBidStatusColor(bid.status),
                        fontWeight: "bold",
                      }}
                    >
                      {bid.status || "pending"}
                    </span>
                  </p>
                ))}

              {job.status === "open" && job.pricingType === "bidding" && (
                <button
                  style={buttonStyle}
                  onClick={() => sendBid(job.id)}
                >
                  Send Offer
                </button>
              )}

              {job.status === "open" && job.pricingType === "fixed" && (
                <button
                  style={buttonStyle}
                  onClick={() => acceptFixedPriceJob(job.id)}
                >
                  Accept Fixed-Price Job
                </button>
              )}

              {job.status === "accepted_by_worker" &&
                job.workerId === auth.currentUser?.uid && (
                  <>
                    <p style={{ color: "#2563eb", fontWeight: "bold" }}>
                      You were selected. Waiting for client confirmation.
                    </p>

                    <button
                      style={grayButtonStyle}
                      onClick={() => requestMoreTime(job.id)}
                    >
                      Request More Time
                    </button>
                  </>
                )}

              {job.status === "confirmed_by_client" &&
                job.workerId === auth.currentUser?.uid && (
                  <>
                    <p style={{ color: "#16a34a", fontWeight: "bold" }}>
                      Client confirmed you. You can now do the work.
                    </p>
                    <button
                      style={greenButtonStyle}
                      onClick={() => completeJob(job.id)}
                    >
                      Mark Completed
                    </button>
                  </>
                )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}