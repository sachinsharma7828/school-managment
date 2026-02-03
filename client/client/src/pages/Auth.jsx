import { useState } from "react";
import api from "../api";

export default function Auth() {
  // const [isLogin, setIsLogin] = useState(true); // Always login now
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    // name: "", // Removed
    email: "",
    // phone: "", // Removed
    // role: "Student", // Removed
    password: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Login Logic only
      const res = await api.post("/auth/login", {
        email: formData.email,
        password: formData.password
      });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);
      localStorage.setItem("userName", res.data.user.name);
      localStorage.setItem("userEmail", res.data.user.email);
      localStorage.setItem("userId", res.data.user.id);
      window.location.href = `/${res.data.user.role.toLowerCase() === 'admin' ? 'admin' : res.data.user.role.toLowerCase() === 'student' ? 'student' : 'teacher'}`;
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-gradient" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
      <div className="card shadow-lg border-0 rounded-4 overflow-hidden" style={{ maxWidth: '450px', width: '100%', backdropFilter: 'blur(10px)', backgroundColor: 'rgba(255, 255, 255, 0.9)' }}>
        <div className="card-body p-5">
          <div className="text-center mb-4">
            <div className="bg-primary bg-opacity-10 d-inline-block p-3 rounded-circle mb-3">
              <i className="bi bi-mortarboard-fill text-primary fs-1"></i>
            </div>
            <h2 className="fw-bold text-dark">EDU-CONNECT</h2>
            <h2 className="fw-bold text-dark">EDU-CONNECT</h2>
            <p className="text-muted">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="form-floating mb-3">
              <input
                type="email"
                name="email"
                className="form-control"
                id="floatingEmail"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <label htmlFor="floatingEmail">Email address</label>
            </div>

            <div className="form-floating mb-3">
              <input
                type="password"
                name="password"
                className="form-control"
                id="floatingPassword"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <label htmlFor="floatingPassword">Password</label>
            </div>



            <button
              className="btn btn-primary w-100 py-3 fw-bold rounded-3 shadow-sm"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              ) : null}
              Login
            </button>
          </form>

          <div className="text-center mt-4">
            <p className="text-muted small">Please contact Admin for new registrations.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
