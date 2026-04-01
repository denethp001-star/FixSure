import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, getDoc, onSnapshot } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { createWorkerReviewByClient } from "../../services/reviewService";
import { getReviewStatusColor } from "../../utils/statusColors";

export default function ReviewsPage() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const [selectedJobId, setSelectedJobId] = useState("");
  const [selectedWorkerId, setSelectedWorkerId] = useState("");
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");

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

  const inputStyle = {
    width: "100%",
    padding: "12px",
    border: "1px solid #cbd5e1",
    borderRadius: "10px",
    marginTop: "8px",
    boxSizing: "border-box",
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
        console.log(error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    const unsubscribeJobs = onSnapshot(collection(db, "jobs"), (snapshot) => {
      const allJobs = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      const myCompletedJobs = allJobs.filter(
        (job) =>
          job.clientId === auth.currentUser?.uid &&
          job.status === "completed" &&
          job.workerId
      );

      setJobs(myCompletedJobs);
    });

    const unsubscribeReviews = onSnapshot(collection(db, "reviews"), (snapshot) => {
      const allReviews = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));

      const myReviews = allReviews.filter(
        (review) => review.clientId === auth.currentUser?.uid
      );

      myReviews.sort((a, b) => {
        const aTime = a.createdAt?.seconds || 0;
        const bTime = b.createdAt?.seconds || 0;
        return bTime - aTime;
      });

      setReviews(myReviews);
    });

    return () => {
      unsubscribeJobs();
      unsubscribeReviews();
    };
  }, []);

  const handleJobChange = (jobId) => {
    setSelectedJobId(jobId);

    const selectedJob = jobs.find((job) => job.id === jobId);
    setSelectedWorkerId(selectedJob?.workerId || "");
  };

  const handleSubmitReview = async () => {
    setMessage("");

    if (!selectedJobId) {
      setMessage("Please select a completed job.");
      return;
    }

    if (!selectedWorkerId) {
      setMessage("Worker not found for selected job.");
      return;
    }

    try {
      await createWorkerReviewByClient({
        jobId: selectedJobId,
        clientId: auth.currentUser.uid,
        workerId: selectedWorkerId,
        rating: Number(rating),
        comment,
        paymentCompleted: true,
        jobCompleted: true,
      });

      setMessage("Review submitted for admin approval.");
      setSelectedJobId("");
      setSelectedWorkerId("");
      setRating("5");
      setComment("");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const logout = async () => {
    await signOut(auth);
    navigate("/");
  };

  if (loading) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Loading reviews...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Client Reviews</h1>
          <p>Welcome {profile?.name || "Client"}</p>

          <button
            style={grayButtonStyle}
            onClick={() => navigate("/client")}
          >
            Back to Dashboard
          </button>

          <button
            style={redButtonStyle}
            onClick={logout}
          >
            Logout
          </button>
        </div>

        <div style={cardStyle}>
          <h2>Submit Review</h2>

          <div style={{ marginTop: "16px" }}>
            <label>Select Completed Job</label>
            <select
              style={inputStyle}
              value={selectedJobId}
              onChange={(e) => handleJobChange(e.target.value)}
            >
              <option value="">Select Job</option>
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.service} - {job.id}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginTop: "16px" }}>
            <label>Rating</label>
            <select
              style={inputStyle}
              value={rating}
              onChange={(e) => setRating(e.target.value)}
            >
              <option value="5">5</option>
              <option value="4">4</option>
              <option value="3">3</option>
              <option value="2">2</option>
              <option value="1">1</option>
            </select>
          </div>

          <div style={{ marginTop: "16px" }}>
            <label>Comment</label>
            <textarea
              style={inputStyle}
              rows="4"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write your review"
            />
          </div>

          <button style={buttonStyle} onClick={handleSubmitReview}>
            Submit Review
          </button>

          {message && (
            <p style={{ marginTop: "16px", color: "#2563eb" }}>{message}</p>
          )}
        </div>

        <div style={cardStyle}>
          <h2>My Submitted Reviews</h2>

          {reviews.length === 0 && <p>No reviews submitted yet.</p>}

          {reviews.map((review) => (
            <div
              key={review.id}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "16px",
                marginTop: "16px",
                background: "#f8fafc",
              }}
            >
              <p><strong>Job ID:</strong> {review.jobId || "-"}</p>
              <p><strong>Worker ID:</strong> {review.workerId || "-"}</p>
              <p><strong>Rating:</strong> {review.rating ?? 0}</p>
              <p><strong>Comment:</strong> {review.comment || "No comment"}</p>

              <p>
                <strong>Status:</strong>{" "}
                <span
                  style={{
                    color: getReviewStatusColor(review.status || "pending"),
                    fontWeight: "bold",
                  }}
                >
                  {review.status || "pending"}
                </span>
              </p>

              <p><strong>Approved:</strong> {review.approved ? "Yes" : "No"}</p>

              <p>
                <strong>Created At:</strong>{" "}
                {review.createdAt?.seconds
                  ? new Date(review.createdAt.seconds * 1000).toLocaleString()
                  : "-"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}