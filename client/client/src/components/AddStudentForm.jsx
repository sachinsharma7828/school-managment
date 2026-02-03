import React, { useState } from "react";
import api from "../api";

export default function AddStudentForm({ onSuccess }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        parentName: "",
        parentPhone: "",
        alternatePhone: "",
        studentClass: "",
        dob: "",
        caste: "",
        branch: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);
    const userRole = localStorage.getItem("role");

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const endpoint = userRole === "Teacher" ? "/teachers/add-student" : "/admin/add-student";

            await api.post(endpoint, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Student added successfully!");
            setFormData({
                name: "", email: "", parentName: "", parentPhone: "", alternatePhone: "", studentClass: "", dob: "", caste: "", branch: "", password: ""
            });
            if (onSuccess) onSuccess();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.error || "Failed to add student");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Student Name</label>
                <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Email (Login ID)</label>
                <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} required />
            </div>

            <div className="col-12"><hr className="border-secondary opacity-10 my-2" /></div>
            <h6 className="fw-bold text-primary mb-0">Parent Details</h6>

            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Parent Name</label>
                <input type="text" name="parentName" className="form-control" value={formData.parentName} onChange={handleChange} />
            </div>
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Parent Phone (Link ID)</label>
                <input type="text" name="parentPhone" className="form-control" value={formData.parentPhone} onChange={handleChange} placeholder="Links Account" />
            </div>

            <div className="col-12"><hr className="border-secondary opacity-10 my-2" /></div>
            <h6 className="fw-bold text-primary mb-0">Academic & Personal</h6>

            <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase">Class</label>
                <input type="text" name="studentClass" className="form-control" value={formData.studentClass} onChange={handleChange} />
            </div>
            <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase">Date of Birth</label>
                <input type="date" name="dob" className="form-control" value={formData.dob} onChange={handleChange} />
            </div>
            <div className="col-md-4">
                <label className="form-label small fw-bold text-uppercase">Caste</label>
                <input type="text" name="caste" className="form-control" value={formData.caste} onChange={handleChange} />
            </div>

            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Branch (If applicable)</label>
                <input type="text" name="branch" className="form-control" value={formData.branch} onChange={handleChange} placeholder="For > 10th Grade" />
            </div>
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Alternate Phone</label>
                <input type="text" name="alternatePhone" className="form-control" value={formData.alternatePhone} onChange={handleChange} />
            </div>

            <div className="col-12">
                <label className="form-label small fw-bold text-uppercase">Initial Password</label>
                <input type="password" name="password" className="form-control" value={formData.password} onChange={handleChange} required />
            </div>

            <div className="col-12 text-end mt-4">
                <button type="submit" className="btn btn-primary px-4 fw-bold rounded-pill" disabled={loading}>
                    {loading ? "Adding..." : "Enroll Student"}
                </button>
            </div>
        </form>
    );
}
