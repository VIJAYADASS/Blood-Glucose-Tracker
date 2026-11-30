
import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import API_BASE_URL from "../services/api";

const timeSlots = [
  "Morning (fasting)",
  "After breakfast",
  "After lunch",
  "After dinner",
];
 
function getIndiaDate(dateValue) {
  const date = new Date(dateValue);

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const values = {};

  parts.forEach((part) => {
    values[part.type] = part.value;
  });

  return `${values.year}-${values.month}-${values.day}`;
}


function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateValue));
}

function Readings() {
  const navigate = useNavigate();


  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    reading_date: "",
    time_slot: "",
    glucose_value: "",
  });

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);


  const fetchReadings = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_BASE_URL}/readings`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch readings.");
      }

      setReadings(data.readings || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [navigate]);
 
  useEffect(() => {
    fetchReadings();
  }, [fetchReadings]);

   
  const handleEdit = (reading) => {
    setEditingId(reading.id);

    setEditForm({
      reading_date: getIndiaDate(reading.reading_date),
      time_slot: reading.time_slot,
      glucose_value: String(reading.glucose_value),
    });

    setError("");
    setSuccess("");
  };

 
  const handleChange = (e) => {
    const { name, value } = e.target;

    setEditForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  
  const handleCancelEdit = () => {
    setEditingId(null);

    setEditForm({
      reading_date: "",
      time_slot: "",
      glucose_value: "",
    });

    setError("");
  };

 
  const handleUpdate = async (id) => {
    setError("");
    setSuccess("");

    const value = Number(editForm.glucose_value);

    if (
      !editForm.reading_date ||
      !editForm.time_slot ||
      !editForm.glucose_value.trim()
    ) {
      setError("Please complete all fields.");
      return;
    }

    if (!timeSlots.includes(editForm.time_slot)) {
      setError("Please select a valid time slot.");
      return;
    }

    if (!Number.isInteger(value) || value < 40 || value > 600) {
      setError(
        "Glucose value must be an integer between 40 and 600."
      );
      return;
    }

    if (editForm.reading_date > getIndiaDate(new Date())) {
      setError("Reading date cannot be in the future.");
      return;
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE_URL}/readings/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reading_date: editForm.reading_date,
          time_slot: editForm.time_slot,
          glucose_value: value,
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
        throw new Error(data.message || "Unable to update reading.");
      }

      setEditingId(null);
      setSuccess("Reading updated successfully!");

      await fetchReadings();
    } catch (err) {
      setError(err.message || "Unable to update reading.");
    } finally {
      setSaving(false);
    }
  };
 
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this reading?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingId(id);

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_BASE_URL}/readings/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete reading.");
      }

      setReadings((previousReadings) =>
        previousReadings.filter(
          (reading) => String(reading.id) !== String(id)
        )
      );

      if (String(editingId) === String(id)) {
        setEditingId(null);
      }

      setSuccess("Reading deleted successfully!");
    } catch (err) {
      setError(err.message || "Unable to delete reading.");
    } finally {
      setDeletingId(null);
    }
  };

 
  const sortedReadings = [...readings].sort((a, b) => {
    const dateA = new Date(a.reading_date).getTime();
    const dateB = new Date(b.reading_date).getTime();

    return dateB - dateA || Number(b.id) - Number(a.id);
  });

  return (
    <main className="min-h-screen bg-[#DCE6DC] text-[#294B43] p-4 sm:p-8">
      <div className="max-w-5xl mx-auto">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              My Readings
            </h1>

            <p className="text-[#75847A] mt-2">
              View and manage your glucose records.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="bg-[#F5F7F0] hover:bg-white px-5 py-3 rounded-xl font-semibold transition"
          >
            ← Dashboard
          </Link>
        </div>

        {/* Summary */}
        <div className="bg-[#385D56] text-white rounded-2xl p-6 mb-8">
          <p className="text-sm text-[#D6E5DD]">
            Total readings
          </p>

          <h2 className="text-4xl font-bold mt-2">
            {loading ? "..." : readings.length}
          </h2>

          <p className="text-sm text-[#D6E5DD] mt-2">
            Your recorded glucose measurements
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Success message */}
        {success && (
          <div className="bg-green-100 text-green-800 p-4 rounded-xl mb-6">
            {success}
          </div>
        )}

        {/* Readings List */}
        <div className="bg-[#F5F7F0] rounded-2xl p-6 shadow-sm">
          <h3 className="text-xl font-bold mb-6">
            All readings
          </h3>

          {loading ? (
            <p className="text-center py-10 text-[#75847A]">
              Loading your readings...
            </p>
          ) : sortedReadings.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">♡</p>

              <h4 className="font-semibold text-lg">
                No readings yet
              </h4>

              <p className="text-sm text-[#75847A] mt-2">
                Start recording your glucose measurements.
              </p>

              <Link
                to="/add-reading"
                className="inline-block mt-5 bg-[#385D56] hover:bg-[#294B43] text-white px-6 py-3 rounded-xl font-semibold transition"
              >
                + Add Reading
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {sortedReadings.map((reading) => (
                <div
                  key={reading.id}
                  className="border border-[#DCE6DC] rounded-xl p-5"
                >

                  {editingId === reading.id ? (

                    /* Edit Form */
                    <div className="space-y-4">
                      <h4 className="font-bold text-lg">
                        Edit reading
                      </h4>

                      {/* Date */}
                      <div>
                        <label className="block text-sm font-semibold mb-2">
                          Reading date
                        </label>

                        <input
                          type="date"
                          name="reading_date"
                          value={editForm.reading_date}
                          onChange={handleChange}
                          max={getIndiaDate(new Date())}
                          className="w-full border border-[#DCE6DC] rounded-lg p-3 bg-white"
                        />
                      </div>

                      {/* Time Slot */}
                      <div>
                        <label className="block text-sm font-semibold mb-2">
                          Time slot
                        </label>

                        <select
                          name="time_slot"
                          value={editForm.time_slot}
                          onChange={handleChange}
                          className="w-full border border-[#DCE6DC] rounded-lg p-3 bg-white"
                        >
                          {timeSlots.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Glucose Value */}
                      <div>
                        <label className="block text-sm font-semibold mb-2">
                          Glucose value (mg/dL)
                        </label>

                        <input
                          type="number"
                          name="glucose_value"
                          min="40"
                          max="600"
                          step="1"
                          value={editForm.glucose_value}
                          onChange={handleChange}
                          className="w-full border border-[#DCE6DC] rounded-lg p-3 bg-white"
                        />
                      </div>

                      {/* Buttons */}
                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => handleUpdate(reading.id)}
                          disabled={saving}
                          className="bg-[#385D56] hover:bg-[#294B43] disabled:opacity-50 text-white px-5 py-2 rounded-lg font-semibold"
                        >
                          {saving ? "Saving..." : "Save Changes"}
                        </button>

                        <button
                          type="button"
                          onClick={handleCancelEdit}
                          disabled={saving}
                          className="bg-gray-200 hover:bg-gray-300 disabled:opacity-50 px-5 py-2 rounded-lg font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>

                  ) : (

                    /* Reading Details */
                    <div className="flex flex-wrap justify-between items-center gap-4">
                      <div>
                        <p className="font-semibold">
                          {reading.time_slot}
                        </p>

                        <p className="text-sm text-[#75847A] mt-1">
                          {formatDate(reading.reading_date)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        <div className="text-right">
                          <p className="text-2xl font-bold">
                            {reading.glucose_value}

                            <span className="text-sm font-medium ml-1">
                              mg/dL
                            </span>
                          </p>

                          <p className="text-xs text-[#75847A] mt-1">
                            Reading #{reading.id}
                          </p>
                        </div>

                        {/* Edit and Delete */}
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(reading)}
                            className="bg-[#DCE6DC] hover:bg-[#C8D8CD] px-4 py-2 rounded-lg font-semibold text-sm"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(reading.id)}
                            disabled={deletingId === reading.id}
                            className="bg-red-100 hover:bg-red-200 disabled:opacity-50 text-red-700 px-4 py-2 rounded-lg font-semibold text-sm"
                          >
                            {deletingId === reading.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}

export default Readings;
