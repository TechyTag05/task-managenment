export const apiUrls = {
  users: "/users",
  auth: "/auth/login",
  masters: "/masters",
  tasks: "/tasks",
  taskComments: (taskId) => `/tasks/${taskId}/comments`,
  employees: "/employees",
  dashboard: "/dashboard",

  // Attendance
  attendance: "/attendance",
  attendanceCheckIn: "/attendance/check-in",
  attendanceCheckOut: "/attendance/check-out",
  myAttendance: (employeeId) => `/attendance/my/${employeeId}`,

  // Shifts
  shifts: "/shifts",
};
