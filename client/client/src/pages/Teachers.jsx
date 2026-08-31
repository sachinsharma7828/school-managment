import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { BACKEND_URL } from "../api";

export default function Teachers() {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "teacher123",
    role: "Teacher",
    education: "",
    experience: ""
  });

  const role = localStorage.getItem("role");

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        const res = await api.get("/teachers");
        setTeachers(res.data);
      } catch (err) {
        console.error("Teacher error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchTeachers();
  }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/auth/signup", formData);
      const res = await api.get("/auth/users?role=Teacher");
      setTeachers(res.data);
      setFormOpen(false);
      setFormData({ name: "", email: "", phone: "", password: "teacher123", role: "Teacher" });
      alert("Faculty registered successfully!");
    } catch (err) {
      alert("Registration failed: " + (err.response?.data?.error || err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="d-flex justify-content-center py-5">
      <div className="spinner-border text-primary" role="status"><span className="visually-hidden">Loading...</span></div>
    </div>
  );

  return (
    <div className="container-fluid px-0">
      <div className="row mb-4 align-items-center">
        <div className="col-12">
          <button onClick={() => navigate(-1)} className="btn btn-sm btn-light mb-2">
            <i className="bi bi-arrow-left me-1"></i> Back to Dashboard
          </button>
        </div>
        <div className="col-12 col-md-6">
          <h2 className="fw-black text-dark mb-1">Faculty Directory</h2>
          <p className="text-muted small">Access and manage profile data for all institutional staff.</p>
        </div>
        {role === "Admin" && (
          <div className="col-12 col-md-6 text-md-end mt-3 mt-md-0">
            <button
              onClick={() => setFormOpen(!formOpen)}
              className={`btn ${formOpen ? 'btn-light-danger' : 'btn-primary'} px-4 py-2 rounded-pill shadow-sm fw-bold`}
            >
              <i className={`bi ${formOpen ? 'bi-x-lg' : 'bi-person-plus-fill'} me-2`}></i>
              {formOpen ? "Dismiss Form" : "Register Faculty"}
            </button>
          </div>
        )}
      </div>

      {formOpen && (
        <div className="row mb-5 animate-fade-in">
          <div className="col-12">
            <div className="card shadow-sm border-0 rounded-4 overflow-hidden">
              <div className="bg-primary p-3 text-white fw-bold">Add New Teacher Account</div>
              <div className="card-body p-4 p-md-5">
                <form onSubmit={handleSubmit}>
                  <div className="row g-4">
                    <div className="col-md-6">
                      <label className="form-label small fw-bold">Teacher Name</label>
                      <input type="text" name="name" className="form-control rounded-3" value={formData.name} onChange={handleChange} required placeholder="Full Name" />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label small fw-bold">Login Email</label>
                      <input type="email" name="email" className="form-control rounded-3" value={formData.email} onChange={handleChange} required placeholder="teacher@school.com" />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-bold">Contact Number</label>
                      <input type="text" name="phone" className="form-control rounded-3" value={formData.phone} onChange={handleChange} required />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-bold">Education/Degree</label>
                      <input type="text" name="education" className="form-control rounded-3" value={formData.education} onChange={handleChange} placeholder="e.g. M.Sc Mathematics" />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-bold">Experience</label>
                      <input type="text" name="experience" className="form-control rounded-3" value={formData.experience} onChange={handleChange} placeholder="e.g. 5 Years" />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small fw-bold">Initial Password</label>
                      <input type="password" name="password" className="form-control rounded-3" value={formData.password} onChange={handleChange} required />
                    </div>
                    <div className="col-md-4 d-flex align-items-end">
                      <button type="submit" disabled={submitting} className="btn btn-primary w-100 py-2 fw-bold rounded-pill shadow-sm">
                        {submitting ? "Processing..." : "Create Account"}
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="row g-4">
        {teachers.map((teacher) => (
          <div key={teacher._id} className="col-12 col-md-6 col-lg-4">
            <div className="card border-0 shadow-sm rounded-4 h-100 overflow-hidden transform-hover">
              <div className="card-body p-4">
                <div className="d-flex align-items-center mb-3">
                  <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold fs-4 overflow-hidden" style={{ width: '60px', height: '60px' }}>
                    {teacher.profilePicture ? (
                      <img src={teacher.profilePicture.startsWith("http") ? teacher.profilePicture : `${BACKEND_URL}${teacher.profilePicture}`} alt={teacher.name} className="w-100 h-100 object-fit-cover" />
                    ) : (
                      teacher.name[0]
                    )}
                  </div>
                  <div className="ms-3">
                  </div>
                </div>

                <div className="vstack gap-2 mb-3">
                  <div className="d-flex align-items-center text-muted small">
                    <i className="bi bi-mortarboard me-2 text-primary"></i>
                    {teacher.education || 'Qualification N/A'}
                  </div>
                  <div className="d-flex align-items-center text-muted small">
                    <i className="bi bi-briefcase me-2 text-primary"></i>
                    {teacher.experience || 'Experience N/A'}
                  </div>
                </div>

                <div className="vstack gap-2 mb-3">
                  <div className="d-flex align-items-center text-muted small"><i className="bi bi-envelope-at me-2 text-primary"></i>{teacher.email}</div>
                  <div className="d-flex align-items-center text-muted small"><i className="bi bi-telephone me-2 text-primary"></i>{teacher.phone || 'N/A'}</div>
                </div>

                <div className="d-flex gap-2">
                  <button
                    onClick={() => navigate(`/profile?id=${teacher._id}`)}
                    className="btn btn-outline-primary btn-sm flex-grow-1 rounded-3 fw-bold"
                  >
                    View Profile
                  </button>
                  <button className="btn btn-light btn-sm rounded-3 px-3"><i className="bi bi-three-dots"></i></button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {teachers.length === 0 && (
          <div className="col-12 text-center py-5">
            <h5 className="text-muted italic">No faculty records found.</h5>
          </div>
        )}
      </div>
    </div>
  );
}
