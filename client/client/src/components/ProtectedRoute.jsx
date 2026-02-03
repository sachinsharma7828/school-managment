import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, roles }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  const userEmail = localStorage.getItem("userEmail");
  const isTester = userEmail === "tester@gmail.com";

  if (!token) return <Navigate to="/auth" />;

  // Special bypass for tester account
  if (isTester) return children;

  if (roles && !roles.includes(role)) {
    return <Navigate to="/auth" />;
  }

  return children;
}
