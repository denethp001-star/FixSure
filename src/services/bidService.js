import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../firebase";

export const sendBid = async ({
  jobId,
  workerId,
  workerName,
  workerPhone = "",
  workerSkill = "",
  price,
  message = "",
  verificationStatus = "pending",
}) => {
  if (!jobId) throw new Error("Missing job ID.");
  if (!workerId) throw new Error("Missing worker ID.");
  if (!workerName?.trim()) throw new Error("Missing worker name.");
  if (!price) throw new Error("Please enter your price.");

  if (verificationStatus !== "verified") {
    throw new Error("Your account is not verified yet.");
  }

  const existingBidQuery = query(
    collection(db, "bids"),
    where("jobId", "==", jobId),
    where("workerId", "==", workerId)
  );

  const existingBidSnapshot = await getDocs(existingBidQuery);

  if (!existingBidSnapshot.empty) {
    throw new Error("You have already sent an offer for this job.");
  }

  const bidRef = await addDoc(collection(db, "bids"), {
    jobId,
    workerId,
    workerName,
    workerPhone,
    workerSkill,
    price: Number(price),
    message: message || "",
    status: "pending",
    createdAt: serverTimestamp(),
  });

  return bidRef.id;
};

export const getBidsByJobId = async (jobId) => {
  if (!jobId) throw new Error("Missing job ID.");

  const q = query(collection(db, "bids"), where("jobId", "==", jobId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const getBidsByWorkerId = async (workerId) => {
  if (!workerId) throw new Error("Missing worker ID.");

  const q = query(collection(db, "bids"), where("workerId", "==", workerId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const acceptBid = async (bidId) => {
  if (!bidId) throw new Error("Missing bid ID.");

  await updateDoc(doc(db, "bids", bidId), {
    status: "accepted",
  });

  return true;
};

export const rejectBid = async (bidId) => {
  if (!bidId) throw new Error("Missing bid ID.");

  await updateDoc(doc(db, "bids", bidId), {
    status: "rejected",
  });

  return true;
};

export const resetBidToPending = async (bidId) => {
  if (!bidId) throw new Error("Missing bid ID.");

  await updateDoc(doc(db, "bids", bidId), {
    status: "pending",
  });

  return true;
};

export const rejectAllOtherBidsForJob = async (jobId, acceptedWorkerId) => {
  if (!jobId) throw new Error("Missing job ID.");

  const q = query(collection(db, "bids"), where("jobId", "==", jobId));
  const snap = await getDocs(q);

  for (const bidDoc of snap.docs) {
    const bidData = bidDoc.data();

    await updateDoc(doc(db, "bids", bidDoc.id), {
      status: bidData.workerId === acceptedWorkerId ? "accepted" : "rejected",
    });
  }

  return true;
};