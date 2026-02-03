import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Classes() {
    const navigate = useNavigate();
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchClasses = async () => {
            try {
                const res = await api.get("/classes");
                setClasses(res.data);
            } catch (err) {
                console.error("Class error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchClasses();
    }, []);

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

    return (
        <div className="container-fluid px-0">
            <div className="row mb-4 align-items-center">
                <div className="col-12">
                    <button onClick={() => navigate(-1)} className="btn btn-sm btn-light mb-2">
                        <i className="bi bi-arrow-left me-1"></i> Back to Dashboard
                    </button>
                </div>
                <div className="col">
                    <h2 className="fw-black text-dark mb-1">Academic Units</h2>
                    <p className="text-muted small">Managing class structure and student distribution.</p>
                </div>
            </div>

            <div className="row g-4">
                {classes.map((cls) => (
                    <div key={cls._id} className="col-12 col-md-6 col-lg-4">
                        <div className="card h-100 border-0 shadow-sm rounded-4 overflow-hidden transform-hover cursor-default">
                            <div className="card-body p-4">
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <div className="bg-indigo bg-opacity-10 text-indigo rounded-4 d-flex align-items-center justify-content-center fw-black fs-3 border" style={{ width: '56px', height: '56px', color: '#4f46e5' }}>
                                        {cls.name.match(/\d+/)?.[0] || '?'}
                                    </div>
                                    <div className="badge bg-light text-muted border px-2 py-1 small">ACTIVE</div>
                                </div>
                                <h5 className="fw-black text-dark mb-1">{cls.name}</h5>
                                <p className="text-muted small mb-4"><i className="bi bi-person-badge me-2"></i>Faculty: <span className="fw-bold text-dark">{cls.teacher?.name || 'Assigned Pending'}</span></p>

                                <div className="pt-3 border-top d-flex align-items-center justify-content-between">
                                    <div className="small fw-bold text-secondary uppercase tracking-tight">{cls.students?.length || 0} ENROLLED</div>
                                    <div className="d-flex -space-x-2">
                                        {[1, 2, 3].map(i => <div key={i} className="rounded-circle bg-light border border-white shadow-sm" style={{ width: '28px', height: '28px' }}></div>)}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
                {classes.length === 0 && <div className="col-12 text-center py-5 text-muted italic">No classes configured.</div>}
            </div>
        </div>
    );
}
