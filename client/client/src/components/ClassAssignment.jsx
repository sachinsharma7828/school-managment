import React, { useState, useEffect } from "react";
import api from "../api";

export default function ClassAssignment({ onSuccess }) {
    const [activeTab, setActiveTab] = useState("classTeacher"); // classTeacher or timetable
    const [classes, setClasses] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);

    // Class Teacher Form
    const [teacherAssign, setTeacherAssign] = useState({ classId: "", teacherId: "" });

    // Timetable Form
    const [periodAssign, setPeriodAssign] = useState({
        className: "", day: "Monday", period: "1", subject: "", teacherName: "", startTime: "09:00", endTime: "10:00"
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const token = localStorage.getItem("token");
            const headers = { Authorization: `Bearer ${token}` };
            const [clsRes, tchRes] = await Promise.all([
                api.get("/admin/classes-list", { headers }),
                api.get("/admin/teachers-list", { headers })
            ]);
            setClasses(clsRes.data);
            setTeachers(tchRes.data);
            setLoading(false);
        } catch (err) {
            console.error(err);
            setLoading(false);
        }
    };

    const handleClassTeacherSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            await api.post("/admin/assign-class-teacher", teacherAssign, { headers: { Authorization: `Bearer ${token}` } });
            alert("Class assigned successfully!");
            fetchData(); // Refresh to show updated assignments if needed
        } catch (err) {
            alert(err.response?.data?.error || "Failed");
        }
    };

    const handlePeriodSubmit = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem("token");
            await api.post("/admin/assign-period", periodAssign, { headers: { Authorization: `Bearer ${token}` } });
            alert("Timetable updated successfully!");
        } catch (err) {
            alert(err.response?.data?.error || "Failed");
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <ul className="nav nav-tabs mb-4">
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'classTeacher' ? 'active fw-bold' : ''}`} onClick={() => setActiveTab('classTeacher')}>
                        Assign Class Teacher
                    </button>
                </li>
                <li className="nav-item">
                    <button className={`nav-link ${activeTab === 'timetable' ? 'active fw-bold' : ''}`} onClick={() => setActiveTab('timetable')}>
                        Manage Timetable
                    </button>
                </li>
            </ul>

            {activeTab === 'classTeacher' && (
                <form onSubmit={handleClassTeacherSubmit}>
                    <div className="mb-3">
                        <label className="form-label small fw-bold text-uppercase">Select Class</label>
                        <select className="form-select" value={teacherAssign.classId} onChange={(e) => setTeacherAssign({ ...teacherAssign, classId: e.target.value })} required>
                            <option value="">Choose Class...</option>
                            {classes.map(c => (
                                <option key={c._id} value={c._id}>
                                    {c.name} {c.teacher ? `(Curr: ${c.teacher.name})` : '(No Teacher)'}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="mb-3">
                        <label className="form-label small fw-bold text-uppercase">Select Faculty</label>
                        <select className="form-select" value={teacherAssign.teacherId} onChange={(e) => setTeacherAssign({ ...teacherAssign, teacherId: e.target.value })} required>
                            <option value="">Choose Teacher...</option>
                            {teachers.map(t => (
                                <option key={t._id} value={t._id}>{t.name} ({t.subject || 'Gen'})</option>
                            ))}
                        </select>
                    </div>
                    <button type="submit" className="btn btn-success w-100 fw-bold">Assign Class Teacher</button>
                </form>
            )}

            {activeTab === 'timetable' && (
                <form onSubmit={handlePeriodSubmit} className="row g-3">
                    <div className="col-md-6">
                        <label className="form-label small fw-bold text-uppercase">Class</label>
                        <select className="form-select" value={periodAssign.className} onChange={(e) => setPeriodAssign({ ...periodAssign, className: e.target.value })} required>
                            <option value="">Choose Class...</option>
                            {classes.map(c => <option key={c._id} value={c.name}>{c.name}</option>)}
                        </select>
                    </div>
                    <div className="col-md-6">
                        <label className="form-label small fw-bold text-uppercase">Day</label>
                        <select className="form-select" value={periodAssign.day} onChange={(e) => setPeriodAssign({ ...periodAssign, day: e.target.value })}>
                            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small fw-bold text-uppercase">Period Index</label>
                        <select className="form-select" value={periodAssign.period} onChange={(e) => setPeriodAssign({ ...periodAssign, period: e.target.value })}>
                            {[1, 2, 3, 4, 5, 6, 7, 8].map(p => <option key={p} value={p}>{p}</option>)}
                        </select>
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small fw-bold text-uppercase">Start Time</label>
                        <input type="time" className="form-control" value={periodAssign.startTime} onChange={(e) => setPeriodAssign({ ...periodAssign, startTime: e.target.value })} />
                    </div>
                    <div className="col-md-4">
                        <label className="form-label small fw-bold text-uppercase">End Time</label>
                        <input type="time" className="form-control" value={periodAssign.endTime} onChange={(e) => setPeriodAssign({ ...periodAssign, endTime: e.target.value })} />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label small fw-bold text-uppercase">Subject</label>
                        <input type="text" className="form-control" value={periodAssign.subject} onChange={(e) => setPeriodAssign({ ...periodAssign, subject: e.target.value })} />
                    </div>
                    <div className="col-md-6">
                        <label className="form-label small fw-bold text-uppercase">Teacher Name</label>
                        <input type="text" className="form-control" value={periodAssign.teacherName} onChange={(e) => setPeriodAssign({ ...periodAssign, teacherName: e.target.value })} placeholder="e.g. John Doe" />
                    </div>

                    <div className="col-12 mt-4">
                        <button type="submit" className="btn btn-primary w-100 fw-bold">Update Timetable</button>
                    </div>
                </form>
            )}
        </div>
    );
}
