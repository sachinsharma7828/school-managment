import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api, { BACKEND_URL } from "../api";

export default function Profile() {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const userId = queryParams.get("id");

    const [loading, setLoading] = useState(userId ? true : false);
    const [uploading, setUploading] = useState(false);
    const [userData, setUserData] = useState({
        name: localStorage.getItem("userName") || "User Account",
        email: localStorage.getItem("userEmail") || "user@example.com",
        role: localStorage.getItem("role") || "Staff",
        phone: "",
        education: "",
        experience: "",
        profilePicture: "",
        documents: [],
        profile: null,
        // Detailed fields
        age: "", subject: "", dob: "", gender: "",
        caste: "", branch: "", parentName: "", parentPhone: "", alternatePhone: "", studentClass: "",
    });

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const targetId = userId || localStorage.getItem("userId");
                const res = await api.get(`/auth/users/${targetId}`);

                // If it's a teacher/student, the profile data is nested
                const profile = res.data.profile || {};
                setUserData({
                    ...res.data,
                    ...profile, // Flatten teacher/student specific fields
                    name: res.data.name,
                    email: res.data.email,
                    role: res.data.role,
                    // Ensure all fields map correctly
                    age: profile.age,
                    subject: profile.subject,
                    caste: profile.caste,
                    branch: profile.branch,
                    parentName: profile.parentName,
                    parentPhone: profile.parentPhone,
                    alternatePhone: profile.alternatePhone,
                    studentClass: profile.className || profile.studentClass,
                    dob: profile.dob,
                });
            } catch (err) {
                console.error("Profile fetch error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchUser();
    }, [userId]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            const targetId = userId || localStorage.getItem("userId");
            const role = userData.role;

            if (role === "Teacher") {
                await api.put(`/teachers/${userData._id}`, {
                    education: userData.education,
                    experience: userData.experience,
                    phone: userData.phone,
                    age: userData.age,
                    subject: userData.subject
                });
            } else if (role === "Student") {
                await api.put(`/students/profile`, { // Using new secure endpoint
                    alternatePhone: userData.alternatePhone
                });
            }
            alert("Profile updated successfully!");
        } catch (err) {
            alert("Update failed!");
        }
    };

    const handleFileUpload = async (e, type) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploading(true);
        const formData = new FormData();
        formData.append("file", file);
        formData.append("type", type);
        if (type === "document") {
            const label = prompt("Enter document label (e.g. Master's Degree):");
            formData.append("label", label || file.name);
        }

        try {
            const res = await api.post(`/teachers/upload/${userData._id}`, formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            setUserData(prev => ({
                ...prev,
                profilePicture: res.data.profilePicture,
                documents: res.data.documents
            }));
            alert(`${type === 'picture' ? 'Profile picture' : 'Document'} uploaded!`);
        } catch (err) {
            alert("Upload failed!");
        } finally {
            setUploading(false);
        }
    };

    if (loading) return <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>;

    const isOwnProfile = !userId || userId === localStorage.getItem("userId");
    const viewerRole = localStorage.getItem("role");

    // Students cannot edit their own profile; Admin can edit anyone; Teachers can edit students (logic can be refined)
    // For now: Admin can edit; Teacher can edit; User can edit self UNLESS they are a Student
    const canEdit = (isOwnProfile && userData.role !== "Student") || viewerRole === "Admin" || (viewerRole === "Teacher" && userData.role === "Student");

    return (
        <div className="container-fluid px-0">
            <div className="row mb-4">
                <div className="col-12">
                    <button onClick={() => navigate(-1)} className="btn btn-sm btn-light mb-3">
                        <i className="bi bi-arrow-left me-1"></i> Back
                    </button>
                    <h2 className="fw-black text-dark mb-1">{!isOwnProfile ? `${userData.name}'s Profile` : "My Profile"}</h2>
                    <p className="text-muted small">Viewing account information and associated institutional records.</p>
                </div>
            </div>

            <div className="row g-4">
                {/* Profile Card */}
                <div className="col-12 col-lg-4">
                    <div className="card border-0 shadow-sm rounded-4 text-center p-4 h-100">
                        <div className="card-body">
                            <div className="position-relative d-inline-block mb-4">
                                <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-lg overflow-hidden" style={{ width: '120px', height: '120px', fontSize: '48px' }}>
                                    {userData.profilePicture ? (
                                        <img src={userData.profilePicture.startsWith("http") ? userData.profilePicture : `${BACKEND_URL}${userData.profilePicture}`} className="w-100 h-100 object-fit-cover" alt="Profile" />
                                    ) : (
                                        userData.name[0]
                                    )}
                                </div>
                                {isOwnProfile && (
                                    <label className="btn btn-primary btn-sm rounded-circle position-absolute bottom-0 end-0 border-4 border-white shadow-sm d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px', cursor: 'pointer' }}>
                                        <input type="file" className="d-none" onChange={(e) => handleFileUpload(e, "picture")} accept="image/*" disabled={uploading} />
                                        <i className={`bi ${uploading ? 'spinner-border spinner-border-sm' : 'bi-camera-fill'}`}></i>
                                    </label>
                                )}
                            </div>
                            <h4 className="fw-black text-dark mb-1">{userData.name}</h4>
                            <span className="badge bg-primary bg-opacity-10 text-primary px-3 py-2 rounded-pill fw-bold text-uppercase mb-4" style={{ fontSize: '11px' }}>{userData.role}</span>

                            <div className="vstack gap-2 text-start mt-4">
                                <div className="p-3 bg-light rounded-4 d-flex align-items-center gap-3">
                                    <i className="bi bi-envelope text-primary fs-5"></i>
                                    <div>
                                        <div className="small text-muted fw-bold text-uppercase" style={{ fontSize: '10px' }}>Email Address</div>
                                        <div className="fw-bold">{userData.email}</div>
                                    </div>
                                </div>
                                <div className="p-3 bg-light rounded-4 d-flex align-items-center gap-3">
                                    <i className="bi bi-telephone text-primary fs-5"></i>
                                    <div>
                                        <div className="small text-muted fw-bold text-uppercase" style={{ fontSize: '10px' }}>Contact Number</div>
                                        <div className="fw-bold">{userData.phone || "Not Provided"}</div>
                                    </div>
                                </div>
                                {userData.role === "Student" ? (
                                    <>
                                        <div className="p-3 bg-light rounded-4 d-flex align-items-center gap-3">
                                            <i className="bi bi-person-badge text-primary fs-5"></i>
                                            <div>
                                                <div className="small text-muted fw-bold text-uppercase" style={{ fontSize: '10px' }}>Class</div>
                                                <div className="fw-bold">{userData.className || userData.studentClass || "Not Assigned"}</div>
                                            </div>
                                        </div>
                                        <div className="p-3 bg-light rounded-4 d-flex align-items-center gap-3">
                                            <i className="bi bi-people text-primary fs-5"></i>
                                            <div>
                                                <div className="small text-muted fw-bold text-uppercase" style={{ fontSize: '10px' }}>Parent Details</div>
                                                <div className="fw-bold">{userData.parentName}</div>
                                                <div className="small text-muted">{userData.parentPhone}</div>
                                            </div>
                                        </div>
                                        {userData.caste && (
                                            <div className="p-3 bg-light rounded-4 d-flex align-items-center gap-3">
                                                <i className="bi bi-info-circle text-primary fs-5"></i>
                                                <div>
                                                    <div className="small text-muted fw-bold text-uppercase" style={{ fontSize: '10px' }}>Caste</div>
                                                    <div className="fw-bold">{userData.caste}</div>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <>
                                        {userData.subject && (
                                            <div className="p-3 bg-light rounded-4 d-flex align-items-center gap-3">
                                                <i className="bi bi-book text-primary fs-5"></i>
                                                <div>
                                                    <div className="small text-muted fw-bold text-uppercase" style={{ fontSize: '10px' }}>Subject</div>
                                                    <div className="fw-bold">{userData.subject}</div>
                                                </div>
                                            </div>
                                        )}
                                        {userData.age && (
                                            <div className="p-3 bg-light rounded-4 d-flex align-items-center gap-3">
                                                <i className="bi bi-calendar3 text-primary fs-5"></i>
                                                <div>
                                                    <div className="small text-muted fw-bold text-uppercase" style={{ fontSize: '10px' }}>Age</div>
                                                    <div className="fw-bold">{userData.age} Years</div>
                                                </div>
                                            </div>
                                        )}

                                        {userData.education && (
                                            <div className="p-3 bg-light rounded-4 d-flex align-items-center gap-3">
                                                <i className="bi bi-mortarboard text-primary fs-5"></i>
                                                <div>
                                                    <div className="small text-muted fw-bold text-uppercase" style={{ fontSize: '10px' }}>Education</div>
                                                    <div className="fw-bold">{userData.education}</div>
                                                </div>
                                            </div>
                                        )}
                                        {userData.experience && (
                                            <div className="p-3 bg-light rounded-4 d-flex align-items-center gap-3">
                                                <i className="bi bi-briefcase text-primary fs-5"></i>
                                                <div>
                                                    <div className="small text-muted fw-bold text-uppercase" style={{ fontSize: '10px' }}>Experience</div>
                                                    <div className="fw-bold">{userData.experience}</div>
                                                </div>
                                            </div>
                                        )}
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </div >

                {/* Edit Info Form (Only for self or admin/teacher combo, but Students cannot edit themselves) */}
                < div className="col-12 col-lg-8" >
                    <div className="vstack gap-4">
                        {isOwnProfile && (
                            <div className="card border-0 shadow-sm rounded-4">
                                <div className="card-header bg-white border-0 p-4 pb-0">
                                    <h5 className="fw-black text-dark mb-0">Update Details</h5>
                                </div>
                                <div className="card-body p-4 p-md-5 pt-4">
                                    <form onSubmit={handleUpdate}>
                                        <div className="row g-4 mb-4">
                                            {userData.role === "Student" ? (
                                                <div className="col-12">
                                                    <label className="form-label small fw-bold text-muted text-uppercase">Alternate Phone Number</label>
                                                    <input type="text" className="form-control py-2 rounded-3" value={userData.alternatePhone || ""} onChange={(e) => setUserData({ ...userData, alternatePhone: e.target.value })} />
                                                </div>
                                            ) : (
                                                <>
                                                    <div className="col-md-6">
                                                        <label className="form-label small fw-bold text-muted text-uppercase">Phone</label>
                                                        <input type="text" className="form-control py-2 rounded-3" value={userData.phone || ""} onChange={(e) => setUserData({ ...userData, phone: e.target.value })} />
                                                    </div>
                                                    <div className="col-md-6">
                                                        <label className="form-label small fw-bold text-muted text-uppercase">Age</label>
                                                        <input type="number" className="form-control py-2 rounded-3" value={userData.age || ""} onChange={(e) => setUserData({ ...userData, age: e.target.value })} />
                                                    </div>
                                                    <div className="col-12">
                                                        <label className="form-label small fw-bold text-muted text-uppercase">Education</label>
                                                        <input type="text" className="form-control py-2 rounded-3" value={userData.education || ""} onChange={(e) => setUserData({ ...userData, education: e.target.value })} />
                                                    </div>
                                                    <div className="col-12">
                                                        <label className="form-label small fw-bold text-muted text-uppercase">Experience</label>
                                                        <input type="text" className="form-control py-2 rounded-3" value={userData.experience || ""} onChange={(e) => setUserData({ ...userData, experience: e.target.value })} />
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                        <div className="text-end">
                                            <button type="submit" className="btn btn-primary px-5 py-2 fw-bold rounded-pill shadow-sm">Save Changes</button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        )}

                        {/* Documents Section */}
                        <div className="card border-0 shadow-sm rounded-4 p-4">
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h5 className="fw-black text-dark mb-0">Documents & Certifications</h5>
                                {isOwnProfile && (
                                    <label className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-bold">
                                        <input type="file" className="d-none" onChange={(e) => handleFileUpload(e, "document")} disabled={uploading} />
                                        <i className="bi bi-upload me-2"></i> {uploading ? "Uploading..." : "Add Document"}
                                    </label>
                                )}
                            </div>

                            <div className="row g-3">
                                {userData.documents && userData.documents.length > 0 ? (
                                    userData.documents.map((doc, idx) => (
                                        <div key={idx} className="col-md-6">
                                            <a href={doc.url.startsWith("http") ? doc.url : `${BACKEND_URL}${doc.url}`} target="_blank" rel="noreferrer" className="text-decoration-none">
                                                <div className="p-3 border rounded-4 d-flex align-items-center gap-3 bg-white shadow-xs transform-hover">
                                                    <div className="bg-danger bg-opacity-10 text-danger rounded-3 p-2">
                                                        <i className="bi bi-file-earmark-pdf fs-4"></i>
                                                    </div>
                                                    <div className="overflow-hidden">
                                                        <div className="fw-bold text-dark text-truncate small">{doc.label}</div>
                                                        <div className="text-muted" style={{ fontSize: '10px' }}>Attachment verified</div>
                                                    </div>
                                                </div>
                                            </a>
                                        </div>
                                    ))
                                ) : (
                                    <div className="col-12 text-center py-4 text-muted small italic">
                                        No documents uploaded yet.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div >
            </div >
        </div >
    );
}
