import React, { useEffect, useState } from "react";
import api from "../api";
import AddStudentForm from "../components/AddStudentForm";

export default function TeacherDashboard() {
    const [stats, setStats] = useState({
        totalStudents: 0,
        upcomingClasses: [],
        recentNotices: []
    });
    const [loading, setLoading] = useState(true);
    const [showStudentModal, setShowStudentModal] = useState(false);
    const userName = localStorage.getItem("userName") || "Professor";

    useEffect(() => {
        const fetchTeacherData = async () => {
            try {
                const res = await api.get("/teachers/me");
                setStats({
                    totalStudents: res.data.totalStudents,
                    upcomingClasses: res.data.classes.map(c => ({
                        id: c.id,
                        name: c.name,
                        time: "Scheduled", // Placeholder for actual time if added to Class model
                        subject: "Assigned"
                    })),
                    recentNotices: res.data.notices
                });
            } catch (err) {
                console.error("Teacher dashboard error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchTeacherData();
    }, []);

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container-fluid px-0">
            <div className="row mb-5">
                <div className="col-12">
                    <div className="card border-0 shadow-sm rounded-4 bg-white p-4 p-md-5 overflow-hidden position-relative">
                        <div className="position-absolute top-0 end-0 p-5 opacity-10">
                            <i className="bi bi-person-workspace display-1"></i>
                        </div>
                        <h1 className="fw-black text-dark mb-1">Welcome back, {userName}!</h1>
                        <p className="text-muted mb-0">You have <span className="fw-bold text-primary">4 classes</span> scheduled for today.</p>
                    </div>
                </div>
            </div>


            {/* Student Modal */}
            {
                showStudentModal && (
                    <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                        <div className="modal-dialog modal-lg modal-dialog-centered">
                            <div className="modal-content rounded-4 border-0 shadow-lg">
                                <div className="modal-header border-0 p-4">
                                    <h5 className="modal-title fw-black">Enroll New Student</h5>
                                    <button type="button" className="btn-close" onClick={() => setShowStudentModal(false)}></button>
                                </div>
                                <div className="modal-body p-4 pt-0">
                                    <AddStudentForm onSuccess={() => setShowStudentModal(false)} />
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }

            <div className="row g-4">
                <div className="col-12 col-md-4">
                    <div className="card border-0 shadow-sm rounded-4 bg-primary text-white p-4">
                        <h6 className="fw-bold opacity-75 text-uppercase" style={{ fontSize: '10px' }}>Assigned Students</h6>
                        <h2 className="fw-black mb-0">{stats.totalStudents}</h2>
                        <div className="mt-3 small opacity-75">Track performance & attendance</div>
                        <button onClick={() => setShowStudentModal(true)} className="btn btn-light text-primary btn-sm fw-bold rounded-pill mt-3 w-100">
                            <i className="bi bi-plus-lg me-1"></i> Enroll Student
                        </button>
                    </div>
                </div>
                <div className="col-12 col-md-8">
                    <div className="card border-0 shadow-sm rounded-4 h-100">
                        <div className="card-header bg-white border-0 p-4 pb-0"><h5 className="fw-black mb-0">Today's Schedule</h5></div>
                        <div className="card-body p-4">
                            <div className="vstack gap-3">
                                {stats.upcomingClasses.map(c => (
                                    <div key={c.id} className="d-flex align-items-center justify-content-between p-3 bg-light rounded-4 border">
                                        <div className="d-flex align-items-center gap-3">
                                            <div className="bg-white rounded-3 p-2 shadow-sm"><i className="bi bi-clock-fill text-primary"></i></div>
                                            <div><div className="fw-bold">{c.name}</div><small className="text-muted">{c.subject}</small></div>
                                        </div>
                                        <div className="fw-bold text-primary">{c.time}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
}
