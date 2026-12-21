import { Navigate, Route, Routes } from "react-router-dom";

import AuthLayout from "../layouts/AuthLayout";
import DashboardLayout from "../layouts/DashboardLayout";

import Login from "../pages/auth/Login";
import Dashboard from "../pages/dashboard/Dashboard";
import Employees from "../pages/Employees";
import Masters from "../pages/master/index";
import Tasks from "../pages/Tasks";

import ProtectedRoute from "./ProtectedRoute";
import RoleProtectedRoute from "../components/common/RoleProtectedRoute";
import AttendanceCenter from "../pages/attendance/AttendanceCenter";
import AttendanceRecords from "../pages/attendance/AttendanceRecords";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Authentication */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<Login />} />
      </Route>

      {/* Login protection */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          {/* All logged-in users */}
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Admin, Manager and Employee */}
          <Route
            element={
              <RoleProtectedRoute
                allowedRoles={["Admin", "Manager", "Employee"]}
              />
            }
          >
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/attendance/center" element={<AttendanceCenter />} />
          </Route>

          {/* Admin only */}
          <Route element={<RoleProtectedRoute allowedRoles={["Admin"]} />}>
            <Route path="/employees" element={<Employees />} />
            <Route path="/master" element={<Masters />} />
            <Route path="/attendance/records" element={<AttendanceRecords />} />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

export default AppRoutes;
