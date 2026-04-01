import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { auth } from "../../firebase";
import { createJob } from "../../services/jobService";
import {
  getAllCategoryNames,
  getSubCategories,
} from "../../utils/categories";

export default function CreateJobPage() {
  const navigate = useNavigate();

  const [mainCategory, setMainCategory] = useState("Home Services");
  const [subCategory, setSubCategory] = useState("Electrician");
  const [serviceMode, setServiceMode] = useState("onsite");

  const [service, setService] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [problem, setProblem] = useState("");

  const [serviceDate, setServiceDate] = useState("");
  const [serviceTime, setServiceTime] = useState("");

  const [pricingType, setPricingType] = useState("bidding");
  const [fixedPrice, setFixedPrice] = useState("");

  const [deadline, setDeadline] = useState("");
  const [permanentLocation, setPermanentLocation] = useState("");
  const [currentLocation, setCurrentLocation] = useState("");

  const [photoUrl, setPhotoUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const categories = getAllCategoryNames();
  const subCategories = getSubCategories(mainCategory);

  const handleCategoryChange = (value) => {
    setMainCategory(value);
    const subs = getSubCategories(value);
    setSubCategory(subs[0] || "");
    setServiceMode(value === "Engineering Services" ? "remote" : "onsite");
  };

  const handleCreateJob = async () => {
    setMessage("");

    if (!auth.currentUser) {
      setMessage("User not logged in.");
      return;
    }

    try {
      setLoading(true);

      const media = [
        ...(photoUrl ? [{ type: "image", url: photoUrl }] : []),
        ...(videoUrl ? [{ type: "video", url: videoUrl }] : []),
      ];

      await createJob({
        clientId: auth.currentUser.uid,
        mainCategory,
        subCategory,
        serviceMode,
        service,
        phone,
        address,
        problem,
        serviceDate,
        serviceTime,
        pricingType,
        fixedPrice,
        deadline,
        permanentLocation,
        currentLocation,
        media,
      });

      setMessage("✅ Job created successfully");

      // reset form
      setService("");
      setPhone("");
      setAddress("");
      setProblem("");
      setServiceDate("");
      setServiceTime("");
      setFixedPrice("");
      setDeadline("");
      setPermanentLocation("");
      setCurrentLocation("");
      setPhotoUrl("");
      setVideoUrl("");

    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "30px", maxWidth: "800px", margin: "auto" }}>
      <h1>Create Job</h1>

      <button onClick={() => navigate("/client")}>⬅ Back</button>

      <br /><br />

      <label>Main Category</label>
      <select
        value={mainCategory}
        onChange={(e) => handleCategoryChange(e.target.value)}
      >
        {categories.map((c) => (
          <option key={c}>{c}</option>
        ))}
      </select>

      <br /><br />

      <label>Sub Category</label>
      <select
        value={subCategory}
        onChange={(e) => setSubCategory(e.target.value)}
      >
        {subCategories.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>

      <br /><br />

      <label>Service Mode</label>
      <select
        value={serviceMode}
        onChange={(e) => setServiceMode(e.target.value)}
      >
        <option value="onsite">Onsite</option>
        <option value="remote">Remote</option>
      </select>

      <br /><br />

      <input
        placeholder="Service Title"
        value={service}
        onChange={(e) => setService(e.target.value)}
      />

      <br /><br />

      <input
        placeholder="Phone"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />

      <br /><br />

      <input
        placeholder="Address"
        value={address}
        onChange={(e) => setAddress(e.target.value)}
      />

      <br /><br />

      <textarea
        placeholder="Problem Description"
        value={problem}
        onChange={(e) => setProblem(e.target.value)}
      />

      <br /><br />

      <input
        type="date"
        value={serviceDate}
        onChange={(e) => setServiceDate(e.target.value)}
      />

      <br /><br />

      <input
        type="time"
        value={serviceTime}
        onChange={(e) => setServiceTime(e.target.value)}
      />

      <br /><br />

      <label>Pricing Type</label>
      <select
        value={pricingType}
        onChange={(e) => setPricingType(e.target.value)}
      >
        <option value="bidding">Bidding</option>
        <option value="fixed">Fixed</option>
      </select>

      <br /><br />

      {pricingType === "fixed" && (
        <>
          <input
            type="number"
            placeholder="Fixed Price"
            value={fixedPrice}
            onChange={(e) => setFixedPrice(e.target.value)}
          />
          <br /><br />
        </>
      )}

      <input
        type="datetime-local"
        value={deadline}
        onChange={(e) => setDeadline(e.target.value)}
      />

      <br /><br />

      <input
        placeholder="Permanent Location"
        value={permanentLocation}
        onChange={(e) => setPermanentLocation(e.target.value)}
      />

      <br /><br />

      <input
        placeholder="Current Location"
        value={currentLocation}
        onChange={(e) => setCurrentLocation(e.target.value)}
      />

      <br /><br />

      <input
        placeholder="Photo URL"
        value={photoUrl}
        onChange={(e) => setPhotoUrl(e.target.value)}
      />

      <br /><br />

      <input
        placeholder="Video URL"
        value={videoUrl}
        onChange={(e) => setVideoUrl(e.target.value)}
      />

      <br /><br />

      <button onClick={handleCreateJob} disabled={loading}>
        {loading ? "Creating..." : "Create Job"}
      </button>

      <br /><br />

      {message && <p>{message}</p>}
    </div>
  );
}