import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import AddTeacherForm from "../components/AddTeacherForm";
import AddStudentForm from "../components/AddStudentForm";
import AddParentForm from "../components/AddParentForm";
import ClassAssignment from "../components/ClassAssignment";

const StatCard = ({ title, value, icon, color }) => (
  <div className="col-12 col-sm-6 col-xl-3 mb-4">
    <div className="card border-0 shadow-sm rounded-4 h-100 transform-hover transition-all">
      <div className="card-body p-4">
        <div className="d-flex align-items-center mb-3">
          <div className={`rounded-circle bg-${color} bg-opacity-10 p-3 me-3`}>
            <i className={`bi ${icon} text-${color} fs-4`}></i>
          </div>
          <div>
            <h6 className="text-muted fw-bold mb-0" style={{ fontSize: '11px', letterSpacing: '0.5px' }}>{title}</h6>
            <h3 className="fw-black mb-0 mt-1">{value}</h3>
          </div>
        </div>
        <div className="progress" style={{ height: '5px' }}>
          <div className={`progress-bar bg-${color}`} role="progressbar" style={{ width: '65%', borderRadius: '10px' }}></div>
        </div>
      </div>
    </div>
  </div>
);

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalClasses: 0,
    feePending: 0,
    notices: [],
  });
  const [loading, setLoading] = useState(true);
  const [showTeacherModal, setShowTeacherModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showParentModal, setShowParentModal] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get("/admin/stats");
        setStats(res.data);
      } catch (err) {
        console.error("Stats error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center py-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );

  return (
    <div className="container-fluid px-0">

      {/* Teacher Modal */}
      {showTeacherModal && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-0 p-4">
                <h5 className="modal-title fw-black">Add New Faculty Member</h5>
                <button type="button" className="btn-close" onClick={() => setShowTeacherModal(false)}></button>
              </div>
              <div className="modal-body p-4 pt-0">
                <AddTeacherForm onSuccess={() => setShowTeacherModal(false)} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student Modal */}
      {showStudentModal && (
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
      )}

      {/* Parent Modal */}
      {showParentModal && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-0 p-4">
                <h5 className="modal-title fw-black">Create Parent Account</h5>
                <button type="button" className="btn-close" onClick={() => setShowParentModal(false)}></button>
              </div>
              <div className="modal-body p-4 pt-0">
                <AddParentForm onSuccess={() => setShowParentModal(false)} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Class Assignment Modal */}
      {showClassModal && (
        <div className="modal d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content rounded-4 border-0 shadow-lg">
              <div className="modal-header border-0 p-4">
                <h5 className="modal-title fw-black">Class & Timetable Management</h5>
                <button type="button" className="btn-close" onClick={() => setShowClassModal(false)}></button>
              </div>
              <div className="modal-body p-4 pt-0">
                <ClassAssignment onSuccess={() => setShowClassModal(false)} />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="row mb-4 align-items-center">
        <div className="col-12 col-md-8">
          <h2 className="fw-black text-dark mb-1">Academy Overview</h2>
          <p className="text-muted small">Systems are nominal. Here's your school's current standing.</p>
        </div>
        <div className="col-12 col-md-4 text-md-end mt-2 mt-md-0">
          <button className="btn btn-primary shadow-sm rounded-pill px-4 fw-bold">
            <i className="bi bi-download me-2"></i> Export Report
          </button>
        </div>
      </div>

      <div className="row">
        <StatCard title="STUDENTS ENROLLED" value={stats.totalStudents} color="primary" icon="bi-people-fill" />
        <StatCard title="ACTIVE FACULTY" value={stats.totalTeachers} color="success" icon="bi-person-badge-fill" />
        <StatCard title="TOTAL CLASSES" value={stats.totalClasses} color="info" icon="bi-door-open-fill" />
        <StatCard title="PENDING DUES" value={`$${stats.feePending}`} color="warning" icon="bi-wallet2" />
      </div>

      <div className="row mt-2">
        <div className="col-12 col-lg-8 mb-4">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-header bg-white border-0 p-4 d-flex justify-content-between align-items-center">
              <h5 className="fw-black mb-0">Bulletin Board</h5>
              <Link to="/notices" className="btn btn-sm btn-light-primary text-primary fw-bold rounded-pill px-3">See All</Link>
            </div>
            <div className="card-body p-4 pt-0">
              <div className="list-group list-group-flush">
                {stats.notices.length === 0 ? (
                  <div className="text-center py-5">
                    <p className="text-muted m-0">No active announcements.</p>
                  </div>
                ) : (
                  stats.notices.map((n) => (
                    <div key={n._id} className="list-group-item px-0 py-3 border-0 border-bottom d-flex align-items-center justify-content-between">
                      <div className="d-flex align-items-center gap-3">
                        <div className="bg-light rounded-3 p-2 border"><i className="bi bi-info-circle text-primary"></i></div>
                        <div>
                          <div className="fw-bold text-dark">{n.title}</div>
                          <small className="text-muted">Target: {n.audience}</small>
                        </div>
                      </div>
                      <span className="small text-muted fw-semibold">{new Date(n.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4 mb-4">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-header bg-white border-0 p-4 pb-0">
              <h5 className="fw-black mb-0 text-dark">Quick Operations</h5>
              <p className="text-muted small mt-1">Direct access to frequent management tasks.</p>
            </div>
            <div className="card-body p-4">
              <div className="vstack gap-3">
                <button onClick={() => setShowStudentModal(true)} className="btn btn-light text-start fw-bold p-3 border rounded-3 d-flex align-items-center justify-content-between transform-hover w-100 mb-3">
                  <span><i className="bi bi-person-plus-fill me-3 text-primary"></i> Enroll Student</span>
                  <i className="bi bi-chevron-right opacity-50"></i>
                </button>
                <button onClick={() => setShowTeacherModal(true)} className="btn btn-light text-start fw-bold p-3 border rounded-3 d-flex align-items-center justify-content-between transform-hover w-100 mb-3">
                  <span><i className="bi bi-person-badge me-3 text-success"></i> Add Faculty</span>
                  <i className="bi bi-chevron-right opacity-50"></i>
                </button>
                <button onClick={() => setShowParentModal(true)} className="btn btn-light text-start fw-bold p-3 border rounded-3 d-flex align-items-center justify-content-between transform-hover w-100 mb-3">
                  <span><i className="bi bi-people me-3 text-warning"></i> Add Parent</span>
                  <i className="bi bi-chevron-right opacity-50"></i>
                </button>
                <button onClick={() => setShowClassModal(true)} className="btn btn-light text-start fw-bold p-3 border rounded-3 d-flex align-items-center justify-content-between transform-hover w-100 mb-3">
                  <span><i className="bi bi-calendar-check me-3 text-info"></i> Manage Classes</span>
                  <i className="bi bi-chevron-right opacity-50"></i>
                </button>
                <Link to="/teachers" className="btn btn-light text-start fw-bold p-3 border rounded-3 d-flex align-items-center justify-content-between transform-hover">
                  <span><i className="bi bi-person-badge me-3 text-success"></i> Faculty Directory</span>
                  <i className="bi bi-chevron-right opacity-50"></i>
                </Link>
                <Link to="/fees" className="btn btn-light text-start fw-bold p-3 border rounded-3 d-flex align-items-center justify-content-between transform-hover">
                  <span><i className="bi bi-cash-stack me-3 text-warning"></i> Manage Invoices</span>
                  <i className="bi bi-chevron-right opacity-50"></i>
                </Link>
                <Link to="/classes" className="btn btn-light text-start fw-bold p-3 border rounded-3 d-flex align-items-center justify-content-between transform-hover">
                  <span><i className="bi bi-door-open me-3 text-info"></i> Class Scheduler</span>
                  <i className="bi bi-chevron-right opacity-50"></i>
                </Link>
                <Link to="/salaries" className="btn btn-light text-start fw-bold p-3 border rounded-3 d-flex align-items-center justify-content-between transform-hover">
                  <span><i className="bi bi-bank me-3 text-danger"></i> Payroll Management</span>
                  <i className="bi bi-chevron-right opacity-50"></i>
                </Link>
              </div>

              <div className="mt-4 p-4 rounded-4 text-center" style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)', border: '1px dashed #cbd5e1' }}>
                <div className="bg-white rounded-circle d-inline-flex p-3 shadow-sm mb-3">
                  <i className="bi bi-headset fs-4 text-primary"></i>
                </div>
                <h6 className="fw-bold mb-1">24/7 Support</h6>
                <p className="small text-muted mb-0">Facing issues? Our technical team is ready to help.</p>
                <button className="btn btn-primary btn-sm mt-3 px-4 rounded-pill fw-bold shadow-sm">Get Assistance</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
