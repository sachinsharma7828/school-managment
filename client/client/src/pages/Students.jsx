import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";

export default function Students() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({
    name: "", email: "", password: "password123", rollNo: "", className: "", section: "A", dob: "",
    gender: "Male", bloodGroup: "", address: "", admissionDate: new Date().toISOString().split('T')[0],
    parent: {
      name: "", phone: "", email: "", occupation: ""
    },
    emergencyContact: ""
  });
  const role = localStorage.getItem("role");

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const res = await api.get("/students");
        setStudents(res.data);
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes("parent.")) {
      const field = name.split(".")[1];
      setFormData({ ...formData, parent: { ...formData.parent, [field]: value } });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/students/${editId}`, formData);
        setStudents(students.map(s => s._id === editId ? { ...s, ...formData } : s));
      } else {
        const res = await api.post("/students", formData);
        setStudents([res.data, ...students]);
      }
      setFormOpen(false);
      setEditId(null);
      resetForm();
    } catch (err) {
      alert("Error: " + (err.response?.data?.error || err.response?.data?.message || "Failed to save record"));
    }
  };

  const resetForm = () => setFormData({
    name: "", email: "", password: "password123", rollNo: "", className: "", section: "A", dob: "",
    gender: "Male", bloodGroup: "", address: "", admissionDate: new Date().toISOString().split('T')[0],
    parent: { name: "", phone: "", email: "", occupation: "" },
    emergencyContact: ""
  });

  const handleLinkParent = async (studentId) => {
    const email = prompt("Enter Parent's Registered Email ID:");
    if (!email) return;

    try {
      // Find user by email first (we might need a route for this or just rely on exact match if we had an endpoint)
      // Since we don't have a direct 'find by email' public API, we'll iterate or use the users endpoint if accessible.
      // Better approach: Update student and let backend handle the lookup if we pass email, OR just use the users endpoint to search.

      // Let's assume we can search users or just try to find them.
      // Actually, we can use the GET /auth/users route which returns all users, then filter? That's heavy.
      // Let's implement a quick lookup helper or just rely on the user ID if they know it.
      // User asked for "Link", usually implies selection. For now, prompt Email is best.

      // We will fetch all users for now (simple for this scale) or assume we can search.
      // Let's try to update the student directly with a special flag or just finding the user ID first.

      const res = await api.get(`/auth/users?role=Parent`);
      const parent = res.data.find(u => u.email === email);

      if (!parent) {
        alert("Parent account not found with this email!");
        return;
      }

      await api.put(`/students/${studentId}`, { parentId: parent._id });

      // Refresh list
      const refreshed = await api.get("/students");
      setStudents(refreshed.data);
      alert("Parent linked successfully!");
    } catch (err) {
      alert("Linking failed: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Delete record?")) {
      await api.delete(`/students/${id}`);
      setStudents(students.filter(s => s._id !== id));
    }
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center py-5">
      <div className="spinner-border text-primary" role="status"></div>
    </div>
  );

  return (
    <div className="container-fluid px-0">
      <div className="row mb-4 align-items-center">
        <div className="col">
          <button onClick={() => navigate(-1)} className="btn btn-sm btn-light mb-2">
            <i className="bi bi-arrow-left me-1"></i> Back to Dashboard
          </button>
          <h2 className="fw-black text-dark mb-1">Student Registry</h2>
          <p className="text-muted small">Manage enrollment and academic profiles.</p>
        </div>
        {(role === "Admin" || role === "Teacher") && (
          <div className="col-auto">
            <button
              onClick={() => { setFormOpen(!formOpen); if (!formOpen) resetForm(); setEditId(null); }}
              className={`btn ${formOpen ? 'btn-light-danger' : 'btn-primary'} shadow-sm px-4 fw-bold rounded-pill`}
            >
              <i className={`bi ${formOpen ? 'bi-x-lg' : 'bi-plus-lg'} me-2`}></i>
              {formOpen ? "Dismiss" : "Register Student"}
            </button>
          </div>
        )}
      </div>

      {formOpen && (
        <div className="row mb-5 animate-fade-in">
          <div className="col-12">
            <div className="card shadow border-0 rounded-4 p-0 overflow-hidden">
              <div className="bg-primary p-3 text-white fw-bold">
                {editId ? "Edit Student Profile" : "New Student Registration"}
              </div>
              <div className="card-body p-4 p-md-5">
                <form onSubmit={handleSubmit}>
                  <h6 className="text-primary fw-bold text-uppercase mb-4" style={{ fontSize: '12px' }}>0. Account Credentials</h6>
                  <div className="row g-3 mb-4">
                    <div className="col-md-6">
                      <label className="form-label small fw-bold">Login Email</label>
                      <input type="email" name="email" className="form-control rounded-3" value={formData.email} onChange={handleChange} required placeholder="student@example.com" />
                    </div>
                    {!editId && (
                      <div className="col-md-6">
                        <label className="form-label small fw-bold">Default Password</label>
                        <input type="text" name="password" className="form-control rounded-3" value={formData.password} onChange={handleChange} required />
                      </div>
                    )}
                  </div>

                  <h6 className="text-primary fw-bold text-uppercase mb-4" style={{ fontSize: '12px' }}>1. Personal Information</h6>
                  <div className="row g-3 mb-4">
                    <div className="col-md-4"><label className="form-label small fw-bold">Full Name</label><input type="text" name="name" className="form-control rounded-3" value={formData.name} onChange={handleChange} required /></div>
                    <div className="col-md-4"><label className="form-label small fw-bold">Date of Birth</label><input type="date" name="dob" className="form-control rounded-3" value={formData.dob} onChange={handleChange} /></div>
                    <div className="col-md-4"><label className="form-label small fw-bold">Gender</label><select name="gender" className="form-select rounded-3" value={formData.gender} onChange={handleChange}><option value="Male">Male</option><option value="Female">Female</option><option value="Other">Other</option></select></div>
                    <div className="col-md-4"><label className="form-label small fw-bold">Blood Group</label><input type="text" name="bloodGroup" className="form-control rounded-3" placeholder="e.g. O+" value={formData.bloodGroup} onChange={handleChange} /></div>
                    <div className="col-md-8"><label className="form-label small fw-bold">Home Address</label><input type="text" name="address" className="form-control rounded-3" value={formData.address} onChange={handleChange} /></div>
                  </div>

                  <h6 className="text-primary fw-bold text-uppercase mb-4" style={{ fontSize: '12px' }}>2. Academic Details</h6>
                  <div className="row g-3 mb-4">
                    <div className="col-md-3"><label className="form-label small fw-bold">Roll Number</label><input type="text" name="rollNo" className="form-control rounded-3" value={formData.rollNo} onChange={handleChange} /></div>
                    <div className="col-md-3"><label className="form-label small fw-bold">Class</label><input type="text" name="className" className="form-control rounded-3" value={formData.className} onChange={handleChange} /></div>
                    <div className="col-md-3"><label className="form-label small fw-bold">Section</label><input type="text" name="section" className="form-control rounded-3" value={formData.section} onChange={handleChange} /></div>
                    <div className="col-md-3"><label className="form-label small fw-bold">Admission Date</label><input type="date" name="admissionDate" className="form-control rounded-3" value={formData.admissionDate} onChange={handleChange} /></div>
                  </div>

                  <h6 className="text-primary fw-bold text-uppercase mb-4" style={{ fontSize: '12px' }}>3. Parent/Guardian & Contact</h6>
                  <div className="row g-3 mb-5">
                    <div className="col-md-4"><label className="form-label small fw-bold">Guardian Name</label><input type="text" name="parent.name" className="form-control rounded-3" value={formData.parent.name} onChange={handleChange} /></div>
                    <div className="col-md-4"><label className="form-label small fw-bold">Guardian Phone</label><input type="text" name="parent.phone" className="form-control rounded-3" value={formData.parent.phone} onChange={handleChange} /></div>
                    <div className="col-md-4"><label className="form-label small fw-bold">Emergency Contact</label><input type="text" name="emergencyContact" className="form-control rounded-3" value={formData.emergencyContact} onChange={handleChange} /></div>
                  </div>

                  <div className="text-end border-top pt-4">
                    <button type="button" className="btn btn-light me-2 rounded-pill px-4" onClick={() => setFormOpen(false)}>Cancel</button>
                    <button type="submit" className="btn btn-primary px-5 rounded-pill shadow-sm fw-bold">Save Student Profile</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="row">
        <div className="col-12">
          <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="bg-light text-muted uppercase small fw-bold">
                  <tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Academic</th><th className="px-4 py-3">Parent Account</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3 text-end">Action</th></tr>
                </thead>
                <tbody className="border-top-0">
                  {students.map(s => (
                    <tr key={s._id}>
                      <td className="px-4 py-3">
                        <div
                          className={`d-flex align-items-center gap-3 ${role === "Admin" || role === "Teacher" ? "cursor-pointer transform-hover-sm" : ""}`}
                          onClick={() => {
                            if (role === "Admin" || role === "Teacher") {
                              setEditId(s._id); setFormData(s); setFormOpen(true);
                            }
                          }}
                          title={role === "Admin" || role === "Teacher" ? "Click to Edit Student" : ""}
                        >
                          <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm" style={{ width: '45px', height: '45px' }}>{s.name[0]}</div>
                          <div>
                            <div className="fw-bold text-dark">{s.name}</div>
                            <small className="text-muted">{s.gender} | {s.bloodGroup || 'N/A'}</small>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="fw-bold">{s.className}</div>
                        <small className="text-primary fw-bold">Roll: {s.rollNo}</small>
                      </td>
                      <td className="px-4 py-3">
                        {s.parentId ? (
                          <Link to={`/profile?id=${s.parentId._id}`} className="btn btn-sm btn-light-primary text-primary fw-bold rounded-pill">
                            <i className="bi bi-person-fill me-1"></i> {s.parentId.name}
                          </Link>
                        ) : (
                          role === "Admin" ? (
                            <button className="btn btn-sm btn-outline-secondary rounded-pill" onClick={() => handleLinkParent(s._id)}>
                              <i className="bi bi-link-45deg me-1"></i> Link Parent
                            </button>
                          ) : <span className="text-muted small">Not Linked</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="small fw-bold">{s.parent?.name}</div>
                        <div className="small text-muted"><i className="bi bi-phone me-1"></i>{s.parent?.phone}</div>
                      </td>
                      <td className="px-4 py-3 text-end">
                        {(role === "Admin" || role === "Teacher") && (
                          <div className="dropdown">
                            <button className="btn btn-sm btn-light rounded-circle" data-bs-toggle="dropdown"><i className="bi bi-three-dots-vertical"></i></button>
                            <ul className="dropdown-menu dropdown-menu-end shadow-sm border-0">
                              <li><button onClick={() => { setEditId(s._id); setFormData(s); setFormOpen(true); }} className="dropdown-item py-2"><i className="bi bi-pencil me-2 text-primary"></i> Edit Profile</button></li>
                              <li><button onClick={() => handleDelete(s._id)} className="dropdown-item py-2 text-danger"><i className="bi bi-trash me-2"></i> Delete</button></li>
                            </ul>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
