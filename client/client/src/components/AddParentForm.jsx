import React, { useState } from "react";
import api from "../api";

export default function AddParentForm({ onSuccess }) {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        occupation: "",
        address: "",
        password: "",
        childIdentifier: "", // Optional: Link to student
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const userRole = localStorage.getItem("role");
            const endpoint = userRole === "Teacher" ? "/teachers/add-parent" : "/admin/add-parent";

            await api.post(endpoint, formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Parent added successfully!");
            setFormData({
                name: "", email: "", phone: "", occupation: "", address: "", password: "", childIdentifier: ""
            });
            if (onSuccess) onSuccess();
        } catch (err) {
            console.error(err);
            alert(err.response?.data?.error || "Failed to add parent");
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Parent Name</label>
                <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Email (Login ID)</label>
                <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Phone</label>
                <input type="text" name="phone" className="form-control" value={formData.phone} onChange={handleChange} />
            </div>
            <div className="col-md-6">
                <label className="form-label small fw-bold text-uppercase">Occupation</label>
                <input type="text" name="occupation" className="form-control" value={formData.occupation} onChange={handleChange} />
            </div>
            <div className="col-12">
                <label className="form-label small fw-bold text-uppercase">Address</label>
                <input type="text" name="address" className="form-control" value={formData.address} onChange={handleChange} />
            </div>

            <div className="col-12"><hr className="border-secondary opacity-10 my-2" /></div>
            <h6 className="fw-bold text-primary mb-0">Link Student (Optional)</h6>
            <div className="col-12">
                <label className="form-label small fw-bold text-uppercase">Student Email OR ID (e.g. STU-2024-0005)</label>
                <input type="text" name="childIdentifier" className="form-control" value={formData.childIdentifier} onChange={handleChange} placeholder="Enter student's email or system ID to link immediately" />
            </div>

            <div className="col-12"><hr className="border-secondary opacity-10 my-2" /></div>

            <div className="col-12">
                <label className="form-label small fw-bold text-uppercase">Initial Password</label>
                <input type="password" name="password" className="form-control" value={formData.password} onChange={handleChange} required />
            </div>

            <div className="col-12 text-end mt-4">
                <button type="submit" className="btn btn-primary px-4 fw-bold rounded-pill" disabled={loading}>
                    {loading ? "Adding..." : "Create Parent Account"}
                </button>
            </div>
        </form>
    );
}
