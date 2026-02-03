import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Fees() {
    const navigate = useNavigate();
    const [fees, setFees] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formOpen, setFormOpen] = useState(false);
    const [formData, setFormData] = useState({
        student: "", amount: "", dueDate: new Date().toISOString().split('T')[0], status: "Pending"
    });

    const role = localStorage.getItem("role");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [feeRes, studentRes] = await Promise.all([api.get("/fees"), api.get("/students")]);
                setFees(feeRes.data);
                setStudents(studentRes.data);
            } catch (err) { console.error("Fee error:", err); }
            finally { setLoading(false); }
        };
        fetchData();
    }, []);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post("/fees", formData);
            const reRes = await api.get("/fees");
            setFees(reRes.data);
            setFormOpen(false);
            setFormData({ student: "", amount: "", dueDate: new Date().toISOString().split('T')[0], status: "Pending" });
        } catch (err) { alert("Failed to save record."); }
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-success"></div></div>;

    return (
        <div className="container-fluid px-0">
            <div className="row mb-4 align-items-center">
                <div className="col-12"><button onClick={() => navigate(-1)} className="btn btn-sm btn-light mb-2"><i className="bi bi-arrow-left me-1"></i> Back</button></div>
                <div className="col">
                    <h2 className="fw-black text-dark mb-1">Financial Statements</h2>
                    <p className="text-muted small">Tracking academic fee collections and outstanding dues.</p>
                </div>
                {role === "Admin" && (
                    <div className="col-auto">
                        <button onClick={() => setFormOpen(!formOpen)} className={`btn ${formOpen ? 'btn-light-danger' : 'btn-success'} shadow-sm px-4 fw-bold rounded-pill`}>
                            <i className={`bi ${formOpen ? 'bi-x-lg' : 'bi-plus-lg'} me-2`}></i>{formOpen ? "Cancel" : "Record Collection"}
                        </button>
                    </div>
                )}
            </div>

            {formOpen && (
                <div className="card shadow border-0 rounded-4 mb-5 p-4">
                    <form onSubmit={handleSubmit} className="row g-3 align-items-end">
                        <div className="col-md-4"><label className="form-label small fw-bold text-muted uppercase">Student</label><select name="student" className="form-select" value={formData.student} onChange={handleChange} required><option value="">Select...</option>{students.map(s => <option key={s._id} value={s._id}>{s.name} ({s.rollNo})</option>)}</select></div>
                        <div className="col-md-2"><label className="form-label small fw-bold text-muted uppercase">Amount</label><input type="number" name="amount" className="form-control" value={formData.amount} onChange={handleChange} required /></div>
                        <div className="col-md-3"><label className="form-label small fw-bold text-muted uppercase">Due Date</label><input type="date" name="dueDate" className="form-control" value={formData.dueDate} onChange={handleChange} required /></div>
                        <div className="col-md-3"><label className="form-label small fw-bold text-muted uppercase">Status</label><select name="status" className="form-select" value={formData.status} onChange={handleChange}><option value="Pending">Pending</option><option value="Paid">Paid</option></select></div>
                        <div className="col-12 text-end mt-3"><button type="submit" className="btn btn-primary px-4 rounded-pill">Save Transaction</button></div>
                    </form>
                </div>
            )}

            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0 text-nowrap">
                        <thead className="bg-light"><tr className="border-0"><th className="px-4 py-3 small uppercase">Member</th><th className="px-4 py-3 small uppercase">Transaction</th><th className="px-4 py-3 small uppercase">Timeline</th><th className="px-4 py-3 small uppercase text-center">Standing</th></tr></thead>
                        <tbody>
                            {fees.map((fee) => (
                                <tr key={fee._id}>
                                    <td className="px-4 py-3 fw-bold">{fee.student?.name || 'N/A'}</td>
                                    <td className="px-4 py-3 fw-black text-dark fs-5">${fee.amount}</td>
                                    <td className="px-4 py-3 small text-muted">{new Date(fee.dueDate).toLocaleDateString()}</td>
                                    <td className="px-4 py-3 text-center">
                                        <span className={`badge rounded-pill px-3 py-2 ${fee.status === 'Paid' ? 'bg-success bg-opacity-10 text-success' : 'bg-danger bg-opacity-10 text-danger'}`}>{fee.status.toUpperCase()}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {fees.length === 0 && <div className="text-center py-5 text-muted">No records found.</div>}
                </div>
            </div>
        </div>
    );
}
