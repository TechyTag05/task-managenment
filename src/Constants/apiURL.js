export const apiUrls = {
  users: "/users",
  auth: "/auth/login",
  masters: "/masters",
  tasks: "/tasks",
  taskComments: (taskId) => `/tasks/${taskId}/comments`,
  employees: "/employees",
  dashboard: "/dashboard",
};
