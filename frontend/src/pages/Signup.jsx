
import { useState } from "react";
import API_BASE_URL from "../services/api";
import { Link } from "react-router-dom";

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
 
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setMessage("");
  };

  
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

  
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/auth/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Signup failed.");
      }

      setMessage("Account created successfully! You can now sign in.");

      setFormData({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#DCE6DC] flex items-center justify-center p-4 sm:p-6">

      <div className="w-full max-w-6xl min-h-[650px] bg-[#F1F3EB] rounded-3xl overflow-hidden shadow-2xl grid md:grid-cols-2">

        {/* Left branding section */}
        <section className="bg-gradient-to-br from-[#527D6D] to-[#385D56] text-white p-8 sm:p-12 flex flex-col justify-between">

          <h1 className="text-3xl font-bold tracking-wide">
            sweety<span className="text-[#C6E4C9]">.</span>
          </h1>

          <div className="py-8">
            <div className="text-5xl mb-6">✿</div>

            <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
              Start your
              <br />
              wellness journey.
            </h2>

            <p className="mt-5 text-[#E0EDE4] leading-7 max-w-sm">
              Create your personal space to track glucose
              readings, discover patterns and understand
              your health better.
            </p>

            <div className="mt-8 space-y-4">

              <div className="flex items-center gap-3">
                <span className="bg-white/15 rounded-full p-2">
                  ✓
                </span>
                <span className="text-sm">
                  Track your daily readings
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="bg-white/15 rounded-full p-2">
                  ✓
                </span>
                <span className="text-sm">
                  Understand your glucose trends
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="bg-white/15 rounded-full p-2">
                  ✓
                </span>
                <span className="text-sm">
                  Keep your health records organized
                </span>
              </div>

            </div>
          </div>

          <p className="text-sm text-[#D6E5DD]">
            Small steps. Better understanding. Healthier days.
          </p>

        </section>

        {/* Right signup form */}
        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12">

          <div className="w-full max-w-md">

            <div className="mb-6">
              <p className="text-sm font-semibold text-[#548274]">
                CREATE YOUR ACCOUNT
              </p>

              <h2 className="text-3xl font-bold text-[#294B43] mt-2">
                Join Sweety
              </h2>

              <p className="text-[#75847A] mt-2">
                Let's get started with your health journey.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Full name */}
              <div>
                <label className="block text-sm font-medium text-[#385D56] mb-2">
                  Full name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-[#D4DED3] bg-white text-[#294B43] outline-none focus:ring-2 focus:ring-[#70A38D] transition"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-[#385D56] mb-2">
                  Email address
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full px-4 py-3 rounded-xl border border-[#D4DED3] bg-white text-[#294B43] outline-none focus:ring-2 focus:ring-[#70A38D] transition"
                />
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-[#385D56] mb-2">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 characters"
                    autoComplete="new-password"
                    minLength={8}
                    required
                    className="w-full px-4 py-3 pr-20 rounded-xl border border-[#D4DED3] bg-white text-[#294B43] outline-none focus:ring-2 focus:ring-[#70A38D] transition"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#548274] hover:text-[#294B43]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Confirm password */}
              <div>
                <label className="block text-sm font-medium text-[#385D56] mb-2">
                  Confirm password
                </label>

                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    required
                    className="w-full px-4 py-3 pr-20 rounded-xl border border-[#D4DED3] bg-white text-[#294B43] outline-none focus:ring-2 focus:ring-[#70A38D] transition"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-[#548274] hover:text-[#294B43]"
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {/* Error message */}
              {error && (
                <p
                  role="alert"
                  className="text-red-600 text-sm bg-red-50 p-3 rounded-lg"
                >
                  {error}
                </p>
              )}

              {/* Success message */}
              {message && (
                <p
                  role="status"
                  className="text-green-700 text-sm bg-green-50 p-3 rounded-lg"
                >
                  {message}
                </p>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#3D7969] hover:bg-[#315F53] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-[#3D7969]/20 transition duration-300"
              >
                {loading ? "Creating account..." : "Create account →"}
              </button>

            </form>

            <p className="text-center text-sm text-[#75847A] mt-6">
              Already have an account?{" "}
              <Link
                to="/"
                className="text-[#3D7969] font-semibold hover:underline"
                >
                Sign in
                </Link>
            </p>

          </div>

        </section>

      </div>

    </main>
  );
}

export default Signup;
