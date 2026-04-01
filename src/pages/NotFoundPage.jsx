import { useNavigate } from "react-router-dom";

export default function NotFoundPage() {
  const navigate = useNavigate();

  const pageStyle = {
    minHeight: "100vh",
    background: "#f1f5f9",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
  };

  const cardStyle = {
    width: "100%",
    maxWidth: "500px",
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "20px",
    padding: "30px",
    textAlign: "center",
  };

  const buttonStyle = {
    padding: "10px 16px",
    border: "none",
    borderRadius: "10px",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    marginTop: "20px",
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h1 style={{ marginTop: 0, fontSize: "48px", color: "#dc2626" }}>
          404
        </h1>
        <h2>Page Not Found</h2>
        <p style={{ color: "#475569" }}>
          The page you are looking for does not exist or has been moved.
        </p>

        <button style={buttonStyle} onClick={() => navigate("/")}>
          Go to Login
        </button>
      </div>
    </div>
  );
}