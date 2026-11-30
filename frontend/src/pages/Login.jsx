
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API_BASE_URL from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
 
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Invalid email or password.");
      }

      if (!data.token || !data.user) {
        throw new Error("Invalid login response from server.");
      }
 
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

    
      navigate("/dashboard");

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
        <section className="bg-gradient-to-br from-[#385D56] to-[#294B43] text-white p-8 sm:p-12 flex flex-col justify-between">

          <h1 className="text-3xl font-bold tracking-wide">
            sweety<span className="text-[#B6D8C6]">.</span>
          </h1>

          <div className="py-10">
            <div className="text-5xl mb-6">♡</div>

            <h2 className="text-3xl sm:text-4xl font-bold leading-tight">
              Your health,
              <br />
              your rhythm.
            </h2>

            <p className="mt-5 text-[#D6E5DD] leading-7 max-w-sm">
              A simple way to understand your glucose
              patterns and build healthier habits every day.
            </p>

            <div className="mt-8 inline-flex items-center gap-3 bg-white/10 border border-white/10 rounded-2xl p-4">
              <span className="text-2xl">✦</span>
              <span className="text-sm">
                Your personal health companion
              </span>
            </div>
          </div>

          <p className="text-sm text-[#D6E5DD]">
            Small steps. Better understanding. Healthier days.
          </p>

        </section>

        {/* Right login section */}
        <section className="flex items-center justify-center p-6 sm:p-12">

          <div className="w-full max-w-md">

            <div className="mb-8">
              <p className="text-sm font-semibold text-[#548274]">
                WELCOME BACK
              </p>

              <h2 className="text-3xl font-bold text-[#294B43] mt-2">
                Sign in to Sweety
              </h2>

              <p className="text-[#75847A] mt-2">
                Continue your health tracking journey.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">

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
                    placeholder="Enter your password"
                    autoComplete="current-password"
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

              {/* Error message */}
              {error && (
                <p
                  role="alert"
                  className="text-red-600 text-sm bg-red-50 p-3 rounded-lg"
                >
                  {error}
                </p>
              )}

              {/* Forgot password */}
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setError("Password reset is not available yet.")
                  }
                  className="text-sm text-[#548274] font-medium hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#3D7969] hover:bg-[#315F53] disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-[#3D7969]/20 transition duration-300"
              >
                {loading ? "Signing in..." : "Sign in →"}
              </button>

            </form>

            <p className="text-center text-sm text-[#75847A] mt-8">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-[#3D7969] font-semibold hover:underline"
              >
                Create account
              </Link>
            </p>

          </div>

        </section>

      </div>

    </main>
  );
}

export default Login;
