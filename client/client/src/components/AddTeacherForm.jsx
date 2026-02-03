import React, { useState } from "react";
import api from "../api";

export default function AddTeacherForm({ onSuccess }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        age: "",
        subject: "",
        education: "",
        experience: "",
        password: "",
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem("token"); // Assuming headers are handled by axios interceptor or passed manually
            // If api instance handles auth, good. Otherwise need headers.
            // Based on AddUser.jsx, we might need headers manually or api instance is already configured. 
            // I'll use api.post with headers just in case or rely on interceptor if centralized.
            // AddUser used explicit headers. I'll do the same to be safe.

            await api.post("/admin/add-teacher", formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Teacher added successfully!");
            setFormData({
                name: "", email: "", phone: "", age: "", subject: "", education: "", experience: "", password: ""
            });
            if (onSuccess) onSuccess();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.error || "Failed to add teacher");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Full Name</label>
                <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Email</label>
                <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Phone</label>
                <input type="text" name="phone" className="form-control" value={formData.phone} onChange={handleChange} />
            </div>
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Age</label>
                <input type="number" name="age" className="form-control" value={formData.age} onChange={handleChange} />
            </div>
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Subject Speciality</label>
                <input type="text" name="subject" className="form-control" value={formData.subject} onChange={handleChange} />
            </div>
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Education</label>
                <input type="text" name="education" className="form-control" value={formData.education} onChange={handleChange} />
            </div>
            <div className="col-12">
                <label className="form-label small fw-bold text-uppercase">Experience</label>
                <input type="text" name="experience" className="form-control" value={formData.experience} onChange={handleChange} />
            </div>
            <div className="col-12">
                <label className="form-label small fw-bold text-uppercase">Initial Password</label>
                <input type="password" name="password" className="form-control" value={formData.password} onChange={handleChange} required placeholder="Set a temporary password" />
            </div>
            <div className="col-12 text-end mt-4">
                <button type="submit" className="btn btn-primary px-4 fw-bold rounded-pill" disabled={loading}>
                    {loading ? "Adding..." : "Create Faculty Account"}
                </button>
            </div>
        </form>
    );
}
