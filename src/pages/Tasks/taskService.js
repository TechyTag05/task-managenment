import { apiUrls } from "../../Constants/apiURL";

import {
  getAPI,
  postAPI,
  putAPI,
  deleteAPI,
} from "../../Constants/apiServices";

// GET dropdown masters
export const getTaskDropdowns = async () => {
  const [sites, priorities, statuses, employees] = await Promise.all([
    getAPI(`${apiUrls.masters}?type=SITE_CUSTOMER`),
    getAPI(`${apiUrls.masters}?type=PRIORITY`),
    getAPI(`${apiUrls.masters}?type=STATUS`),
    // getAPI(apiUrls.employees),
  ]);

  return {
    sites: sites?.data || [],
    priorities: priorities?.data || [],
    statuses: statuses?.data || [],
    employees: employees?.data || [],
  };
};

// GET all tasks
export const getTasksAPI = async (params = {}) => {
  return await getAPI(apiUrls.tasks, {
    params,
  });
};
// POST create task
export const createTaskAPI = (payload) => postAPI(apiUrls.tasks, payload);

// PUT update task
export const updateTaskAPI = (id, payload) =>
  putAPI(`${apiUrls.tasks}/${id}`, payload);

// DELETE task
export const deleteTaskAPI = (id) => deleteAPI(`${apiUrls.tasks}/${id}`);

// GET task comments
export const getTaskCommentsAPI = (taskId) =>
  getAPI(apiUrls.taskComments(taskId));

// POST add task comment
export const addTaskCommentAPI = (taskId, payload) =>
  postAPI(apiUrls.taskComments(taskId), payload);
