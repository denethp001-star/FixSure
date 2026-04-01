import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  sendEmailVerification,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";
import { getRedirectPathByRole } from "../utils/roleRedirect";
import { ADMIN_EMAIL } from "../config/adminConfig";

export const registerUser = async ({
  name,
  role,
  phone,
  address,
  educationLevel = "",
  experienceYears = "",
  skillCategory = "",
  email,
  password,
}) => {
  if (!name?.trim()) throw new Error("Please enter your name.");
  if (!phone?.trim()) throw new Error("Please enter your phone number.");
  if (!address?.trim()) throw new Error("Please enter your address.");
  if (!email?.trim()) throw new Error("Please enter your email.");
  if (!password?.trim()) throw new Error("Please enter your password.");

  if (role === "worker" && !educationLevel?.trim()) {
    throw new Error("Please enter education level.");
  }

  if (role === "worker" && !experienceYears?.trim()) {
    throw new Error("Please enter experience years.");
  }

  if (role === "worker" && !skillCategory?.trim()) {
    throw new Error("Please enter skill category.");
  }

  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  const uid = userCredential.user.uid;

  await setDoc(doc(db, "users", uid), {
    uid,
    name,
    email,
    role,
    phone,
    address,
    educationLevel: role === "worker" ? educationLevel : "",
    experienceYears: role === "worker" ? experienceYears : "",
    skillCategory: role === "worker" ? skillCategory : "",
    stage: role === "worker" ? "beginner" : "",
    verificationStatus: role === "worker" ? "pending" : "",
    rating: 0,
    totalJobs: 0,
    totalEarnings: 0,
    totalPaid: 0,
    reports: 0,
    createdAt: new Date().toISOString(),
  });

  await sendEmailVerification(userCredential.user);

  return {
    uid,
    role,
    redirectPath: getRedirectPathByRole(role),
    message: "Account created. Please verify your email before login.",
  };
};

export const loginUser = async ({ email, password }) => {
  if (!email?.trim()) throw new Error("Please enter your email.");
  if (!password?.trim()) throw new Error("Please enter your password.");

  const userCredential = await signInWithEmailAndPassword(auth, email, password);

  await userCredential.user.reload();

  if (!userCredential.user.emailVerified) {
    throw new Error("Please verify your email before login.");
  }

  const uid = userCredential.user.uid;

  if (email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    return {
      uid,
      userData: {
        uid,
        email,
        role: "admin",
        name: "Admin",
      },
      redirectPath: "/admin",
      isAdmin: true,
    };
  }

  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    throw new Error("User profile not found in Firestore.");
  }

  const userData = userSnap.data();

  return {
    uid,
    userData,
    redirectPath: getRedirectPathByRole(userData.role),
    isAdmin: false,
  };
};

export const logoutUser = async () => {
  await signOut(auth);
};

export const forgotPassword = async (email) => {
  if (!email?.trim()) throw new Error("Please enter your email.");
  await sendPasswordResetEmail(auth, email);
  return "Password reset email sent successfully.";
};

export const getCurrentUserProfile = async () => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("No authenticated user found.");
  }

  const userRef = doc(db, "users", currentUser.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    throw new Error("User profile not found.");
  }

  return userSnap.data();
};