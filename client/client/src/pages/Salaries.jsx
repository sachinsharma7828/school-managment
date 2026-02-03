import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Salaries() {
    const navigate = useNavigate();
    const [salaries, setSalaries] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formOpen, setFormOpen] = useState(false);
    const [formData, setFormData] = useState({
        teacher: "", amount: "", month: "January", year: "2024", status: "Pending"
    });

    const role = localStorage.getItem("role");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [salRes, teaRes] = await Promise.all([
                    api.get("/salaries"),
                    api.get("/auth/users?role=Teacher")
                ]);
                setSalaries(salRes.data);
                setTeachers(teaRes.data);
            } catch (err) {
                console.error("Salary fetch error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post("/salaries", formData);
            const res = await api.get("/salaries");
            setSalaries(res.data);
            setFormOpen(false);
        } catch (err) {
            alert("Error processing payroll.");
        }
    };

    const updateStatus = async (id, status) => {
        try {
            await api.put(`/salaries/${id}`, { status, paymentDate: status === "Paid" ? new Date() : null });
            const res = await api.get("/salaries");
            setSalaries(res.data);
        } catch (err) {
            alert("Update failed.");
        }
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container-fluid px-0">
            <div className="row mb-4 align-items-center">
                <div className="col-12"><button onClick={() => navigate(-1)} className="btn btn-sm btn-light mb-2"><i className="bi bi-arrow-left me-1"></i> Back</button></div>
                <div className="col">
                    <h2 className="fw-black text-dark mb-1">Payroll Management</h2>
                    <p className="text-muted small">Track faculty compensation and disbursement history.</p>
                </div>
                {role === "Admin" && (
                    <div className="col-auto">
                        <button onClick={() => setFormOpen(!formOpen)} className={`btn ${formOpen ? 'btn-light-danger' : 'btn-primary'} shadow-sm px-4 fw-bold rounded-pill`}>
                            {formOpen ? "Close Form" : "Disburse Salary"}
                        </button>
                    </div>
                )}
            </div>

            {formOpen && (
                <div className="card shadow-sm border-0 rounded-4 mb-5 p-4 animate-fade-in">
                    <form onSubmit={handleSubmit}>
                        <div className="row g-3">
                            <div className="col-md-4">
                                <label className="small fw-bold">Select Faculty</label>
                                <select name="teacher" className="form-select py-2" value={formData.teacher} onChange={handleChange} required>
                                    <option value="">Select Teacher...</option>
                                    {teachers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                                </select>
                            </div>
                            <div className="col-md-2">
                                <label className="small fw-bold">Amount (₹)</label>
                                <input type="number" name="amount" className="form-control py-2" value={formData.amount} onChange={handleChange} required />
                            </div>
                            <div className="col-md-2">
                                <label className="small fw-bold">Month</label>
                                <select name="month" className="form-select py-2" value={formData.month} onChange={handleChange}>
                                    {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map(m => <option key={m} value={m}>{m}</option>)}
                                </select>
                            </div>
                            <div className="col-md-2">
                                <label className="small fw-bold">Year</label>
                                <input type="text" name="year" className="form-control py-2" value={formData.year} onChange={handleChange} />
                            </div>
                            <div className="col-md-2 d-flex align-items-end">
                                <button type="submit" className="btn btn-primary w-100 py-2 fw-bold rounded-pill shadow-sm">Save Record</button>
                            </div>
                        </div>
                    </form>
                </div>
            )}

            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light">
                            <tr className="border-0">
                                <th className="px-4 py-3 small uppercase">Faculty Member</th>
                                <th className="px-4 py-3 small uppercase text-center">Month</th>
                                <th className="px-4 py-3 small uppercase text-center">Amount</th>
                                <th className="px-4 py-3 small uppercase text-center">Status</th>
                                {role === "Admin" && <th className="px-4 py-3 small uppercase text-end">Action</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {salaries.map((s) => (
                                <tr key={s._id}>
                                    <td className="px-4 py-3">
                                        <div className="fw-bold text-dark">{s.teacher?.name || 'Unknown'}</div>
                                        <small className="text-muted">{s.teacher?.email}</small>
                                    </td>
                                    <td className="px-4 py-3 text-center">{s.month}, {s.year}</td>
                                    <td className="px-4 py-3 text-center fw-black text-primary">₹{s.amount.toLocaleString()}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`badge ${s.status === 'Paid' ? 'bg-success' : 'bg-warning'} bg-opacity-10 ${s.status === 'Paid' ? 'text-success' : 'text-warning'} rounded-pill px-3 py-2 fw-bold`}>
                                            {s.status}
                                        </span>
                                    </td>
                                    {role === "Admin" && (
                                        <td className="px-4 py-3 text-end">
                                            {s.status === "Pending" ? (
                                                <button onClick={() => updateStatus(s._id, "Paid")} className="btn btn-sm btn-success rounded-pill px-3 fw-bold">Mark Paid</button>
                                            ) : (
                                                <button onClick={() => updateStatus(s._id, "Pending")} className="btn btn-sm btn-light rounded-pill px-3 fw-bold">Revert</button>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))}
                            {salaries.length === 0 && <tr><td colSpan="5" className="text-center py-5 text-muted small italic">No payroll records found.</td></tr>}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
