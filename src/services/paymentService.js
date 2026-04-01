import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { calculateCommission } from "../utils/calculateCommission";

export const createPayment = async ({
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
    status: "unpaid",
    createdAt: serverTimestamp(),
    releaseAt,
  });

  return paymentRef.id;
};

export const movePaymentToHolding = async (paymentId) => {
  if (!paymentId) throw new Error("Missing payment ID.");

  await updateDoc(doc(db, "payments", paymentId), {
    status: "holding",
  });

  return true;
};

export const releasePaymentToWorker = async (paymentId) => {
  if (!paymentId) throw new Error("Missing payment ID.");

  const paymentRef = doc(db, "payments", paymentId);
  const paymentSnap = await getDoc(paymentRef);

  if (!paymentSnap.exists()) {
    throw new Error("Payment not found.");
  }

  const payment = paymentSnap.data();

  await updateDoc(paymentRef, {
    status: "paid",
  });

  const workerQuery = query(
    collection(db, "users"),
    where("uid", "==", payment.workerId)
  );
  const workerSnap = await getDocs(workerQuery);

  for (const workerDoc of workerSnap.docs) {
    const workerData = workerDoc.data();
    const currentEarnings = Number(workerData.totalEarnings || 0);
    const currentJobs = Number(workerData.totalJobs || 0);

    await updateDoc(doc(db, "users", workerDoc.id), {
      totalEarnings: currentEarnings + Number(payment.workerReceive || 0),
      totalJobs: currentJobs + 1,
    });
  }

  return true;
};

export const markPaymentAsPaid = async (paymentId) => {
  if (!paymentId) throw new Error("Missing payment ID.");

  await updateDoc(doc(db, "payments", paymentId), {
    status: "paid",
  });

  return true;
};

export const getPaymentsByJobId = async (jobId) => {
  if (!jobId) throw new Error("Missing job ID.");

  const q = query(collection(db, "payments"), where("jobId", "==", jobId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const getPaymentsByClientId = async (clientId) => {
  if (!clientId) throw new Error("Missing client ID.");

  const q = query(collection(db, "payments"), where("clientId", "==", clientId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const getPaymentsByWorkerId = async (workerId) => {
  if (!workerId) throw new Error("Missing worker ID.");

  const q = query(collection(db, "payments"), where("workerId", "==", workerId));
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const getAllPayments = async () => {
  const snap = await getDocs(collection(db, "payments"));

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};