import React, { useEffect, useState } from "react";
import api from "../api";

export default function StudentDashboard() {
  const [student, setStudent] = useState({});
  const [assignments, setAssignments] = useState([]);
  const [results, setResults] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await api.get("/students/me");
        setStudent(res.data.student || {});
        setResults(res.data.results || []);
        setTeachers(res.data.teachers || []);

        // Fetch assignments for this specific class
        if (res.data.student?.className) {
          const assignRes = await api.get(`/assignments?className=${res.data.student.className}`);
          setAssignments(assignRes.data);
        }
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center py-5">
      <div className="spinner-grow text-info" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );

  return (
    <div className="container-fluid px-0">
      <div className="row mb-4">
        <div className="col-12">
          <div className="card border-0 shadow-lg rounded-5 overflow-hidden text-white" style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)' }}>
            <div className="card-body p-4 p-md-5">
              <div className="row align-items-center">
                <div className="col-auto mb-3 mb-md-0">
                  <div className="rounded-4 bg-white bg-opacity-20 backdrop-blur p-4 border border-white border-opacity-20 shadow-sm">
                    <i className="bi bi-person-vcard display-4 text-white"></i>
                  </div>
                </div>
                <div className="col text-center text-md-start">
                  <h1 className="fw-black mb-1">Welcome, {student.name || 'Student'}!</h1>
                  <p className="lead opacity-75 fw-medium mb-3">Academic progress tracking is active.</p>
                  <div className="d-flex flex-wrap gap-2 justify-content-center justify-content-md-start">
                    <span className="badge bg-white text-primary rounded-pill px-3 py-2 fw-bold shadow-sm">Class {student.className || 'N/A'}</span>
                    <span className="badge bg-white text-primary rounded-pill px-3 py-2 fw-bold shadow-sm">Roll: {student.rollNo || 'N/A'}</span>
                    <span className="badge bg-white text-primary rounded-pill px-3 py-2 fw-bold shadow-sm">ID: #{student._id?.slice(-5)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="card border-0 shadow-sm rounded-4 mb-4">
            <div className="card-header bg-white border-0 p-4">
              <h5 className="fw-black mb-0"><i className="bi bi-graph-up-arrow text-primary me-2"></i>Academic Scores</h5>
            </div>
            <div className="card-body p-4 pt-0">
              <div className="table-responsive">
                <table className="table align-middle">
                  <thead className="small text-muted text-uppercase fw-bold">
                    <tr><th className="border-0">Subject</th><th className="border-0">Score</th><th className="border-0">Percentile</th></tr>
                  </thead>
                  <tbody>
                    {results.map(r => (
                      <tr key={r._id}>
                        <td><span className="fw-bold">{r.subject}</span></td>
                        <td><span className="h6 fw-black mb-0">{r.marks}/{r.totalMarks}</span></td>
                        <td>
                          <div className="progress" style={{ height: '6px', width: '100px' }}>
                            <div className="progress-bar bg-success" style={{ width: `${(r.marks / r.totalMarks) * 100}%` }}></div>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {results.length === 0 && <tr><td colSpan="3" className="text-center py-4 text-muted small italic">No results published yet.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4">
            <div className="card-header bg-white border-0 p-4">
              <h5 className="fw-black mb-0"><i className="bi bi-people text-info me-2"></i>Assigned Faculty</h5>
            </div>
            <div className="card-body p-4 pt-0">
              <div className="row g-3">
                {teachers.map(t => (
                  <div key={t._id} className="col-12 col-md-6">
                    <div className="p-3 bg-light rounded-4 d-flex align-items-center gap-3 border">
                      <div className="bg-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm" style={{ width: '40px', height: '40px' }}>{t.name[0]}</div>
                      <div><div className="fw-bold small">{t.name}</div><small className="text-muted">{t.subject || 'Specialist'}</small></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="card border-0 shadow-sm rounded-4 mb-4 bg-warning bg-opacity-10 border border-warning border-opacity-25">
            <div className="card-body p-4">
              <h5 className="fw-black mb-4"><i className="bi bi-clipboard-check-fill text-warning me-2"></i>Upcoming Tasks</h5>
              <div className="vstack gap-3">
                {assignments.map(a => (
                  <div key={a._id} className="bg-white p-3 rounded-4 shadow-sm border border-warning border-opacity-10">
                    <div className="fw-bold small">{a.title}</div>
                    <span className="badge bg-danger bg-opacity-10 text-danger rounded-pill mt-2 fw-bold" style={{ fontSize: '10px' }}>DUE: {a.dueDate}</span>
                  </div>
                ))}
                {assignments.length === 0 && <p className="text-center py-4 text-muted small m-0">No pending assignments.</p>}
              </div>
            </div>
          </div>

          <div className="card border-0 shadow-sm rounded-4 bg-dark text-white p-4">
            <h6 className="fw-black mb-3 opacity-50 text-uppercase" style={{ fontSize: '10px' }}>Notice Center</h6>
            <div className="p-3 bg-white bg-opacity-5 rounded-4 border border-white border-opacity-10">
              <div className="fw-bold small mb-1">Semester Exams</div>
              <p className="small text-muted mb-0">Check your email for the detailed exam protocols.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
