import React from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

export default function Sidebar({ isOpen, toggleSidebar }) {
    const role = localStorage.getItem("role");
    const userEmail = localStorage.getItem("userEmail");
    const isTester = userEmail === "tester@gmail.com";
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        localStorage.clear();
        navigate("/auth");
    };

    const handleLinkClick = () => {
        if (window.innerWidth < 768 && toggleSidebar) {
            toggleSidebar();
        }
    };

    // Role-specific definitions
    const navLinks = [
        { name: "Overview", path: role === "Admin" ? "/admin" : role === "Student" ? "/student" : role === "Parent" ? "/parent" : "/teacher", icon: "bi-grid-1x2", roles: ["Admin", "Teacher", "Student", "Parent"] },

        // Admin Only
        { name: "Faculty Management", path: "/teachers", icon: "bi-person-badge", roles: ["Admin"] },
        { name: "Academic Units", path: "/classes", icon: "bi-building-gear", roles: ["Admin"] },

        // Admin & Teacher
        { name: "Student Registry", path: "/students", icon: "bi-people", roles: ["Admin", "Teacher"] },

        // Role Dynamic
        {
            name: role === "Admin" ? "Fee Management" : "Financial Records",
            path: "/fees",
            icon: "bi-cash-stack",
            roles: ["Admin", "Student", "Parent"]
        },
        {
            name: role === "Teacher" ? "Gradebook" : "Academic Results",
            path: "/results",
            icon: "bi-journal-check",
            roles: ["Admin", "Teacher", "Student", "Parent"]
        },
        { name: "Task Management", path: "/assignments", icon: "bi-clipboard-check", roles: ["Admin", "Teacher"] },

        // All roles
        { name: "Bulletin Board", path: "/notices", icon: "bi-megaphone", roles: ["Admin", "Teacher", "Student", "Parent"] },
        { name: "Payroll & Salaries", path: "/salaries", icon: "bi-bank", roles: ["Admin", "Teacher"] },
    ];

    return (
        <div className="d-flex flex-column text-white bg-dark shadow-lg sidebar-content" style={{ width: "280px", height: "100vh", position: "sticky", top: 0 }}>
            {/* 1. Fixed Header (Logo) */}
            <div className="p-4 pb-0">
                <div className="d-flex align-items-center justify-content-between mb-3 px-2">
                    <Link to={role === "Admin" ? "/admin" : role === "Student" ? "/student" : role === "Parent" ? "/parent" : "/teacher"} onClick={handleLinkClick} className="d-flex align-items-center text-white text-decoration-none">
                        <div className="bg-primary rounded-3 p-2 me-2 shadow-sm">
                            <i className="bi bi-mortarboard-fill fs-4 text-white"></i>
                        </div>
                        <div>
                            <div className="fs-5 fw-black tracking-tight lh-1 text-uppercase">Edu-Connect</div>
                            <small className="opacity-50 fw-bold uppercase" style={{ fontSize: '10px', letterSpacing: '1px' }}>Management Suite</small>
                        </div>
                    </Link>
                    {/* Mobile Close Button */}
                    <button className="btn btn-link text-white d-md-none p-0" onClick={toggleSidebar}>
                        <i className="bi bi-x-lg fs-4"></i>
                    </button>
                </div>
                <hr className="opacity-10 mb-4" />
            </div>

            {/* 2. Scrollable Section (Menu) */}
            <div className="flex-grow-1 overflow-y-auto px-4 py-0 custom-scrollbar">
                {isTester && (
                    <div className="mb-4 px-2">
                        <div className="small fw-bold text-warning mb-2 uppercase opacity-75">Systems Access</div>
                        <div className="vstack gap-2">
                            <Link to="/admin" onClick={handleLinkClick} className={`btn btn-sm text-start border-0 fw-bold ${location.pathname === '/admin' ? 'btn-warning text-dark' : 'text-warning opacity-75'}`}><i className="bi bi-shield-check me-2"></i>Admin</Link>
                            <Link to="/teacher" onClick={handleLinkClick} className={`btn btn-sm text-start border-0 fw-bold ${location.pathname === '/teacher' ? 'btn-warning text-dark' : 'text-warning opacity-75'}`}><i className="bi bi-person-workspace me-2"></i>Teacher</Link>
                            <Link to="/student" onClick={handleLinkClick} className={`btn btn-sm text-start border-0 fw-bold ${location.pathname === '/student' ? 'btn-warning text-dark' : 'text-warning opacity-75'}`}><i className="bi bi-person-fill me-2"></i>Student</Link>
                            <Link to="/parent" onClick={handleLinkClick} className={`btn btn-sm text-start border-0 fw-bold ${location.pathname === '/parent' ? 'btn-warning text-dark' : 'text-warning opacity-75'}`}><i className="bi bi-house-heart me-2"></i>Parent</Link>
                        </div>
                    </div>
                )}

                <div className="px-2 mb-2 small fw-bold text-muted uppercase opacity-50 tracking-widest">Main Menu</div>
                <ul className="nav nav-pills flex-column mb-auto">
                    {navLinks.map((link) => (
                        (isTester || link.roles.includes(role)) && (
                            <li className="nav-item mb-1" key={link.path}>
                                <Link
                                    to={link.path}
                                    onClick={handleLinkClick}
                                    className={`nav-link text-white d-flex align-items-center gap-3 py-2 px-3 rounded-3 transition-all ${location.pathname === link.path ? "active shadow-sm bg-primary" : "hover-bg-white-opacity opacity-75"
                                        }`}
                                >
                                    <i className={`bi ${link.icon} fs-5`}></i>
                                    <span className="fw-bold">{link.name}</span>
                                </Link>
                            </li>
                        )
                    ))}
                </ul>
                <div className="py-3"></div>
            </div>

            {/* 3. Fixed Footer (Sign Out) */}
            <div className="p-4 border-top border-secondary border-opacity-10 mt-auto">
                <button
                    onClick={handleLogout}
                    className="btn btn-outline-danger btn-sm w-100 d-flex align-items-center justify-content-center gap-2 py-2 rounded-3 fw-bold shadow-sm"
                >
                    <i className="bi bi-box-arrow-right"></i> Sign Out
                </button>
            </div>
        </div>
    );
}
