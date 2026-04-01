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

export const createReport = async ({
  jobId = "",
  reporterId,
  reportedId,
  type,
  reason,
}) => {
  if (!reporterId) throw new Error("Missing reporter ID.");
  if (!reportedId) throw new Error("Missing reported user ID.");
  if (!type?.trim()) throw new Error("Missing report type.");
  if (!reason?.trim()) throw new Error("Please enter report reason.");

  const duplicateQuery = query(
    collection(db, "reports"),
    where("jobId", "==", jobId),
    where("reporterId", "==", reporterId),
    where("reportedId", "==", reportedId)
  );

  const duplicateSnapshot = await getDocs(duplicateQuery);

  if (!duplicateSnapshot.empty) {
    throw new Error("You have already submitted a report for this user on this job.");
  }

  const reportRef = await addDoc(collection(db, "reports"), {
    jobId,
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

export const getReportsByReporterId = async (reporterId) => {
  if (!reporterId) throw new Error("Missing reporter ID.");

  const q = query(
    collection(db, "reports"),
    where("reporterId", "==", reporterId)
  );
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const getReportsByReportedId = async (reportedId) => {
  if (!reportedId) throw new Error("Missing reported user ID.");

  const q = query(
    collection(db, "reports"),
    where("reportedId", "==", reportedId)
  );
  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const getAllReports = async () => {
  const snap = await getDocs(collection(db, "reports"));

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const approveReport = async (reportId) => {
  if (!reportId) throw new Error("Missing report ID.");

  const reportQuery = query(
    collection(db, "reports"),
    where("__name__", "==", reportId)
  );
  const reportSnap = await getDocs(reportQuery);

  if (reportSnap.empty) {
    throw new Error("Report not found.");
  }

  const reportDoc = reportSnap.docs[0];
  const reportData = reportDoc.data();

  await updateDoc(doc(db, "reports", reportId), {
    approved: true,
    status: "approved",
  });

  const reportedUserQuery = query(
    collection(db, "users"),
    where("uid", "==", reportData.reportedId)
  );
  const reportedUserSnap = await getDocs(reportedUserQuery);

  for (const userDoc of reportedUserSnap.docs) {
    const userData = userDoc.data();
    const currentRating = Number(userData.rating || 0);
    const currentReports = Number(userData.reports || 0);

    await updateDoc(doc(db, "users", userDoc.id), {
      rating: currentRating > 0 ? Number((currentRating - 1).toFixed(1)) : 0,
      reports: currentReports + 1,
    });
  }

  return true;
};

export const rejectReport = async (reportId) => {
  if (!reportId) throw new Error("Missing report ID.");

  await updateDoc(doc(db, "reports", reportId), {
    approved: false,
    status: "rejected",
  });

  return true;
};