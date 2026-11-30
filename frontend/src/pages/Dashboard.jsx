
import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import API_BASE_URL from "../services/api";

const navigation = [
  { name: "Overview", icon: "⌂", path: "/dashboard" },
  { name: "My Readings", icon: "♡", path: "/readings" },
  { name: "Reports", icon: "▥", path: "/reports"  },
  { name: "Settings", icon: "⚙", path: null },
];

const getIndiaDate = (dateValue) => {
  const date = new Date(dateValue);

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year").value;
  const month = parts.find((part) => part.type === "month").value;
  const day = parts.find((part) => part.type === "day").value;

  return `${year}-${month}-${day}`;
};

function Dashboard() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

 
  const todayDate = getIndiaDate(new Date());

  const formattedToday = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Kolkata",
  });

  
  useEffect(() => {
    const fetchReadings = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        navigate("/");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_BASE_URL}/readings`, {
          method: "GET",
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
          throw new Error(
            data.message || "Unable to fetch readings."
          );
        }

        setReadings(data.readings || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchReadings();
  }, [navigate]);

  const sortedReadings = [...readings].sort((a, b) => {
    const dateComparison = getIndiaDate(
      b.reading_date
    ).localeCompare(
      getIndiaDate(a.reading_date)
    );

    if (dateComparison !== 0) {
      return dateComparison;
    }

    return Number(b.id) - Number(a.id);
  });

  
  const todayReadings = readings.filter(
    (reading) =>
      getIndiaDate(reading.reading_date) === todayDate
  );


  const latestReading = sortedReadings[0];


  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

 
  const handleNavigation = (item) => {
    setMenuOpen(false);

    if (item.path) {
      navigate(item.path);
    }
  };


  const formatDate = (dateValue) => {
    const dateString = getIndiaDate(dateValue);

    if (dateString === todayDate) {
      return "Today";
    }

    const [year, month, day] = dateString
      .split("-")
      .map(Number);

    const date = new Date(year, month - 1, day);

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-[#DCE6DC] text-[#294B43]">

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between bg-[#385D56] text-white p-5">
        <h1 className="text-2xl font-bold">
          sweety<span className="text-[#B6D8C6]">.</span>
        </h1>

        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="text-2xl"
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </header>

      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside
          className={`${
            menuOpen ? "block" : "hidden"
          } md:block w-full md:w-64 bg-[#385D56] text-white p-6 md:min-h-screen md:shrink-0 md:sticky md:top-0 md:h-screen`}
        >

          <h1 className="hidden md:block text-3xl font-bold mb-12">
            sweety<span className="text-[#B6D8C6]">.</span>
          </h1>

          <p className="text-xs uppercase tracking-widest text-[#B6D8C6] mb-5">
            Main Menu
          </p>

          <nav className="space-y-3">
            {navigation.map((item) => {
              const active = location.pathname === item.path;

              return (
                <button
                  key={item.name}
                  onClick={() => handleNavigation(item)}
                  disabled={!item.path}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-left transition ${
                    active
                      ? "bg-[#B6D8C6] text-[#294B43] font-semibold"
                      : item.path
                        ? "text-[#E0EDE4] hover:bg-white/10"
                        : "text-[#E0EDE4]/50 cursor-not-allowed"
                  }`}
                >
                  <span className="text-xl">
                    {item.icon}
                  </span>

                  {item.name}
                </button>
              );
            })}
          </nav>

          {/* Sidebar Message */}
          <div className="mt-12 p-4 rounded-2xl bg-white/10">
            <p className="font-semibold">
              Stay consistent!
            </p>

            <p className="text-sm text-[#D6E5DD] mt-2">
              Small daily steps can help you understand your health patterns.
            </p>
          </div>

        </aside>

        {/* Main Content */}
        <section className="flex-1 min-w-0 p-4 sm:p-6 lg:p-10">

          {/* Top Bar */}
          <div className="flex flex-wrap justify-between items-center gap-4 mb-10">

            <div>
              <p className="text-sm text-[#668075]">
                {formattedToday}
              </p>

              <h2 className="text-2xl sm:text-3xl font-bold mt-2">
                Welcome back, {user?.name || "User"}!
              </h2>

              <p className="text-[#75847A] mt-1">
                Here's your health overview.
              </p>
            </div>

            {/* Profile and Logout */}
            <div className="flex items-center gap-3 flex-wrap">

              <div className="flex items-center gap-3 bg-[#F5F7F0] p-3 rounded-2xl">

                <div className="w-11 h-11 bg-[#C7DDCE] rounded-full flex items-center justify-center text-xl">
                  👤
                </div>

                <div>
                  <p className="font-semibold text-sm">
                    My Profile
                  </p>

                  <p className="text-xs text-[#75847A]">
                    {user?.email || "Health account"}
                  </p>
                </div>

              </div>

              <button
                onClick={handleLogout}
                className="bg-[#F5F7F0] hover:bg-red-100 text-[#B34B4B] px-5 py-4 rounded-2xl font-semibold transition"
              >
                Logout
              </button>

            </div>
          </div>

          {/* Loading Message */}
          {loading && (
            <div className="bg-[#F5F7F0] rounded-2xl p-6 mb-8 text-center">
              Loading your readings...
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-100 text-red-700 rounded-2xl p-4 mb-8">
              {error}
            </div>
          )}

          {/* Overview Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">

            {/* Latest Glucose */}
            <div className="bg-[#F5F7F0] p-6 rounded-2xl shadow-sm">

              <div className="flex justify-between items-center">
                <p className="text-sm text-[#75847A]">
                  Latest glucose
                </p>

                <span className="text-2xl">♡</span>
              </div>

              <h3 className="text-4xl font-bold mt-4">
                {loading
                  ? "..."
                  : latestReading
                    ? latestReading.glucose_value
                    : "--"}

                <span className="text-base font-medium ml-2">
                  mg/dL
                </span>
              </h3>

              <p className="text-sm text-[#668075] mt-3">
                {latestReading
                  ? latestReading.time_slot
                  : "No readings recorded yet"}
              </p>

            </div>

            {/* Today's Readings */}
            <div className="bg-[#F5F7F0] p-6 rounded-2xl shadow-sm">

              <div className="flex justify-between items-center">
                <p className="text-sm text-[#75847A]">
                  Today's readings
                </p>

                <span className="text-2xl">▤</span>
              </div>

              <h3 className="text-4xl font-bold mt-4">
                {loading
                  ? "..."
                  : String(todayReadings.length).padStart(2, "0")}
              </h3>

              <p className="text-sm text-[#668075] mt-3">
                Out of 4 daily slots
              </p>

            </div>

            {/* Daily Goal */}
            <div className="bg-[#C7DDCE] p-6 rounded-2xl shadow-sm sm:col-span-2 xl:col-span-1">

              <p className="text-sm text-[#385D56]">
                Your daily goal
              </p>

              <h3 className="text-2xl font-bold mt-4">
                Stay consistent
              </h3>

              <p className="text-sm text-[#527D6D] mt-3">
                Keep your readings organized every day.
              </p>

            </div>

          </div>

          {/* Quick Action */}
          <div className="bg-gradient-to-r from-[#385D56] to-[#527D6D] rounded-2xl p-6 sm:p-8 text-white mb-8">

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">

              <div>
                <p className="text-[#D6E5DD] text-sm">
                  QUICK ACTION
                </p>

                <h3 className="text-2xl font-bold mt-2">
                  Record your glucose reading
                </h3>

                <p className="text-sm text-[#E0EDE4] mt-2">
                  Keep track of your daily measurements.
                </p>
              </div>

              <button
                onClick={() => navigate("/add-reading")}
                className="bg-[#C7E1D0] hover:bg-white text-[#294B43] px-6 py-3 rounded-xl font-semibold transition"
              >
                + Add Reading
              </button>

            </div>
          </div>

          {/* Recent Readings */}
          <div className="bg-[#F5F7F0] rounded-2xl p-6 shadow-sm">

            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">

              <div>
                <h3 className="text-xl font-bold">
                  Recent readings
                </h3>

                <p className="text-sm text-[#75847A] mt-1">
                  Your latest glucose records.
                </p>
              </div>

              <button
                onClick={() => navigate("/readings")}
                className="text-sm font-semibold text-[#3D7969] hover:underline"
              >
                View all →
              </button>

            </div>

            {loading ? (
              <p className="text-sm text-[#75847A] py-5">
                Fetching your readings...
              </p>
            ) : sortedReadings.length === 0 ? (
              <div className="border-t border-[#DCE6DC] py-8 text-center">

                <p className="text-3xl mb-3">♡</p>

                <h4 className="font-semibold">
                  No readings yet
                </h4>

                <p className="text-sm text-[#75847A] mt-2">
                  Your glucose readings will appear here once you add your first record.
                </p>

              </div>
            ) : (
              sortedReadings.slice(0, 5).map((reading) => (

                <div
                  key={reading.id}
                  className="flex flex-wrap justify-between items-center gap-3 border-t border-[#DCE6DC] py-5"
                >

                  <div>
                    <p className="font-semibold">
                      {reading.time_slot}
                    </p>

                    <p className="text-sm text-[#75847A] mt-1">
                      {formatDate(reading.reading_date)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xl font-bold">
                      {reading.glucose_value} mg/dL
                    </p>

                    <p className="text-xs text-[#75847A]">
                      Glucose reading
                    </p>
                  </div>

                </div>

              ))
            )}

          </div>

        </section>
      </div>
    </main>
  );
}

export default Dashboard;
