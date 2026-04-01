import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  addDoc,
  collection,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { auth, db } from "../../firebase";

export default function ChatPage() {
  const navigate = useNavigate();
  const { jobId } = useParams();

  const [user, setUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [messageInfo, setMessageInfo] = useState("");

  const pageStyle = {
    minHeight: "100vh",
    background: "#f1f5f9",
    padding: "20px",
  };

  const containerStyle = {
    maxWidth: "900px",
    margin: "0 auto",
  };

  const cardStyle = {
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "20px",
    padding: "20px",
    marginBottom: "20px",
  };

  const chatBoxStyle = {
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "20px",
    padding: "20px",
    minHeight: "400px",
    maxHeight: "500px",
    overflowY: "auto",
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
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate("/");
        return;
      }

      setUser(currentUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (!jobId) return;

    const q = query(
      collection(db, "messages"),
      where("jobId", "==", jobId),
      orderBy("createdAt", "asc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const allMessages = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));
      setMessages(allMessages);
    });

    return () => unsubscribe();
  }, [jobId]);

  const sendMessage = async () => {
    setMessageInfo("");

    if (!text.trim()) {
      setMessageInfo("Please type a message.");
      return;
    }

    if (!user) return;

    try {
      await addDoc(collection(db, "messages"), {
        jobId,
        senderId: user.uid,
        senderEmail: user.email || "",
        text: text.trim(),
        createdAt: serverTimestamp(),
      });

      setText("");
    } catch (error) {
      setMessageInfo(error.message);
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
            <h2>Loading chat...</h2>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <h1 style={{ marginTop: 0 }}>Job Chat</h1>
          <p><strong>Job ID:</strong> {jobId}</p>

          <button
            style={grayButtonStyle}
            onClick={() => navigate(-1)}
          >
            Back
          </button>

          <button
            style={redButtonStyle}
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

        <div style={chatBoxStyle}>
          {messages.length === 0 && <p>No messages yet.</p>}

          {messages.map((msg) => {
            const isMine = msg.senderId === user?.uid;

            return (
              <div
                key={msg.id}
                style={{
                  display: "flex",
                  justifyContent: isMine ? "flex-end" : "flex-start",
                  marginBottom: "12px",
                }}
              >
                <div
                  style={{
                    maxWidth: "70%",
                    padding: "12px",
                    borderRadius: "12px",
                    background: isMine ? "#dbeafe" : "#e2e8f0",
                    border: "1px solid #cbd5e1",
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      fontSize: "12px",
                      color: "#475569",
                      marginBottom: "6px",
                    }}
                  >
                    {msg.senderEmail || "Unknown"}
                  </p>
                  <p style={{ margin: 0 }}>{msg.text}</p>
                  <p
                    style={{
                      margin: 0,
                      fontSize: "11px",
                      color: "#64748b",
                      marginTop: "6px",
                    }}
                  >
                    {msg.createdAt?.seconds
                      ? new Date(msg.createdAt.seconds * 1000).toLocaleString()
                      : "Sending..."}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div style={cardStyle}>
          <h2>Send Message</h2>

          <textarea
            style={inputStyle}
            rows="4"
            placeholder="Type your message"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <button style={buttonStyle} onClick={sendMessage}>
            Send
          </button>

          {messageInfo && (
            <p style={{ marginTop: "12px", color: "red" }}>{messageInfo}</p>
          )}
        </div>
      </div>
    </div>
  );
}