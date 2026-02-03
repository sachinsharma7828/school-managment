import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function Assignments() {
    const navigate = useNavigate();
    const role = localStorage.getItem("role");
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [classes, setClasses] = useState([]);

    // Form state
    const [formOpen, setFormOpen] = useState(false);
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        subject: "",
        dueDate: "",
        dueDate: "",
        className: "",
        assignedToStudentId: "", // ID
        studentName: "" // Name for UI
    });
    const [targetType, setTargetType] = useState("Class"); // "Class" or "Student"
    const [students, setStudents] = useState([]);

    const fetchData = async () => {
        setLoading(true);
        try {
            // First identify the user to filter assignments if necessary
            let querySymbol = "";
            if (role === "Student") {
                const userRes = await api.get("/auth/me");
                if (userRes.data?.profile?.className) {
                    querySymbol = `?className=${userRes.data.profile.className}`;
                }
            }

            const [assignRes, classRes] = await Promise.all([
                api.get(`/assignments${querySymbol}`),
                api.get("/classes")
            ]);
            setAssignments(assignRes.data);
            setClasses(classRes.data);
            if (classRes.data.length > 0) {
                setFormData(prev => ({ ...prev, className: classRes.data[0].name }));
                // Fetch students for first class initially if needed, or wait for user action
                fetchStudentsForClass(classRes.data[0].name);
            }
        } catch (err) {
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const fetchStudentsForClass = async (className) => {
        try {
            // We can reuse the GET /students route but maybe filter client side or server side
            // Ideally server side filtering but for now fetch all is okay or use /students?className=... if supported
            // The current /students returns all, so we filter here.

            const res = await api.get("/students");
            const filtered = res.data.filter(s => s.className === className);
            setStudents(filtered);
            if (filtered.length > 0) {
                // default to first
                // setFormData(prev => ({...prev, assignedToStudentId: filtered[0]._id, studentName: filtered[0].name})); 
            }
        } catch (err) {
            console.error("Error fetching students", err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // If targetType is Student, ensure we clear className if backend requires it exclusive, 
            // or keep both. My backend logic for GET checks OR.
            // But for Clarity, if assignedToStudentId is set, it's specific.
            const payload = { ...formData };
            if (targetType === "Class") {
                payload.assignedToStudentId = null;
                payload.studentName = null;
            } else {
                if (!payload.assignedToStudentId) {
                    alert("Please select a student");
                    return;
                }
                // Keep className for reference or clear it? 
                // Keeping it is good context (Student X from Class Y)
            }
            await api.post("/assignments", payload);
            setFormOpen(false);
            setFormData({
                title: "", description: "", subject: "", dueDate: "",
                className: classes[0]?.name || "",
                assignedToStudentId: "", studentName: ""
            });
            fetchData();
        } catch (err) {
            alert("Error creating assignment");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this assignment?")) {
            try {
                await api.delete(`/assignments/${id}`);
                fetchData();
            } catch (err) {
                alert("Error deleting assignment");
            }
        }
    };

    return (
        <div className="container-fluid px-0">
            <div className="row mb-4 align-items-center">
                <div className="col">
                    <button onClick={() => navigate(-1)} className="btn btn-sm btn-light mb-2">
                        <i className="bi bi-arrow-left me-1"></i> Back
                    </button>
                    <h2 className="fw-black text-dark mb-0">Task Assignment</h2>
                </div>
                {(role === "Admin" || role === "Teacher") && (
                    <div className="col-auto">
                        <button
                            className={`btn ${formOpen ? 'btn-outline-secondary' : 'btn-primary'} fw-bold shadow-sm px-4`}
                            onClick={() => setFormOpen(!formOpen)}
                        >
                            <i className={`bi ${formOpen ? 'bi-x-lg' : 'bi-plus-lg'} me-2`}></i>
                            {formOpen ? "Cancel" : "Assign New Task"}
                        </button>
                    </div>
                )}
            </div>

            {formOpen && (
                <div className="row justify-content-center mb-5">
                    <div className="col-12 col-lg-8">
                        <div className="card border-0 shadow-sm rounded-4 bg-white p-4">
                            <h5 className="fw-black mb-4">Create New Assignment</h5>
                            <form onSubmit={handleSubmit}>
                                <div className="row g-3">
                                    <div className="col-12 col-md-8">
                                        <label className="form-label small fw-bold text-muted">Title</label>
                                        <input
                                            type="text"
                                            className="form-control bg-light border-0"
                                            required
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-12 col-md-4">
                                        <label className="form-label small fw-bold text-muted">Subject</label>
                                        <input
                                            type="text"
                                            className="form-control bg-light border-0"
                                            placeholder="e.g. Math"
                                            required
                                            value={formData.subject}
                                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-12 col-md-6">
                                        <div className="mb-2">
                                            <label className="form-label small fw-bold text-muted d-block">Assign To</label>
                                            <div className="btn-group w-100" role="group">
                                                <input type="radio" className="btn-check" name="targetType" id="targetClass" autoComplete="off" checked={targetType === "Class"} onChange={() => setTargetType("Class")} />
                                                <label className="btn btn-outline-primary btn-sm fw-bold" htmlFor="targetClass">Entire Class</label>

                                                <input type="radio" className="btn-check" name="targetType" id="targetStudent" autoComplete="off" checked={targetType === "Student"} onChange={() => setTargetType("Student")} />
                                                <label className="btn btn-outline-primary btn-sm fw-bold" htmlFor="targetStudent">Specific Student</label>
                                            </div>
                                        </div>

                                        <label className="form-label small fw-bold text-muted">Select Class</label>
                                        <select
                                            className="form-select bg-light border-0 mb-2"
                                            value={formData.className}
                                            onChange={(e) => {
                                                setFormData({ ...formData, className: e.target.value });
                                                fetchStudentsForClass(e.target.value);
                                            }}
                                        >
                                            {classes.map(c => (
                                                <option key={c._id} value={c.name}>{c.name}</option>
                                            ))}
                                        </select>

                                        {targetType === "Student" && (
                                            <div className="animate-fade-in">
                                                <label className="form-label small fw-bold text-muted">Select Student</label>
                                                <select
                                                    className="form-select bg-light border-0"
                                                    value={formData.assignedToStudentId}
                                                    onChange={(e) => {
                                                        const selectedStudent = students.find(s => s._id === e.target.value);
                                                        setFormData({
                                                            ...formData,
                                                            assignedToStudentId: e.target.value,
                                                            studentName: selectedStudent ? selectedStudent.name : ""
                                                        });
                                                    }}
                                                >
                                                    <option value="">-- Choose Student --</option>
                                                    {students.map(s => (
                                                        <option key={s._id} value={s._id}>{s.name} ({s.rollNo})</option>
                                                    ))}
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                    <div className="col-12 col-md-6">
                                        <label className="form-label small fw-bold text-muted">Due Date</label>
                                        <input
                                            type="date"
                                            className="form-control bg-light border-0"
                                            required
                                            value={formData.dueDate}
                                            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label small fw-bold text-muted">Instructions</label>
                                        <textarea
                                            className="form-control bg-light border-0"
                                            rows="4"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        ></textarea>
                                    </div>
                                    <div className="col-12 text-end">
                                        <button type="submit" className="btn btn-primary px-5 fw-bold shadow-sm">Post Assignment</button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            <div className="row">
                {assignments.map(a => (
                    <div key={a._id} className="col-12 col-md-6 mb-4">
                        <div className="card border-0 shadow-sm rounded-4 h-100">
                            <div className="card-body p-4">
                                <div className="d-flex justify-content-between align-items-start mb-3">
                                    <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-bold" style={{ fontSize: '10px' }}>
                                        {a.assignedToStudentId ? (
                                            <>
                                                <i className="bi bi-person-fill me-1"></i> {a.studentName} ({a.className})
                                            </>
                                        ) : (
                                            <>
                                                <i className="bi bi-people-fill me-1"></i> {a.className}
                                            </>
                                        )}
                                        <span className="mx-2">•</span> {a.subject}
                                    </span>
                                    {(role === "Admin" || role === "Teacher") && (
                                        <button onClick={() => handleDelete(a._id)} className="btn btn-sm btn-light text-danger rounded-circle">
                                            <i className="bi bi-trash"></i>
                                        </button>
                                    )}
                                </div>
                                <h5 className="fw-black text-dark mb-2">{a.title}</h5>
                                <p className="small text-muted mb-4">{a.description}</p>
                                <div className="d-flex align-items-center justify-content-between pt-3 border-top mt-auto">
                                    <div className="small text-muted fw-bold">
                                        <i className="bi bi-calendar-event me-2"></i>
                                        DUE: {new Date(a.dueDate).toLocaleDateString()}
                                    </div>
                                    <div className="bg-success bg-opacity-10 text-success rounded-pill px-2 py-1 fw-bold" style={{ fontSize: '9px' }}>ACTIVE</div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                {assignments.length === 0 && !loading && (
                    <div className="col-12 text-center py-5">
                        <div className="p-5 bg-white rounded-5 shadow-sm border border-dashed mx-auto" style={{ maxWidth: '600px' }}>
                            <i className="bi bi-clipboard-x display-1 text-muted opacity-10"></i>
                            <h5 className="fw-bold mt-3">No Assignments Found</h5>
                            <p className="text-muted mb-0">Teachers haven't posted any tasks for these classes yet.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
