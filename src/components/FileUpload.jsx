import { useState } from "react";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "../firebase";

export default function FileUpload({
  label = "Upload File",
  folder = "uploads",
  accept = "*",
  onUploadComplete,
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  const wrapperStyle = {
    marginTop: "16px",
    marginBottom: "16px",
  };

  const inputStyle = {
    display: "block",
    marginTop: "8px",
  };

  const buttonStyle = {
    padding: "10px 16px",
    border: "none",
    borderRadius: "10px",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
    marginTop: "10px",
  };

  const handleFileChange = (e) => {
    setMessage("");
    const file = e.target.files?.[0] || null;
    setSelectedFile(file);
  };

  const handleUpload = async () => {
    setMessage("");

    if (!selectedFile) {
      setMessage("Please select a file first.");
      return;
    }

    try {
      setUploading(true);

      const safeFileName = `${Date.now()}_${selectedFile.name}`;
      const storageRef = ref(storage, `${folder}/${safeFileName}`);

      await uploadBytes(storageRef, selectedFile);
      const downloadURL = await getDownloadURL(storageRef);

      setMessage("File uploaded successfully.");

      if (onUploadComplete) {
        onUploadComplete(downloadURL, selectedFile);
      }

      setSelectedFile(null);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={wrapperStyle}>
      <label>{label}</label>

      <input
        style={inputStyle}
        type="file"
        accept={accept}
        onChange={handleFileChange}
      />

      {selectedFile && (
        <p style={{ marginTop: "8px" }}>
          <strong>Selected:</strong> {selectedFile.name}
        </p>
      )}

      <button
        type="button"
        style={buttonStyle}
        onClick={handleUpload}
        disabled={uploading}
      >
        {uploading ? "Uploading..." : "Upload"}
      </button>

      {message && (
        <p
          style={{
            marginTop: "10px",
            color: message.includes("successfully") ? "green" : "red",
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}