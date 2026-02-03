import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Results() {
    const navigate = useNavigate();
    const [results, setResults] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formOpen, setFormOpen] = useState(false);
    const [formData, setFormData] = useState({
        student: "", subject: "", marks: "", totalMarks: "100", grade: "A"
    });

    const role = localStorage.getItem("role");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [resRes, stuRes] = await Promise.all([api.get("/results"), api.get("/students")]);
                setResults(resRes.data);
                setStudents(stuRes.data);
            } catch (err) { console.error("Result error:", err); }
            finally { setLoading(false); }
        };
        fetchData();
    }, []);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post("/results", formData);
            const refresh = await api.get("/results");
            setResults(refresh.data);
            setFormOpen(false);
        } catch (err) { alert("Error saving results."); }
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container-fluid px-0">
            <div className="row mb-4 align-items-center">
                <div className="col-12"><button onClick={() => navigate(-1)} className="btn btn-sm btn-light mb-2"><i className="bi bi-arrow-left me-1"></i> Back</button></div>
                <div className="col">
                    <h2 className="fw-black text-dark mb-1">Academic Performance</h2>
                    <p className="text-muted small">Viewing institutional examination records and grade distribution.</p>
                </div>
                {(role === "Admin" || role === "Teacher") && (
                    <div className="col-auto">
                        <button onClick={() => setFormOpen(!formOpen)} className={`btn ${formOpen ? 'btn-light-danger' : 'btn-primary'} shadow-sm px-4 fw-bold rounded-pill`}>
                            {formOpen ? "Close Form" : "Publish Result"}
                        </button>
                    </div>
                )}
            </div>

            {formOpen && (
                <div className="card shadow-sm border-0 rounded-4 mb-5 p-4">
                    <form onSubmit={handleSubmit} className="row g-3">
                        <div className="col-md-4"><label className="small fw-bold">Student</label><select name="student" className="form-select py-2" value={formData.student} onChange={handleChange} required><option value="">Select Student...</option>{students.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}</select></div>
                        <div className="col-md-3"><label className="small fw-bold">Subject</label><input type="text" name="subject" className="form-control py-2" value={formData.subject} onChange={handleChange} required /></div>
                        <div className="col-md-2"><label className="small fw-bold">Marks</label><input type="number" name="marks" className="form-control py-2" value={formData.marks} onChange={handleChange} required /></div>
                        <div className="col-md-2"><label className="small fw-bold">Total</label><input type="number" name="totalMarks" className="form-control py-2" value={formData.totalMarks} onChange={handleChange} required /></div>
                        <div className="col-md-1"><label className="small fw-bold">Grade</label><input type="text" name="grade" className="form-control py-2" value={formData.grade} onChange={handleChange} /></div>
                        <div className="col-12 text-end mt-3"><button type="submit" className="btn btn-primary px-5 rounded-pill fw-bold border-0 shadow-sm">Save Grade</button></div>
                    </form>
                </div>
            )}

            <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
                <div className="table-responsive">
                    <table className="table table-hover align-middle mb-0">
                        <thead className="bg-light"><tr className="border-0"><th className="px-4 py-3 small uppercase">Student</th><th className="px-4 py-3 small uppercase">Subject</th><th className="px-4 py-3 small uppercase text-center">Score</th><th className="px-4 py-3 small uppercase text-center">Grade</th></tr></thead>
                        <tbody>
                            {results.map((r) => (
                                <tr key={r._id}>
                                    <td className="px-4 py-3 fw-bold text-dark">{r.student?.name || 'Unknown'}</td>
                                    <td className="px-4 py-3">{r.subject}</td>
                                    <td className="px-4 py-3 text-center fw-black text-primary">{r.marks}/{r.totalMarks}</td>
                                    <td className="px-4 py-3 text-center"><span className="badge bg-success bg-opacity-10 text-success rounded-pill px-3 py-2 fw-bold">{r.grade || 'N/A'}</span></td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
