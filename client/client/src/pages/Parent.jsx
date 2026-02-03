import React, { useEffect, useState } from "react";
import api from "../api";

export default function ParentDashboard() {
  const [data, setData] = useState({
    student: {},
    results: [],
    fees: [],
    assignments: [],
    attendance: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchParentData = async () => {
      try {
        // Parent view usually fetches data for their child
        // For the tester, we'll fetch 'me' or similar context
        const studentRes = await api.get("/students/me");
        const studentId = studentRes.data.student._id;

        // Parallel fetch for related data
        const [assignRes, attendRes] = await Promise.all([
          api.get("/assignments"), // Smart route handles parent logic now
          api.get(`/attendance/${studentId}`)
        ]);

        setData({
          student: studentRes.data.student || {},
          results: studentRes.data.results || [],
          fees: studentRes.data.fees || [],
          assignments: assignRes.data || [],
          attendance: attendRes.data || []
        });
      } catch (err) {
        console.error("Parent fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchParentData();
  }, []);

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center py-5">
      <div className="spinner-border text-primary" role="status"></div>
    </div>
  );

  return (
    <div className="container-fluid px-0">
      <div className="row mb-5">
        <div className="col-12">
          <div className="card border-0 shadow-sm rounded-4 bg-white p-4 p-md-5 overflow-hidden position-relative">
            <div className="position-absolute top-0 end-0 p-5 opacity-10 d-none d-lg-block">
              <i className="bi bi-house-heart display-1"></i>
            </div>
            <div className="row align-items-center">
              <div className="col-auto">
                <div className="bg-primary bg-opacity-10 text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm mb-3 mb-md-0" style={{ width: '80px', height: '80px', fontSize: '32px' }}>
                  {data.student.name?.[0] || 'P'}
                </div>
              </div>
              <div className="col ms-md-3">
                <h2 className="fw-black text-dark mb-1">Parent Connect Portal</h2>
                <p className="text-muted mb-0">Currently viewing academic records for <span className="fw-bold text-primary">{data.student.name || 'Your Child'}</span></p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-5">
        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-header bg-white border-bottom p-4 d-flex justify-content-between align-items-center">
              <h5 className="fw-black mb-0">Latest Academic Results</h5>
              <button className="btn btn-sm btn-light-primary text-primary fw-bold px-3">Download Report Card</button>
            </div>
            <div className="card-body p-4">
              {data.results.length > 0 ? (
                <div className="table-responsive">
                  <table className="table align-middle">
                    <thead className="small text-muted uppercase fw-bold">
                      <tr><th>Subject</th><th>Grade</th><th>Percentage</th></tr>
                    </thead>
                    <tbody>
                      {data.results.map(r => (
                        <tr key={r._id}>
                          <td className="fw-bold">{r.subject}</td>
                          <td><span className="badge bg-success bg-opacity-10 text-success rounded-pill fw-bold">A+</span></td>
                          <td>{r.marks}/{r.totalMarks}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-5">
                  <img src="https://illustrations.popsy.co/gray/success.svg" alt="results" style={{ width: '150px' }} className="mb-3 opacity-50" />
                  <p className="text-muted italic">Results for the current semester are being calculated.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 bg-dark text-white p-4 h-100 position-relative overflow-hidden">

            <h6 className="fw-bold text-uppercase opacity-50 mb-4" style={{ fontSize: '10px', letterSpacing: '1px' }}>Quick Actions</h6>
            <div className="vstack gap-3 position-relative">
              <button className="btn btn-outline-light text-start p-3 rounded-4 border-white border-opacity-10 shadow-sm transition-all hover-translate-y">
                <i className="bi bi-wallet2 me-3 fs-5"></i> Pay School Fees
              </button>
              <button className="btn btn-outline-light text-start p-3 rounded-4 border-white border-opacity-10 shadow-sm transition-all hover-translate-y">
                <i className="bi bi-chat-left-dots me-3 fs-5"></i> Message Faculty
              </button>
              <button className="btn btn-outline-light text-start p-3 rounded-4 border-white border-opacity-10 shadow-sm transition-all hover-translate-y">
                <i className="bi bi-calendar-event me-3 fs-5"></i> View Attendance
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
