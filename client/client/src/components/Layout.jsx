import React, { useState } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

export default function Layout({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

    return (
        <div className="container-fluid p-0 overflow-hidden" style={{ maxWidth: '100vw', height: '100vh' }}>
            <div className="d-flex" style={{ width: '100%', height: '100%' }}>
                {/* Sidebar - Mobile Responsive Wrapper */}
                <div
                    className={`sidebar-wrapper ${sidebarOpen ? 'show' : ''}`}
                    style={{ zIndex: 1050 }}
                >
                    <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
                </div>

                {/* Mobile Overlay */}
                {sidebarOpen && (
                    <div
                        className="sidebar-overlay d-md-none"
                        onClick={toggleSidebar}
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: 'rgba(0,0,0,0.5)',
                            zIndex: 1040
                        }}
                    ></div>
                )}

                {/* Main Content Area Column */}
                <div className="flex-grow-1 d-flex flex-column bg-light overflow-hidden">
                    <Navbar toggleSidebar={toggleSidebar} />

                    {/* Scrollable part: Main + Footer */}
                    <div className="flex-grow-1 overflow-y-auto custom-scrollbar">
                        <main className="p-3 p-md-4">
                            <div className="animate-fade-in px-2">
                                {children}
                            </div>
                        </main>

                        <footer className="mt-auto py-3 px-4 text-center text-muted border-top bg-white">
                            <small>&copy; {new Date().getFullYear()} EDU-CONNECT SMS. All rights reserved.</small>
                        </footer>
                    </div>
                </div>
            </div>
        </div>
    );
}
