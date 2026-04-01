import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../../firebase";
import {
  getJobById,
  selectWorkerForJob,
  confirmWorkerForJob,
  cancelJob,
  approveRequestedDeadline,
  createPaymentForJob,
} from "../../services/jobService";
import { getBidsByJobId } from "../../services/bidService";
import { createWorkerReviewByClient } from "../../services/reviewService";
import { createReport } from "../../services/reportService";
import { getJobStatusColor, getBidStatusColor } from "../../utils/statusColors";
import {
  formatCountdown,
  formatFullDate,
  getDeadlineColor,
} from "../../utils/deadlineUtils";

export default function JobDetailsPage() {
  const navigate = useNavigate();
  const { jobId } = useParams();

  const [job, setJob] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [paymentAmount, setPaymentAmount] = useState("");
  const [reviewRating, setReviewRating] = useState("5");
  const [reviewComment, setReviewComment] = useState("");
  const [reportReason, setReportReason] = useState("");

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

  const greenButtonStyle = {
    ...buttonStyle,
    background: "#16a34a",
  };

  const grayButtonStyle = {
    ...buttonStyle,
    background: "#64748b",
  };

  const loadData = async () => {
    if (!jobId) return;

    try {
      setLoading(true);
      const jobData = await getJobById(jobId);
      const bidData = await getBidsByJobId(jobId);

      setJob(jobData);
      setBids(bidData);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [jobId]);

  const handleSelectWorker = async (workerId) => {
    try {
      await selectWorkerForJob(jobId, workerId);
      setMessage("Worker selected successfully.");
      loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleConfirmWorker = async () => {
    try {
      await confirmWorkerForJob(jobId);
      setMessage("Worker confirmed successfully.");
      loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleCancelJob = async () => {
    try {
      await cancelJob(jobId);
      setMessage("Job cancelled successfully.");
      loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleApproveDeadline = async () => {
    try {
      if (!job?.workerRequestedDeadline) {
        setMessage("No deadline request found.");
        return;
      }

      await approveRequestedDeadline(jobId, job.workerRequestedDeadline);
      setMessage("Deadline updated successfully.");
      loadData();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleCreatePayment = async () => {
    try {
      if (!job?.workerId) {
        setMessage("No worker selected.");
        return;
      }

      const amountToUse =
        Number(paymentAmount) || Number(job.fixedPrice) || 0;

      if (!amountToUse) {
        setMessage("Please enter payment amount.");
        return;
      }

      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);

      await createPaymentForJob({
        jobId,
        clientId: auth.currentUser.uid,
        workerId: job.workerId,
        amount: amountToUse,
        releaseAt: tomorrow.toISOString(),
      });

      setMessage("Payment created and moved to holding system.");
      setPaymentAmount("");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleCreateReview = async () => {
    try {
      if (!job?.workerId) {
        setMessage("No worker selected.");
        return;
      }

      await createWorkerReviewByClient({
        jobId,
        clientId: auth.currentUser.uid,
        workerId: job.workerId,
        rating: Number(reviewRating),
        comment: reviewComment,
        paymentCompleted: true,
        jobCompleted: job.status === "completed",
      });

      setMessage("Review submitted for admin approval.");
      setReviewComment("");
      setReviewRating("5");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleReportWorker = async () => {
    try {
      if (!job?.workerId) {
        setMessage("No worker selected.");
        return;
      }

      await createReport({
        jobId,
        reporterId: auth.currentUser.uid,
        reportedId: job.workerId,
        type: "worker",
        reason: reportReason,
      });

      setMessage("Report submitted for admin review.");
      setReportReason("");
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
            <h2>Loading job details...</h2>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <div style={cardStyle}>
            <h2>Job not found.</h2>
            <button
              style={grayButtonStyle}
              onClick={() => navigate("/client")}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Job Details</h1>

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

          {message && (
            <p style={{ marginTop: "12px", color: "#2563eb" }}>{message}</p>
          )}
        </div>

        <div style={cardStyle}>
          <h2>{job.service}</h2>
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

          <p><strong>Permanent Location:</strong> {job.permanentLocation || "-"}</p>
          <p><strong>Current Location:</strong> {job.currentLocation || "-"}</p>
          <p><strong>Deadline:</strong> {job.deadline ? formatFullDate(job.deadline) : "-"}</p>

          {job.deadline && (
            <p>
              <strong>Countdown:</strong>{" "}
              <span
                style={{
                  color: getDeadlineColor(job.deadline),
                  fontWeight: "bold",
                }}
              >
                {formatCountdown(job.deadline)}
              </span>
            </p>
          )}

          {job.workerRequestedDeadline && (
            <>
              <p>
                <strong>Requested New Deadline:</strong>{" "}
                {formatFullDate(job.workerRequestedDeadline)}
              </p>
              <button
                style={greenButtonStyle}
                onClick={handleApproveDeadline}
              >
                Approve New Deadline
              </button>
            </>
          )}

          <p>
            <strong>Status:</strong>{" "}
            <span
              style={{
                color: getJobStatusColor(job.status),
                fontWeight: "bold",
              }}
            >
              {job.status}
            </span>
          </p>

          {(job.status === "open" || job.status === "accepted_by_worker") && (
            <button style={redButtonStyle} onClick={handleCancelJob}>
              Cancel Job
            </button>
          )}

          {job.status === "accepted_by_worker" && (
            <button style={greenButtonStyle} onClick={handleConfirmWorker}>
              Confirm Worker
            </button>
          )}

          {job.workerId && (
            <button
              style={buttonStyle}
              onClick={() => navigate(`/client/chat/${job.id}`)}
            >
              Open Chat
            </button>
          )}
        </div>

        <div style={cardStyle}>
          <h2>Media</h2>
          {!job.media || job.media.length === 0 ? (
            <p>No media added.</p>
          ) : (
            job.media.map((item, index) => (
              <div key={index} style={{ marginTop: "10px" }}>
                <a href={item.url} target="_blank" rel="noreferrer">
                  {item.type === "image" ? "View Image" : "View Video"}
                </a>
              </div>
            ))
          )}
        </div>

        <div style={cardStyle}>
          <h2>Worker Offers</h2>

          {bids.length === 0 && <p>No bids yet.</p>}

          {bids.map((bid) => (
            <div
              key={bid.id}
              style={{
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "16px",
                marginTop: "16px",
                background: "#f8fafc",
              }}
            >
              <p><strong>Worker:</strong> {bid.workerName}</p>
              <p><strong>Phone:</strong> {bid.workerPhone}</p>
              <p><strong>Skill:</strong> {bid.workerSkill}</p>
              <p><strong>Price:</strong> {bid.price}</p>
              <p><strong>Message:</strong> {bid.message || "No message"}</p>
              <p>
                <strong>Bid Status:</strong>{" "}
                <span
                  style={{
                    color: getBidStatusColor(bid.status || "pending"),
                    fontWeight: "bold",
                  }}
                >
                  {bid.status || "pending"}
                </span>
              </p>

              {job.status === "open" && (
                <button
                  style={buttonStyle}
                  onClick={() => handleSelectWorker(bid.workerId)}
                >
                  Select Worker
                </button>
              )}
            </div>
          ))}
        </div>

        <div style={cardStyle}>
          <h2>Payment</h2>
          <input
            style={inputStyle}
            type="number"
            placeholder="Enter payment amount"
            value={paymentAmount}
            onChange={(e) => setPaymentAmount(e.target.value)}
          />
          <button style={greenButtonStyle} onClick={handleCreatePayment}>
            Create Payment
          </button>
        </div>

        <div style={cardStyle}>
          <h2>Review Worker</h2>
          <label>Rating</label>
          <select
            style={inputStyle}
            value={reviewRating}
            onChange={(e) => setReviewRating(e.target.value)}
          >
            <option value="5">5</option>
            <option value="4">4</option>
            <option value="3">3</option>
            <option value="2">2</option>
            <option value="1">1</option>
          </select>

          <label style={{ marginTop: "16px", display: "block" }}>Comment</label>
          <textarea
            style={inputStyle}
            rows="4"
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            placeholder="Write your review"
          />

          <button style={buttonStyle} onClick={handleCreateReview}>
            Submit Review
          </button>
        </div>

        <div style={cardStyle}>
          <h2>Report Worker</h2>
          <textarea
            style={inputStyle}
            rows="4"
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Enter reason for report"
          />
          <button style={redButtonStyle} onClick={handleReportWorker}>
            Submit Report
          </button>
        </div>
      </div>
    </div>
  );
}