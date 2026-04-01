export default function ChatBox({ messages = [], currentUserId = "" }) {
  const chatBoxStyle = {
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "20px",
    padding: "20px",
    minHeight: "400px",
    maxHeight: "500px",
    overflowY: "auto",
  };

  if (!messages.length) {
    return (
      <div style={chatBoxStyle}>
        <p>No messages yet.</p>
      </div>
    );
  }

  return (
    <div style={chatBoxStyle}>
      {messages.map((msg) => {
        const isMine = msg.senderId === currentUserId;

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

              {msg.messageType === "image" && msg.fileUrl ? (
                <a href={msg.fileUrl} target="_blank" rel="noreferrer">
                  View Image
                </a>
              ) : msg.messageType === "video" && msg.fileUrl ? (
                <a href={msg.fileUrl} target="_blank" rel="noreferrer">
                  View Video
                </a>
              ) : msg.messageType === "file" && msg.fileUrl ? (
                <a href={msg.fileUrl} target="_blank" rel="noreferrer">
                  View File
                </a>
              ) : (
                <p style={{ margin: 0 }}>{msg.text}</p>
              )}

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
                  : "-"}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}