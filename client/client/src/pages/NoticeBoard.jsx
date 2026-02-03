import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

export default function NoticeBoard() {
    const navigate = useNavigate();
    const role = localStorage.getItem("role");
    const [notices, setNotices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("Latest");

    // Form state
    const [formOpen, setFormOpen] = useState(false);
    const [editId, setEditId] = useState(null);
    const [formData, setFormData] = useState({
        title: "",
        text: "",
        audience: "All",
        category: "Latest"
    });

    const fetchNotices = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/notices?category=${activeTab}`);
            setNotices(res.data);
        } catch (err) {
            console.error("Notice error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotices();
    }, [activeTab]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editId) {
                await api.put(`/notices/${editId}`, formData);
                alert("Notice updated successfully!");
            } else {
                await api.post("/notices", formData);
                alert("Notice posted successfully!");
            }
            setFormOpen(false);
            setEditId(null);
            setFormData({ title: "", text: "", audience: "All", category: activeTab });
            fetchNotices();
        } catch (err) {
            console.error("Save error:", err);
            const errorMsg = err.response?.data
                ? JSON.stringify(err.response.data)
                : err.message;
            alert("Error saving notice: " + errorMsg);
        }
    };

    const handleEdit = (notice) => {
        setEditId(notice._id);
        setFormData({
            title: notice.title || "",
            text: notice.text || "",
            audience: notice.audience || "All",
            category: notice.category || "Latest"
        });
        setFormOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Delete this notice?")) {
            try {
                await api.delete(`/notices/${id}`);
                fetchNotices();
            } catch (err) {
                alert("Error deleting notice");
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
                </div>
                {role === "Admin" && (
                    <div className="col-auto">
                        <button
                            className={`btn btn-sm ${formOpen ? 'btn-outline-secondary' : 'btn-primary'} fw-bold shadow-sm px-3`}
                            onClick={() => {
                                setFormOpen(!formOpen);
                                if (!formOpen) {
                                    setEditId(null);
                                    setFormData({ title: "", text: "", audience: "All", category: activeTab });
                                }
                            }}
                        >
                            <i className={`bi ${formOpen ? 'bi-x-lg' : 'bi-plus-lg'} me-1`}></i>
                            {formOpen ? "Cancel" : "Post New Notice"}
                        </button>
                    </div>
                )}
            </div>

            {formOpen && role === "Admin" && (
                <div className="row justify-content-center mb-5">
                    <div className="col-12 col-lg-8">
                        <div className="card border-0 shadow-sm rounded-4 bg-white p-4">
                            <h5 className="fw-black mb-4">
                                <i className="bi bi-pencil-square me-2 text-primary"></i>
                                {editId ? "Edit Notice" : "Compose New Bulletin"}
                            </h5>
                            <form onSubmit={handleSubmit}>
                                <div className="row g-3">
                                    <div className="col-12 col-md-8">
                                        <label className="form-label small fw-bold text-muted">Notice Title</label>
                                        <input
                                            type="text"
                                            className="form-control form-control-sm bg-light border-0"
                                            required
                                            placeholder="Important Announcement..."
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-12 col-md-4">
                                        <label className="form-label small fw-bold text-muted">Audience</label>
                                        <select
                                            className="form-select form-select-sm bg-light border-0"
                                            value={formData.audience}
                                            onChange={(e) => setFormData({ ...formData, audience: e.target.value })}
                                        >
                                            <option value="All">Everyone</option>
                                            <option value="Teacher">Faculty Only</option>
                                            <option value="Student">Students Only</option>
                                            <option value="Parent">Guardians Only</option>
                                        </select>
                                    </div>
                                    <div className="col-12 col-md-4">
                                        <label className="form-label small fw-bold text-muted">Category</label>
                                        <select
                                            className="form-select form-select-sm bg-light border-0"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        >
                                            <option value="Latest">Latest Event</option>
                                            <option value="Upcoming">Upcoming Activity</option>
                                        </select>
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label small fw-bold text-muted">Content</label>
                                        <textarea
                                            className="form-control bg-light border-0"
                                            rows="4"
                                            required
                                            placeholder="Write the full notice content here..."
                                            value={formData.text}
                                            onChange={(e) => setFormData({ ...formData, text: e.target.value })}
                                        ></textarea>
                                    </div>
                                    <div className="col-12 text-end">
                                        <button type="submit" className="btn btn-primary px-4 fw-bold shadow-sm">
                                            {editId ? "Update Notice" : "Publish Announcement"}
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            <div className="row mb-5 justify-content-center text-center">
                <div className="col-12 col-md-8 col-lg-6">
                    <h2 className="fw-black text-dark mb-1">Bulletin Board</h2>
                    <p className="text-muted small">Access all current and upcoming institutional notifications.</p>
                </div>
            </div>

            {/* Category Tabs */}
            <div className="row justify-content-center mb-4">
                <div className="col-auto">
                    <div className="bg-white p-1 rounded-pill d-flex shadow-sm border">
                        <button
                            className={`btn btn-sm px-4 rounded-pill fw-bold border-0 ${activeTab === 'Latest' ? 'btn-primary shadow-sm' : 'text-muted'}`}
                            onClick={() => setActiveTab('Latest')}
                        >
                            Latest Events
                        </button>
                        <button
                            className={`btn btn-sm px-4 rounded-pill fw-bold border-0 ${activeTab === 'Upcoming' ? 'btn-primary shadow-sm' : 'text-muted'}`}
                            onClick={() => setActiveTab('Upcoming')}
                        >
                            Upcoming
                        </button>
                    </div>
                </div>
            </div>

            {loading ? (
                <div className="text-center py-5">
                    <div className="spinner-border text-primary" role="status"></div>
                </div>
            ) : (
                <div className="row justify-content-center">
                    {notices.map((notice) => (
                        <div key={notice._id} className="col-12 col-lg-10 mb-4">
                            <div className="card border-0 shadow-sm rounded-4 overflow-hidden border-start border-4 border-primary bg-white">
                                <div className="card-body p-4 p-md-5">
                                    <div className="row align-items-center mb-4">
                                        <div className="col">
                                            <div className="d-flex align-items-center gap-2 mb-1">
                                                <h4 className="fw-bold mb-0 text-dark">{notice.title}</h4>
                                                <span className={`badge rounded-pill ${notice.audience === 'All' ? 'bg-primary' : notice.audience === 'Teacher' ? 'bg-warning text-dark' : 'bg-success'} px-3 py-1 fw-bold`} style={{ fontSize: '9px' }}>
                                                    {notice.audience.toUpperCase()}
                                                </span>
                                            </div>
                                            <div className="small text-muted fw-bold"><i className="bi bi-calendar3 me-2"></i>{new Date(notice.createdAt).toLocaleDateString()}</div>
                                        </div>
                                        {role === "Admin" && (
                                            <div className="col-auto">
                                                <div className="btn-group shadow-sm rounded-3">
                                                    <button onClick={() => handleEdit(notice)} className="btn btn-light btn-sm px-3 text-primary border"><i className="bi bi-pencil"></i></button>
                                                    <button onClick={() => handleDelete(notice._id)} className="btn btn-light btn-sm px-3 text-danger border"><i className="bi bi-trash"></i></button>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-4 bg-light bg-opacity-50 rounded-4 border">
                                        <p className="lead-sm text-secondary m-0" style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>{notice.text}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    {notices.length === 0 && (
                        <div className="col-12 text-center py-5">
                            <div className="p-5 bg-white rounded-5 shadow-sm border border-dashed mx-auto" style={{ maxWidth: '600px' }}>
                                <i className="bi bi-megaphone display-1 text-muted opacity-10"></i>
                                <h5 className="fw-bold mt-3">No {activeTab} Notices</h5>
                                <p className="text-muted mb-0">The bulletin board for this category is currently clear.</p>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
