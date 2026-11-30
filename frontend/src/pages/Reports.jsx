
import { useCallback, useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import API_BASE_URL from "../services/api";

const timeSlots = [
  "Morning (fasting)",
  "After breakfast",
  "After lunch",
  "After dinner",
];

const reportOptions = [
  { label: "Daily", value: "daily" },
  { label: "Month to Date", value: "month-to-date" },
  { label: "Monthly", value: "monthly" },
];

 
function getIndiaDate(dateValue = new Date()) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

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
  if (!dateValue) return "—";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function Reports() {
  const navigate = useNavigate();

  const [reportType, setReportType] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(getIndiaDate());

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
 
  const fetchReport = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/");
      return;
    }

    if (!selectedDate) {
      setError("Please select a valid date.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setReport(null);

      const response = await fetch(
        `${API_BASE_URL}/reports/${reportType}?date=${selectedDate}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/");
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch report.");
      }

      setReport(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [navigate, reportType, selectedDate]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

   
  const summary = report?.summary || {};

  const summaryCards = [
    {
      title: "Highest",
      value: summary.highest,
      unit: "mg/dL",
      color: "text-blue-600",
    },
    {
      title: "Lowest",
      value: summary.lowest,
      unit: "mg/dL",
      color: "text-purple-600",
    },
    {
      title: "Average",
      value: summary.average,
      unit: "mg/dL",
      color: "text-amber-600",
    },
    {
      title: "Total Readings",
      value: summary.total_readings,
      unit: "readings",
      color: "text-teal-700",
    },
  ];
 
  const trendData = (report?.trend || [])
    .map((item) => ({
      date: getIndiaDate(item.reading_date),
      average: Number(item.average),
    }))
    .filter((item) => item.date && Number.isFinite(item.average));
 
  const dailyChartData = timeSlots.map((slot) => {
    const reading = (report?.readings || []).find(
      (item) => item.time_slot === slot
    );

    return {
      slot:
        slot === "Morning (fasting)"
          ? "Morning"
          : slot === "After breakfast"
            ? "Breakfast"
            : slot === "After lunch"
              ? "Lunch"
              : "Dinner",
      glucose: reading ? Number(reading.glucose_value) : null,
    };
  });

  const hasDailyReadings = dailyChartData.some(
    (item) => item.glucose !== null
  );

  return (
    <main className="min-h-screen bg-[#DCE6DC] text-[#294B43] p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Reports</h1>

            <p className="text-[#75847A] mt-2">
              Understand your glucose measurement history.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="bg-[#F5F7F0] hover:bg-white px-5 py-3 rounded-xl font-semibold transition"
          >
            ← Dashboard
          </Link>
        </div>

        {/* Report Selection */}
        <section className="bg-[#F5F7F0] rounded-2xl p-6 mb-8 shadow-sm">
          <h2 className="text-xl font-bold mb-5">
            Select report
          </h2>

          <div className="flex flex-wrap gap-3 mb-6">
            {reportOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setReportType(option.value)}
                className={`px-5 py-3 rounded-xl font-semibold transition ${
                  reportType === option.value
                    ? "bg-[#385D56] text-white"
                    : "bg-[#DCE6DC] hover:bg-[#C8D8CD]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div className="max-w-sm">
            <label className="block text-sm font-semibold mb-2">
              {reportType === "monthly"
                ? "Choose a reference date (report covers the previous month)"
                : "Select date"}
            </label>

            <input
              type="date"
              value={selectedDate}
              max={getIndiaDate()}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full border border-[#DCE6DC] rounded-xl p-3 bg-white"
            />
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-xl mb-6">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="bg-[#F5F7F0] rounded-2xl p-10 text-center">
            <p className="text-[#75847A]">
              Generating your report...
            </p>
          </div>
        ) : report ? (
          <>
            {/* Report Period */}
            <section className="bg-[#385D56] text-white rounded-2xl p-6 mb-8">
              <p className="text-sm text-[#D6E5DD]">
                {reportOptions.find(
                  (option) => option.value === reportType
                )?.label}{" "}
                Report
              </p>

              <h2 className="text-2xl font-bold mt-2">
                {formatDate(report.period?.start_date)}
                {" — "}
                {formatDate(report.period?.end_date)}
              </h2>

              <p className="text-sm text-[#D6E5DD] mt-2">
                Your glucose measurement summary
              </p>
            </section>

            {/* Summary Cards */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              {summaryCards.map((card) => (
                <div
                  key={card.title}
                  className="bg-[#F5F7F0] rounded-2xl p-6 shadow-sm"
                >
                  <p className="text-sm text-[#75847A]">
                    {card.title}
                  </p>

                  <h3 className={`text-3xl font-bold mt-3 ${card.color}`}>
                    {card.value ?? "—"}
                  </h3>

                  <p className="text-xs text-[#75847A] mt-2">
                    {card.unit}
                  </p>
                </div>
              ))}
            </section>

            {/* Glucose Trend Chart */}
            <section className="bg-[#F5F7F0] rounded-2xl p-6 mb-8 shadow-sm">
              <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <div>
                  <h3 className="text-xl font-bold">
                    Glucose Trend
                  </h3>

                  <p className="text-sm text-[#75847A] mt-1">
                    Average glucose measurements by date
                  </p>
                </div>

                <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
                  Trend Analysis
                </span>
              </div>

              {trendData.length === 0 ? (
                <p className="text-center py-12 text-[#75847A]">
                  No trend data available for this period.
                </p>
              ) : (
                <div className="w-full h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={trendData}
                      margin={{
                        top: 10,
                        right: 20,
                        left: 0,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#DCE6DC"
                      />

                      <XAxis
                        dataKey="date"
                        tick={{ fill: "#75847A", fontSize: 12 }}
                      />

                      <YAxis
                        domain={["auto", "auto"]}
                        tick={{ fill: "#75847A", fontSize: 12 }}
                        width={45}
                      />

                      <Tooltip
                        formatter={(value) => [
                          `${value} mg/dL`,
                          "Average glucose",
                        ]}
                      />

                      <Line
                        type="monotone"
                        dataKey="average"
                        stroke="#2563EB"
                        strokeWidth={3}
                        dot={{
                          r: 5,
                          fill: "#2563EB",
                          stroke: "#FFFFFF",
                          strokeWidth: 2,
                        }}
                        activeDot={{ r: 7 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            {/* Daily Slot Comparison */}
            {reportType === "daily" && (
              <section className="bg-[#F5F7F0] rounded-2xl p-6 mb-8 shadow-sm">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                  <div>
                    <h3 className="text-xl font-bold">
                      Daily Slot Comparison
                    </h3>

                    <p className="text-sm text-[#75847A] mt-1">
                      Compare glucose readings across your four daily slots.
                    </p>
                  </div>

                  <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-xs font-semibold">
                    Daily Analysis
                  </span>
                </div>

                {!hasDailyReadings ? (
                  <p className="text-center py-12 text-[#75847A]">
                    No readings available for comparison.
                  </p>
                ) : (
                  <div className="w-full h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={dailyChartData}
                        margin={{
                          top: 10,
                          right: 20,
                          left: 0,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#DCE6DC"
                        />

                        <XAxis
                          dataKey="slot"
                          tick={{ fill: "#75847A", fontSize: 12 }}
                        />

                        <YAxis
                          domain={[0, "auto"]}
                          tick={{ fill: "#75847A", fontSize: 12 }}
                          width={45}
                        />

                        <Tooltip
                          formatter={(value) => [
                            `${value} mg/dL`,
                            "Glucose",
                          ]}
                        />

                        <Bar
                          dataKey="glucose"
                          fill="#F59E0B"
                          radius={[8, 8, 0, 0]}
                          maxBarSize={65}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </section>
            )}

            {/* Daily Readings */}
            {reportType === "daily" && (
              <section className="bg-[#F5F7F0] rounded-2xl p-6 shadow-sm">
                <h3 className="text-xl font-bold mb-6">
                  Daily readings
                </h3>

                {!report.readings?.length ? (
                  <div className="text-center py-10">
                    <p className="text-3xl mb-3">♡</p>

                    <h4 className="font-semibold text-lg">
                      No readings for this date
                    </h4>

                    <p className="text-sm text-[#75847A] mt-2">
                      Add a glucose reading to see it in this report.
                    </p>

                    <Link
                      to="/add-reading"
                      className="inline-block mt-5 bg-[#385D56] hover:bg-[#294B43] text-white px-6 py-3 rounded-xl font-semibold"
                    >
                      + Add Reading
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {report.readings.map((reading) => (
                      <div
                        key={reading.id}
                        className="flex flex-wrap justify-between items-center gap-3 border border-[#DCE6DC] rounded-xl p-4"
                      >
                        <div>
                          <p className="font-semibold">
                            {reading.time_slot}
                          </p>

                          <p className="text-sm text-[#75847A] mt-1">
                            {formatDate(reading.reading_date)}
                          </p>
                        </div>

                        <p className="text-xl font-bold">
                          {reading.glucose_value}
                          <span className="text-sm font-medium ml-1">
                            mg/dL
                          </span>
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Empty state for period reports */}
            {reportType !== "daily" &&
              Number(summary.total_readings || 0) === 0 && (
                <div className="bg-[#F5F7F0] rounded-2xl p-8 text-center mt-8">
                  <h3 className="font-semibold text-lg">
                    No readings in this period
                  </h3>

                  <p className="text-sm text-[#75847A] mt-2">
                    Your report will show statistics when readings are available.
                  </p>
                </div>
              )}
          </>
        ) : null}
      </div>
    </main>
  );
}

export default Reports;
