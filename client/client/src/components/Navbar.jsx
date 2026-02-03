import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

export default function Navbar({ toggleSidebar }) {
    const navigate = useNavigate();
    const location = useLocation();
    const userName = localStorage.getItem("userName") || "User Account";
    const role = localStorage.getItem("role") || "Staff";

    const handleLogout = () => {
        localStorage.clear();
        navigate("/auth");
    };

    // Get page title based on path
    const getPageTitle = (path) => {
        if (path.includes('admin')) return 'Administrator Panel';
        if (path.includes('teacher')) return 'Faculty Dashboard';
        if (path.includes('student')) return 'Student Portal';
        if (path.includes('parent')) return 'Parent Connect';
        if (path.includes('teachers')) return 'Faculty Directory';
        if (path.includes('students')) return 'Student Registry';
        if (path.includes('classes')) return 'Academic Units';
        if (path.includes('fees')) return 'Financial Records';
        if (path.includes('notices')) return 'Bulletin Board';
        if (path.includes('salaries')) return 'Payroll Management';
        return 'System Overview';
    };

    return (
        <nav className="navbar navbar-expand bg-white border-bottom shadow-sm px-3 px-md-4 py-2 sticky-top" style={{ height: '70px', zIndex: 1020 }}>
            <div className="container-fluid px-0 h-100">
                <div className="h-100 d-flex align-items-center gap-3">
                    {/* Mobile Toggle Button */}
                    <button className="btn btn-link d-md-none p-0 text-dark" onClick={toggleSidebar}>
                        <i className="bi bi-list fs-2"></i>
                    </button>

                    <div className="d-flex flex-column">
                        <h6 className="mb-0 fw-black text-dark">{getPageTitle(location.pathname)}</h6>
                        <small className="text-muted d-none d-sm-block" style={{ fontSize: '10px' }}>School Management Software v1.0</small>
                    </div>
                </div>

                <div className="dropdown ms-auto">
                    <button
                        className="btn border-0 d-flex align-items-center gap-2 gap-md-3 px-1 px-md-2 py-1 transform-hover"
                        type="button"
                        data-bs-toggle="dropdown"
                    >
                        <div className="text-end d-none d-md-block">
                            <div className="fw-black mb-0 lh-1 text-dark" style={{ fontSize: '13px' }}>{userName}</div>
                            <small className="badge bg-primary bg-opacity-10 text-primary border border-primary border-opacity-10 mt-1 uppercase" style={{ fontSize: '8px' }}>{role}</small>
                        </div>
                        <div className="position-relative">
                            <div className="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm" style={{ width: '38px', height: '38px', mdWidth: '42px', mdHeight: '42px', fontSize: '16px' }}>
                                {userName[0]}
                            </div>
                            <span className="position-absolute bottom-0 end-0 bg-success border border-white rounded-circle" style={{ width: '10px', height: '10px' }}></span>
                        </div>
                        <i className="bi bi-chevron-down small text-muted d-none d-sm-block"></i>
                    </button>
                    <ul className="dropdown-menu dropdown-menu-end shadow-lg border-0 rounded-4 mt-3 p-2" style={{ minWidth: '220px' }}>
                        <li className="px-3 py-2 mb-2 bg-light rounded-3 d-md-none">
                            <div className="fw-bold">{userName}</div>
                            <small className="text-muted uppercase" style={{ fontSize: '10px' }}>{role}</small>
                        </li>
                        <li><button className="dropdown-item py-2 px-3 rounded-3 d-flex align-items-center gap-2 mb-1" onClick={() => navigate('/profile')}><i className="bi bi-person-circle text-primary"></i> My Profile</button></li>
                        <li><button className="dropdown-item py-2 px-3 rounded-3 d-flex align-items-center gap-2 mb-1"><i className="bi bi-shield-lock text-info"></i> Account Security</button></li>
                        <li><hr className="dropdown-divider opacity-50 my-2" /></li>
                        <li>
                            <button onClick={handleLogout} className="dropdown-item py-2 px-3 rounded-3 d-flex align-items-center gap-2 text-danger fw-bold">
                                <i className="bi bi-box-arrow-right"></i> Log out
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}
