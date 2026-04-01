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

export const createWorkerReviewByClient = async ({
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

  const existingReviewQuery = query(
    collection(db, "reviews"),
    where("jobId", "==", jobId),
    where("clientId", "==", clientId),
    where("workerId", "==", workerId)
  );

  const existingReviewSnapshot = await getDocs(existingReviewQuery);

  if (!existingReviewSnapshot.empty) {
    throw new Error("Review already exists for this job.");
  }

  let finalRating = Number(rating || 0);
  let finalComment = comment || "";

  if (!paymentCompleted || !jobCompleted) {
    finalRating = 1;
    if (!finalComment.trim()) {
      finalComment = "Job or payment process was not completed properly.";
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

export const getReviewsByWorkerId = async (workerId) => {
  if (!workerId) throw new Error("Missing worker ID.");

  const q = query(collection(db, "reviews"), where("workerId", "==", workerId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const getApprovedReviewsByWorkerId = async (workerId) => {
  if (!workerId) throw new Error("Missing worker ID.");

  const q = query(
    collection(db, "reviews"),
    where("workerId", "==", workerId),
    where("approved", "==", true)
  );
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const getReviewsByClientId = async (clientId) => {
  if (!clientId) throw new Error("Missing client ID.");

  const q = query(collection(db, "reviews"), where("clientId", "==", clientId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const approveReview = async (reviewId, workerId) => {
  if (!reviewId) throw new Error("Missing review ID.");
  if (!workerId) throw new Error("Missing worker ID.");

  await updateDoc(doc(db, "reviews", reviewId), {
    approved: true,
    status: "approved",
  });

  await recalculateWorkerRating(workerId);
  return true;
};

export const rejectReview = async (reviewId, workerId) => {
  if (!reviewId) throw new Error("Missing review ID.");
  if (!workerId) throw new Error("Missing worker ID.");

  await updateDoc(doc(db, "reviews", reviewId), {
    approved: false,
    status: "rejected",
  });

  await recalculateWorkerRating(workerId);
  return true;
};

export const recalculateWorkerRating = async (workerId) => {
  if (!workerId) throw new Error("Missing worker ID.");

  const approvedReviewsQuery = query(
    collection(db, "reviews"),
    where("workerId", "==", workerId),
    where("approved", "==", true)
  );

  const approvedReviewsSnapshot = await getDocs(approvedReviewsQuery);

  const approvedReviews = approvedReviewsSnapshot.docs.map((d) => d.data());

  const average =
    approvedReviews.length > 0
      ? approvedReviews.reduce(
          (sum, review) => sum + Number(review.rating || 0),
          0
        ) / approvedReviews.length
      : 0;

  const workerQuery = query(
    collection(db, "users"),
    where("uid", "==", workerId)
  );

  const workerSnapshot = await getDocs(workerQuery);

  for (const workerDoc of workerSnapshot.docs) {
    await updateDoc(doc(db, "users", workerDoc.id), {
      rating: Number(average.toFixed(1)),
    });
  }

  return Number(average.toFixed(1));
};