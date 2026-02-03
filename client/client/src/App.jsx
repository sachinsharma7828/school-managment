import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// Removed unused Login import
import Students from "./pages/Students";
import ParentDashboard from "./pages/Parent";
import Auth from "./pages/Auth";
import ProtectedRoute from "./components/ProtectedRoute";
import StudentDashboard from "./pages/StudentDashboard";
import TeacherDashboard from "./pages/TeacherDashboard";
import TeacherDirectory from "./pages/Teachers";
import AdminDashboard from "./pages/AdminDashboard";
import Classes from "./pages/Classes";
import NoticeBoard from "./pages/NoticeBoard";
import Fees from "./pages/Fees";
import Results from "./pages/Results";
import Profile from "./pages/Profile";
import Salaries from "./pages/Salaries";
import Assignments from "./pages/Assignments";

import Layout from "./components/Layout";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/auth" />} />
        <Route path="/auth" element={<Auth />} />

        {/* Protected Routes wrapped in Layout */}
        <Route path="/admin" element={<ProtectedRoute roles={['Admin']}><Layout><AdminDashboard /></Layout></ProtectedRoute>} />

        {/* Management Directory - Admin only typically, but Students also for Teachers */}
        <Route path="/teachers" element={<ProtectedRoute roles={['Admin']}><Layout><TeacherDirectory /></Layout></ProtectedRoute>} />
        <Route path="/students" element={<ProtectedRoute roles={['Admin', 'Teacher']}><Layout><Students /></Layout></ProtectedRoute>} />

        {/* Role Portals */}
        <Route path="/teacher" element={<ProtectedRoute roles={['Teacher']}><Layout><TeacherDashboard /></Layout></ProtectedRoute>} />
        <Route path="/student" element={<ProtectedRoute roles={['Student']}><Layout><StudentDashboard /></Layout></ProtectedRoute>} />
        <Route path="/parent" element={<ProtectedRoute roles={['Parent']}><Layout><ParentDashboard /></Layout></ProtectedRoute>} />

        {/* Academic Modules */}
        <Route path="/classes" element={<ProtectedRoute roles={['Admin']}><Layout><Classes /></Layout></ProtectedRoute>} />
        <Route path="/notices" element={<ProtectedRoute roles={['Admin', 'Teacher', 'Student', 'Parent']}><Layout><NoticeBoard /></Layout></ProtectedRoute>} />
        <Route path="/fees" element={<ProtectedRoute roles={['Admin', 'Student', 'Parent']}><Layout><Fees /></Layout></ProtectedRoute>} />
        <Route path="/results" element={<ProtectedRoute roles={['Admin', 'Teacher', 'Student', 'Parent']}><Layout><Results /></Layout></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
        <Route path="/salaries" element={<ProtectedRoute roles={['Admin', 'Teacher']}><Layout><Salaries /></Layout></ProtectedRoute>} />
        <Route path="/assignments" element={<ProtectedRoute roles={['Admin', 'Teacher', 'Student']}><Layout><Assignments /></Layout></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
