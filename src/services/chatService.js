import {
  addDoc,
  collection,
  getDocs,
  query,
  serverTimestamp,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase";

export const sendMessage = async ({
  jobId,
  senderId,
  senderEmail = "",
  text = "",
  messageType = "text",
  fileUrl = "",
}) => {
  if (!jobId) throw new Error("Missing job ID.");
  if (!senderId) throw new Error("Missing sender ID.");

  const cleanText = text?.trim() || "";

  if (!cleanText && !fileUrl) {
    throw new Error("Message cannot be empty.");
  }

  const messageRef = await addDoc(collection(db, "messages"), {
    jobId,
    senderId,
    senderEmail,
    text: cleanText,
    messageType, // text | image | video | file
    fileUrl,
    createdAt: serverTimestamp(),
  });

  return messageRef.id;
};

export const getMessagesByJobId = async (jobId) => {
  if (!jobId) throw new Error("Missing job ID.");

  const q = query(
    collection(db, "messages"),
    where("jobId", "==", jobId),
    orderBy("createdAt", "asc")
  );

  const snap = await getDocs(q);

  return snap.docs.map((d) => ({
    id: d.id,
    ...d.data(),
  }));
};

export const getLatestMessageByJobId = async (jobId) => {
  const messages = await getMessagesByJobId(jobId);

  if (messages.length === 0) return null;

  return messages[messages.length - 1];
};