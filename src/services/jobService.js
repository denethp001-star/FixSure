import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase";
import { calculateCommission } from "../utils/calculateCommission";

export const createJob = async ({
  clientId,
  mainCategory,
  subCategory,
  serviceMode,
  service,
  phone,
  address,
  problem,
  serviceDate,
  serviceTime,
  pricingType,
  fixedPrice = 0,
  deadline = "",
  permanentLocation = "",
  currentLocation = "",
  media = [],
}) => {
  if (!clientId) throw new Error("Missing client ID.");
  if (!service?.trim()) throw new Error("Please enter service title.");
  if (!phone?.trim()) throw new Error("Please enter phone number.");
  if (!address?.trim()) throw new Error("Please enter address.");
  if (!problem?.trim()) throw new Error("Please enter problem details.");
  if (!serviceDate) throw new Error("Please select service date.");
  if (!serviceTime) throw new Error("Please select service time.");
  if (pricingType === "fixed" && !Number(fixedPrice)) {
    throw new Error("Please enter fixed price.");
  }

  const jobRef = await addDoc(collection(db, "jobs"), {
    clientId,
    workerId: "",
    mainCategory: mainCategory || "Home Services",
    subCategory: subCategory || "Electrician",
    serviceMode: serviceMode || "onsite",
    service,
    phone,
    address,
    problem,
    serviceDate,
    serviceTime,
    pricingType: pricingType || "bidding",
    fixedPrice: pricingType === "fixed" ? Number(fixedPrice) : 0,
    deadline,
    deadlineAcceptedByWorker: false,
    workerRequestedDeadline: "",
    completionRequestedByWorker: false,
    completionConfirmedByClient: false,
    permanentLocation,
    currentLocation,
    media,
    status: "open",
    createdAt: serverTimestamp(),
  });

  return jobRef.id;
};

export const getJobById = async (jobId) => {
  if (!jobId) throw new Error("Missing job ID.");

  const jobRef = doc(db, "jobs", jobId);
  const jobSnap = await getDoc(jobRef);

  if (!jobSnap.exists()) {
    throw new Error("Job not found.");
  }

  return {
    id: jobSnap.id,
    ...jobSnap.data(),
  };
};

export const getJobsByClientId = async (clientId) => {
  const q = query(collection(db, "jobs"), where("clientId", "==", clientId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const getBidsByJobId = async (jobId) => {
  const q = query(collection(db, "bids"), where("jobId", "==", jobId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const selectWorkerForJob = async (jobId, workerId) => {
  if (!jobId || !workerId) {
    throw new Error("Missing job ID or worker ID.");
  }

  await updateDoc(doc(db, "jobs", jobId), {
    status: "accepted_by_worker",
    workerId,
  });

  const bidsQuery = query(collection(db, "bids"), where("jobId", "==", jobId));
  const bidsSnapshot = await getDocs(bidsQuery);

  for (const bidDoc of bidsSnapshot.docs) {
    const bidData = bidDoc.data();

    await updateDoc(doc(db, "bids", bidDoc.id), {
      status: bidData.workerId === workerId ? "accepted" : "rejected",
    });
  }

  return true;
};

export const confirmWorkerForJob = async (jobId) => {
  if (!jobId) throw new Error("Missing job ID.");

  await updateDoc(doc(db, "jobs", jobId), {
    status: "confirmed_by_client",
    deadlineAcceptedByWorker: true,
  });

  return true;
};

export const cancelJob = async (jobId) => {
  if (!jobId) throw new Error("Missing job ID.");

  await updateDoc(doc(db, "jobs", jobId), {
    status: "cancelled",
  });

  return true;
};

export const requestDeadlineExtension = async (jobId, newDeadline) => {
  if (!jobId) throw new Error("Missing job ID.");
  if (!newDeadline) throw new Error("Missing requested deadline.");

  await updateDoc(doc(db, "jobs", jobId), {
    workerRequestedDeadline: newDeadline,
  });

  return true;
};

export const approveRequestedDeadline = async (jobId, approvedDeadline) => {
  if (!jobId) throw new Error("Missing job ID.");
  if (!approvedDeadline) throw new Error("Missing approved deadline.");

  await updateDoc(doc(db, "jobs", jobId), {
    deadline: approvedDeadline,
    workerRequestedDeadline: "",
  });

  return true;
};

export const markJobCompletedByWorker = async (jobId, completionNotes = "") => {
  if (!jobId) throw new Error("Missing job ID.");

  await updateDoc(doc(db, "jobs", jobId), {
    status: "completed",
    completionRequestedByWorker: true,
    completionNotes,
  });

  return true;
};

export const confirmCompletedByClient = async (jobId) => {
  if (!jobId) throw new Error("Missing job ID.");

  await updateDoc(doc(db, "jobs", jobId), {
    completionConfirmedByClient: true,
  });

  return true;
};

export const createPaymentForJob = async ({
  jobId,
  clientId,
  workerId,
  amount,
  releaseAt = "",
}) => {
  if (!jobId) throw new Error("Missing job ID.");
  if (!clientId) throw new Error("Missing client ID.");
  if (!workerId) throw new Error("Missing worker ID.");
  if (!Number(amount)) throw new Error("Invalid payment amount.");

  const { amount: safeAmount, commission, workerReceive } =
    calculateCommission(amount);

  const paymentRef = await addDoc(collection(db, "payments"), {
    jobId,
    clientId,
    workerId,
    amount: safeAmount,
    commission,
    workerReceive,
    status: "holding",
    createdAt: serverTimestamp(),
    releaseAt,
  });

  return paymentRef.id;
};

export const createClientReview = async ({
  jobId,
  clientId,
  workerId,
  rating,
  comment,
  paymentCompleted,
  jobCompleted,
}) => {
  if (!jobId) throw new Error("Missing job ID.");
  if (!clientId) throw new Error("Missing client ID.");
  if (!workerId) throw new Error("Missing worker ID.");

  let finalRating = Number(rating || 0);
  let finalComment = comment || "";

  if (!paymentCompleted || !jobCompleted) {
    finalRating = 1;
    if (!finalComment.trim()) {
      finalComment = "Work/payment process was not completed properly.";
    }
  }

  const reviewRef = await addDoc(collection(db, "reviews"), {
    jobId,
    clientId,
    workerId,
    rating: finalRating,
    comment: finalComment,
    approved: false,
    status: "pending",
    createdAt: serverTimestamp(),
  });

  return reviewRef.id;
};

export const createReport = async ({
  reporterId,
  reportedId,
  type,
  reason,
}) => {
  if (!reporterId) throw new Error("Missing reporter ID.");
  if (!reportedId) throw new Error("Missing reported user ID.");
  if (!type?.trim()) throw new Error("Missing report type.");
  if (!reason?.trim()) throw new Error("Please enter report reason.");

  const reportRef = await addDoc(collection(db, "reports"), {
    reporterId,
    reportedId,
    type,
    reason,
    approved: false,
    status: "pending",
    createdAt: serverTimestamp(),
  });

  return reportRef.id;
};