
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API_BASE_URL from "../services/api";


function getIndiaDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = {};

  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return `${values.year}-${values.month}-${values.day}`;
}

function AddReading() {
  const navigate = useNavigate();

  const today = getIndiaDate();

  const [formData, setFormData] = useState({
    reading_date: today,
    time_slot: "",
    glucose_value: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const timeSlots = [
    "Morning (fasting)",
    "After breakfast",
    "After lunch",
    "After dinner",
  ];


  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const glucoseValue = Number(formData.glucose_value);

    if (!formData.reading_date || !formData.time_slot) {
      setError("Please complete all fields.");
      return;
    }

    if (!formData.glucose_value.trim()) {
      setError("Please enter a glucose value.");
      return;
    }

   
    if (!timeSlots.includes(formData.time_slot)) {
      setError("Please select a valid time slot.");
      return;
    }

   
    if (
      !Number.isInteger(glucoseValue) ||
      glucoseValue < 40 ||
      glucoseValue > 600
    ) {
      setError("Glucose value must be between 40 and 600 mg/dL.");
      return;
    }

 
    if (formData.reading_date > getIndiaDate()) {
      setError("You cannot select a future date.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/readings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reading_date: formData.reading_date,
          time_slot: formData.time_slot,
          glucose_value: glucoseValue,
        }),
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save your reading."
        );
      }

      setSuccess("Your glucose reading was saved successfully!");

      setFormData({
        reading_date: getIndiaDate(),
        time_slot: "",
        glucose_value: "",
      });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#DCE6DC] p-4 sm:p-8 text-[#294B43]">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              Add Reading
            </h1>

            <p className="text-[#75847A] mt-2">
              Record your blood glucose measurement.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="bg-[#F5F7F0] hover:bg-white px-4 py-3 rounded-xl font-semibold transition"
          >
            ← Dashboard
          </Link>
        </div>

        {/* Form Card */}
        <div className="bg-[#F5F7F0] rounded-3xl p-6 sm:p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Reading Date */}
            <div>
              <label
                htmlFor="reading_date"
                className="block font-semibold mb-2"
              >
                Reading date
              </label>

              <input
                type="date"
                id="reading_date"
                name="reading_date"
                value={formData.reading_date}
                max={today}
                onChange={handleChange}
                className="w-full border border-[#C7D8CC] rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-[#6C9B83]"
                required
              />
            </div>

            {/* Time Slot */}
            <div>
              <label
                htmlFor="time_slot"
                className="block font-semibold mb-2"
              >
                Time slot
              </label>

              <select
                id="time_slot"
                name="time_slot"
                value={formData.time_slot}
                onChange={handleChange}
                className="w-full border border-[#C7D8CC] rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-[#6C9B83]"
                required
              >
                <option value="">Select a time slot</option>

                {timeSlots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>

            {/* Glucose Value */}
            <div>
              <label
                htmlFor="glucose_value"
                className="block font-semibold mb-2"
              >
                Glucose value (mg/dL)
              </label>

              <input
                type="number"
                id="glucose_value"
                name="glucose_value"
                value={formData.glucose_value}
                onChange={handleChange}
                min="40"
                max="600"
                step="1"
                placeholder="Enter glucose value"
                className="w-full border border-[#C7D8CC] rounded-xl px-4 py-3 bg-white outline-none focus:ring-2 focus:ring-[#6C9B83]"
                required
              />

              <p className="text-xs text-[#75847A] mt-2">
                Enter an integer between 40 and 600 mg/dL.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-100 text-red-700 p-4 rounded-xl text-sm">
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="bg-green-100 text-green-700 p-4 rounded-xl text-sm">
                {success}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#385D56] hover:bg-[#294B43] disabled:opacity-60 text-white py-4 rounded-xl font-semibold transition"
            >
              {loading ? "Saving reading..." : "Save Reading"}
            </button>

          </form>
        </div>

        <p className="text-center text-sm text-[#75847A] mt-6">
          Your readings are private and linked to your account.
        </p>

      </div>
    </main>
  );
}

export default AddReading;
