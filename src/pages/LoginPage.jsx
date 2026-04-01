import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerUser, loginUser } from "../services/authService";

export default function LoginPage() {
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState("");
  const [role, setRole] = useState("client");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [educationLevel, setEducationLevel] = useState("");
  const [experienceYears, setExperienceYears] = useState("");
  const [skillCategory, setSkillCategory] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [message, setMessage] = useState("");
  const [messageColor, setMessageColor] = useState("#dc2626");
  const [loading, setLoading] = useState(false);

  const pageStyle = {
    minHeight: "100vh",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    background: "#f1f5f9",
    padding: "20px",
  };

  const cardStyle = {
    width: "100%",
    maxWidth: "480px",
    background: "#ffffff",
    border: "1px solid #cbd5e1",
    borderRadius: "24px",
    padding: "28px",
    boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
  };

  const titleStyle = {
    marginTop: 0,
    marginBottom: "8px",
    fontSize: "32px",
    fontWeight: "700",
    color: "#0f172a",
  };

  const subTextStyle = {
    color: "#64748b",
    marginBottom: "20px",
  };

  const labelStyle = {
    display: "block",
    marginTop: "14px",
    marginBottom: "6px",
    fontWeight: "600",
    color: "#334155",
  };

  const inputStyle = {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #cbd5e1",
    borderRadius: "12px",
    boxSizing: "border-box",
    outline: "none",
    fontSize: "14px",
  };

  const buttonStyle = {
    width: "100%",
    padding: "12px",
    border: "none",
    borderRadius: "12px",
    background: "#2563eb",
    color: "#ffffff",
    cursor: "pointer",
    marginTop: "16px",
    fontWeight: "600",
    fontSize: "14px",
  };

  const secondaryButtonStyle = {
    ...buttonStyle,
    background: "#e2e8f0",
    color: "#0f172a",
  };

  const linkButtonStyle = {
    background: "transparent",
    border: "none",
    color: "#2563eb",
    cursor: "pointer",
    marginTop: "14px",
    padding: 0,
    fontWeight: "600",
  };

  const resetRegisterFields = () => {
    setName("");
    setRole("client");
    setPhone("");
    setAddress("");
    setEducationLevel("");
    setExperienceYears("");
    setSkillCategory("");
  };

  const resetCommonFields = () => {
    setEmail("");
    setPassword("");
  };

  const toggleMode = () => {
    setIsRegister((prev) => !prev);
    setMessage("");
    setMessageColor("#dc2626");
    resetRegisterFields();
    resetCommonFields();
  };

  const handleRegister = async () => {
    setMessage("");
    setMessageColor("#dc2626");

    try {
      setLoading(true);

      const result = await registerUser({
        name,
        role,
        phone,
        address,
        educationLevel,
        experienceYears,
        skillCategory,
        email,
        password,
      });

      setMessage(
        result.message ||
          "Account created successfully. Please verify your email before login."
      );
      setMessageColor("#16a34a");
      setIsRegister(false);
      resetRegisterFields();
      setPassword("");
    } catch (error) {
      setMessage(error.message);
      setMessageColor("#dc2626");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setMessage("");
    setMessageColor("#dc2626");

    try {
      setLoading(true);

      const result = await loginUser({
        email,
        password,
      });

      navigate(result.redirectPath);
    } catch (error) {
      setMessage(error.message);
      setMessageColor("#dc2626");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <h1 style={titleStyle}>FixSure</h1>
        <p style={subTextStyle}>
          {isRegister
            ? "Create your account to start using FixSure"
            : "Login to your FixSure account"}
        </p>

        {isRegister && (
          <>
            <label style={labelStyle}>Full Name</label>
            <input
              style={inputStyle}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
            />

            <label style={labelStyle}>Role</label>
            <select
              style={inputStyle}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="client">Client</option>
              <option value="worker">Worker</option>
            </select>

            <label style={labelStyle}>Phone Number</label>
            <input
              style={inputStyle}
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+947xxxxxxxx"
            />

            <label style={labelStyle}>Address</label>
            <input
              style={inputStyle}
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Your address"
            />

            {role === "worker" && (
              <>
                <label style={labelStyle}>Education Level</label>
                <input
                  style={inputStyle}
                  type="text"
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  placeholder="Education level"
                />

                <label style={labelStyle}>Experience Years</label>
                <input
                  style={inputStyle}
                  type="text"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  placeholder="Years of experience"
                />

                <label style={labelStyle}>Skill Category</label>
                <input
                  style={inputStyle}
                  type="text"
                  value={skillCategory}
                  onChange={(e) => setSkillCategory(e.target.value)}
                  placeholder="Electrician, plumber, automation engineer..."
                />
              </>
            )}
          </>
        )}

        <label style={labelStyle}>Email</label>
        <input
          style={inputStyle}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
        />

        <label style={labelStyle}>Password</label>
        <input
          style={inputStyle}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
        />

        {message && (
          <p style={{ color: messageColor, marginTop: "16px", lineHeight: "1.5" }}>
            {message}
          </p>
        )}

        {isRegister ? (
          <button style={buttonStyle} onClick={handleRegister} disabled={loading}>
            {loading ? "Creating Account..." : "Register"}
          </button>
        ) : (
          <button style={buttonStyle} onClick={handleLogin} disabled={loading}>
            {loading ? "Logging In..." : "Login"}
          </button>
        )}

        <button style={secondaryButtonStyle} onClick={toggleMode}>
          {isRegister ? "Already have an account? Login" : "Create new account"}
        </button>

        {!isRegister && (
          <button
            style={linkButtonStyle}
            onClick={() => navigate("/forgot-password")}
          >
            Forgot Password?
          </button>
        )}
      </div>
    </div>
  );
}