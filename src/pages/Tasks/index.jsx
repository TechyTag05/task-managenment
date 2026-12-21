import { useState, useEffect, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import DatePicker from "react-datepicker";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faComments,
  faXmark,
  faTrash,
  faCalendarDays,
  faClipboardList,
  faEye,
  faPenToSquare,
} from "@fortawesome/free-solid-svg-icons";
import {
  getTaskDropdowns,
  getTasksAPI,
  createTaskAPI,
  updateTaskAPI,
  deleteTaskAPI,
  getTaskCommentsAPI,
  addTaskCommentAPI,
} from "./taskService";

import "react-datepicker/dist/react-datepicker.css";
import { apiUrls } from "../../Constants/apiURL";
import { getAPI } from "../../Constants/apiServices";
import { displayToast } from "../../Constants/ToastDisplay";
import { useAuth } from "../../context/AuthContext";

const inputClass =
  "w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

const selectClass =
  "w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

// Status badge
const getStatusStyle = (status) => {
  const styles = {
    "Not Started": "bg-red-50 text-red-600",
    "In Progress": "bg-blue-50 text-blue-600",
    Completed: "bg-green-50 text-green-600",
  };

  return styles[status] || "bg-gray-100 text-gray-600";
};

// Priority badge
const getPriorityStyle = (priority) => {
  const styles = {
    Low: "bg-gray-100 text-gray-600",
    Medium: "bg-blue-50 text-blue-600",
    High: "bg-orange-50 text-orange-600",
    "Very High": "bg-purple-50 text-purple-600",
    Critical: "bg-red-50 text-red-600",
  };

  return styles[priority] || "bg-gray-100 text-gray-600";
};

// Reusable status badge
const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(status)}`}
  >
    {status}
  </span>
);

// Reusable dropdown
const SelectField = ({ value, options, onChange, placeholder }) => (
  <select
    value={value ?? ""}
    onChange={(e) => onChange(e.target.value)}
    className={inputClass}
  >
    <option value="">{placeholder}</option>

    {options.map((option) => (
      <option key={option.id ?? option} value={option.id ?? option}>
        {option.name ?? option}
      </option>
    ))}
  </select>
);

const Tasks = () => {
  const { user } = useAuth();
  // const user = JSON.parse(localStorage.getItem("user") || "{}");
  const [tasks, setTasks] = useState([]);

  const [sites, setSites] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [priorities, setPriorities] = useState([]);
  const [statuses, setStatuses] = useState([]);

  const [loading, setLoading] = useState(false);

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentSaving, setCommentSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterSite, setFilterSite] = useState("");
  const [filterEmployee, setFilterEmployee] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [isLoading, setisLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(15);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // ADD TASK FORM
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      siteId: "",
      employeeId: "",
      description: "",
      deadline: null,
      priorityId: "",
      statusId: "",
    },
  });

  // EDIT TASK FORM
  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    control: editControl,
    reset: resetEdit,
    formState: { errors: editErrors },
  } = useForm({
    defaultValues: {
      siteId: "",
      employeeId: "",
      description: "",
      deadline: null,
      priorityId: "",
      statusId: "",
    },
  });

  // COMMENT FORM
  const {
    register: registerComment,
    handleSubmit: handleCommentSubmit,
    reset: resetComment,
    formState: { errors: commentErrors },
  } = useForm({
    defaultValues: {
      message: "",
    },
  });

  const resetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setFilterSite("");
    setFilterEmployee("");
    setFilterStatus("");
    setCurrentPage(1);
  };

  // Load master dropdowns
  const loadDropdowns = useCallback(async () => {
    try {
      const result = await getTaskDropdowns();

      setSites(result.sites);
      // setEmployees(result.employees);
      setPriorities(result.priorities);
      setStatuses(result.statuses);
    } catch (error) {
      console.error("Dropdown loading error:", error);
    }
  }, []);

  // Load tasks

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);

      const params = {
        search: debouncedSearch,
        siteCustomerId: filterSite,
        employeeId: filterEmployee,
        statusId: filterStatus,
        userId: user?.id,
        role: user?.role,
        page: currentPage,
        limit: pageSize,
      };

      const response = await getTasksAPI(params);

      if (response?.success) {
        const taskData = response.data || [];

        setTasks(
          taskData.map((task) => ({
            ...task,
            comments: task.comments || [],
          })),
        );

        setTotalRecords(Number(response.pagination?.totalRecords || 0));

        setTotalPages(Number(response.pagination?.totalPages || 0));
      } else {
        displayToast(response?.message || "Failed to load tasks", "failed");
      }
    } catch (error) {
      console.error("Load tasks error:", error);
      displayToast("Unable to load tasks", "failed");
    } finally {
      setLoading(false);
    }
  }, [
    debouncedSearch,
    filterSite,
    filterEmployee,
    filterStatus,
    currentPage,
    pageSize,
    user?.id,
    user?.role,
  ]);

  const fetchUsers = useCallback(async () => {
    const res = await getAPI(`${apiUrls.users}`);
    if (res?.status === 200) {
      const formattedEmployees = (res?.data || []).map((employee) => ({
        id: employee.id,
        name: `${employee.first_name} ${employee.last_name}`,
      }));
      setEmployees(formattedEmployees || []);
    }
  }, []);

  // Initial API calls
  useEffect(() => {
    loadDropdowns();
    loadTasks();
    fetchUsers();
  }, [loadDropdowns, loadTasks, fetchUsers]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  const loadTaskComments = async (taskId) => {
    try {
      setCommentsLoading(true);

      const response = await getTaskCommentsAPI(taskId);

      // Supports an Axios response or a response-body wrapper.
      const result =
        response?.success !== undefined ? response : response?.data;

      if (result?.success) {
        const formattedComments = (result.data || []).map((item) => ({
          id: item.id,
          author: item.userName,
          message: item.comment,
          date: item.createdAt,
        }));

        setTasks((prev) =>
          prev.map((task) =>
            Number(task.id) === Number(taskId)
              ? { ...task, comments: formattedComments }
              : task,
          ),
        );
      } else {
        displayToast(result?.message || "Failed to load comments", "failed");
      }
    } catch (error) {
      console.error("Load comments error:", error);
      displayToast("Unable to load comments", "failed");
    } finally {
      setCommentsLoading(false);
    }
  };

  const selectedTask = tasks.find(
    (task) => Number(task.id) === Number(selectedTaskId),
  );

  // Normalize API responses
  const getResponseData = (response) => {
    return response?.data ?? [];
  };

  // Helpers
  const getSiteName = (id) =>
    sites.find((site) => Number(site.id) === Number(id))?.name ||
    "Not assigned";

  const getEmployeeName = (id) =>
    employees.find((employee) => Number(employee.id) === Number(id))?.name ||
    "Not assigned";

  const getPriorityName = (id) =>
    priorities.find((priority) => Number(priority.id) === Number(id))?.name ||
    "-";

  const getStatusName = (id) =>
    statuses.find((status) => Number(status.id) === Number(id))?.name || "-";

  const openTaskModal = () => {
    reset({
      siteId: "",
      employeeId: "",
      description: "",
      deadline: null,
      priorityId: "",
      statusId: statuses[0]?.id ? String(statuses[0].id) : "",
    });

    setShowTaskModal(true);
  };

  const closeTaskModal = () => {
    setShowTaskModal(false);
    reset();
  };

  const onSubmit = async (values) => {
    try {
      const deadline = values.deadline
        ? [
            values.deadline.getFullYear(),
            String(values.deadline.getMonth() + 1).padStart(2, "0"),
            String(values.deadline.getDate()).padStart(2, "0"),
          ].join("-")
        : null;
      const userDetails = JSON.parse(localStorage.getItem("user")) || {};
      const payload = {
        siteCustomerId: Number(values.siteId),
        assignedTo: Number(values.employeeId),
        description: values.description.trim(),
        deadline,
        priorityId: Number(values.priorityId),
        statusId: Number(values.statusId),
        userId: userDetails.id,
      };
      setisLoading(true);
      const response = await createTaskAPI(payload);
      setisLoading(false);
      if (response?.success) {
        displayToast(response?.message, "success");
        closeTaskModal();

        await loadTasks();
      } else {
        displayToast(response?.message || "Failed to create task", "failed");
      }
    } catch (error) {
      console.error("Create task error:", error);
      displayToast("Something went wrong while creating task", "failed");
    } finally {
      setisLoading(false);
    }
  };

  const openTaskDetails = (task) => {
    setSelectedTaskId(task.id);

    resetEdit({
      siteId: String(task.siteCustomerId),
      employeeId: String(task.assignedTo),
      description: task.description,
      deadline: task.deadline ? new Date(task.deadline) : null,
      priorityId: String(task.priorityId),
      statusId: String(task.statusId),
    });

    resetComment({ message: "" });

    // Fetch comments from MySQL
    loadTaskComments(task.id);
  };

  const closeTaskDetails = () => {
    setSelectedTaskId(null);
    resetEdit();
    resetComment();
  };

  const onUpdateTask = async (values) => {
    try {
      const deadline = values.deadline
        ? [
            values.deadline.getFullYear(),
            String(values.deadline.getMonth() + 1).padStart(2, "0"),
            String(values.deadline.getDate()).padStart(2, "0"),
          ].join("-")
        : null;

      const payload = {
        siteId: Number(values.siteId),
        employeeId: Number(values.employeeId),
        description: values.description.trim(),
        deadline,
        priorityId: Number(values.priorityId),
        statusId: Number(values.statusId),
        id: selectedTaskId,
      };
      setisLoading(true);
      const response = await updateTaskAPI(selectedTaskId, payload);
      setisLoading(false);
      if (response?.success) {
        displayToast(response?.message, "success");

        closeTaskDetails();

        await loadTasks();
      } else {
        displayToast(response?.message || "Failed to update task", "failed");
      }
    } catch (error) {
      console.error("Update task error:", error);
      displayToast("Something went wrong while updating task", "failed");
    } finally {
      setisLoading(false);
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    try {
      const response = await deleteTaskAPI(id);

      if (response?.success) {
        displayToast("Task deleted successfully!", "success");

        if (Number(selectedTaskId) === Number(id)) {
          closeTaskDetails();
        }

        await loadTasks();
      } else {
        displayToast(response?.message || "Failed to delete task", "failed");
      }
    } catch (error) {
      console.error("Delete task error:", error);
      displayToast("Something went wrong while deleting task", "failed");
    }
  };

  // COMMENTS
  const onAddComment = async (values) => {
    if (!selectedTaskId) return;

    try {
      setCommentSaving(true);

      const payload = {
        comment: values.message.trim(),
        userId: JSON.parse(localStorage.getItem("user"))?.id,
      };

      const response = await addTaskCommentAPI(selectedTaskId, payload);

      const result = response?.data ?? response;

      if (response?.success) {
        displayToast(result.message || "Comment added successfully", "success");

        // Clear comment input
        resetComment({ message: "" });

        // Refresh comments from database
        await loadTaskComments(selectedTaskId);
      } else {
        displayToast(response?.message || "Failed to add comment", "failed");
      }
    } catch (error) {
      console.error("Add comment error:", error);

      displayToast("Unable to add comment", "failed");
    } finally {
      setCommentSaving(false);
    }
  };

  const getPageNumbers = () => {
    const pages = [];
    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  };

  // Reusable task fields
  const renderTaskFields = (formRegister, formControl, formErrors) => (
    <>
      {/* Site / Customer */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          Site / Customer <span className="text-red-500">*</span>
        </label>

        <select
          {...formRegister("siteId", {
            required: "Please select a site/customer.",
          })}
          className={`${selectClass} 
    disabled:bg-gray-100 
    disabled:text-gray-500 
    disabled:border-gray-200 
    disabled:cursor-not-allowed 
    disabled:opacity-100`}
          disabled={user?.role?.toLowerCase() === "employee"}
        >
          <option value="">Select site / customer</option>

          {sites.map((site) => (
            <option key={site.id} value={site.id}>
              {site.name}
            </option>
          ))}
        </select>
        {formErrors.siteId && (
          <p className="mt-1 text-xs text-red-500">
            {formErrors.siteId.message}
          </p>
        )}
      </div>

      {/* Employee */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          Assign Employee <span className="text-red-500">*</span>
        </label>

        <select
          {...formRegister("employeeId", {
            required: "Please select an employee.",
          })}
          className={`${selectClass} 
    disabled:bg-gray-100 
    disabled:text-gray-500 
    disabled:border-gray-200 
    disabled:cursor-not-allowed 
    disabled:opacity-100`}
          disabled={user?.role?.toLowerCase() === "employee"}
        >
          <option value="">Select employee</option>

          {employees.map((employee) => (
            <option key={employee.id} value={employee.id}>
              {employee.name}
            </option>
          ))}
        </select>

        {formErrors.employeeId && (
          <p className="mt-1 text-xs text-red-500">
            {formErrors.employeeId.message}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          Task Description <span className="text-red-500">*</span>
        </label>

        <textarea
          {...formRegister("description", {
            required: "Please enter task description.",
            validate: (value) =>
              value.trim().length > 0 || "Description cannot be empty.",
          })}
          rows={3}
          placeholder="Enter task description"
          className={`${inputClass} 
    disabled:bg-gray-100 
    disabled:text-gray-500 
    disabled:border-gray-200 
    disabled:cursor-not-allowed 
    disabled:opacity-100`}
          disabled={user?.role?.toLowerCase() === "employee"}
        />

        {formErrors.description && (
          <p className="mt-1 text-xs text-red-500">
            {formErrors.description.message}
          </p>
        )}
      </div>

      {/* Deadline */}
      <div>
        <label className="mb-1.5 block text-sm font-medium text-gray-700">
          Deadline <span className="text-red-500">*</span>
        </label>

        <Controller
          name="deadline"
          control={formControl}
          rules={{
            required: "Please select a deadline.",
          }}
          render={({ field }) => (
            <DatePicker
              selected={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              dateFormat="dd/MM/yyyy"
              minDate={new Date()}
              placeholderText="Select deadline"
              wrapperClassName="w-full"
              className={`${inputClass} disabled:bg-gray-100 
    disabled:text-gray-500 
    disabled:border-gray-200 
    disabled:cursor-not-allowed 
    disabled:opacity-100`}
              disabled={user?.role?.toLowerCase() === "employee"}
              showIcon
              icon={<FontAwesomeIcon icon={faCalendarDays} />}
            />
          )}
        />

        {formErrors.deadline && (
          <p className="mt-1 text-xs text-red-500">
            {formErrors.deadline.message}
          </p>
        )}
      </div>

      {/* Priority and Status */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Priority */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Priority <span className="text-red-500">*</span>
          </label>

          <select
            {...formRegister("priorityId", {
              required: "Please select priority.",
            })}
            className={`${selectClass} disabled:bg-gray-100 
    disabled:text-gray-500 
    disabled:border-gray-200 
    disabled:cursor-not-allowed 
    disabled:opacity-100`}
            disabled={user?.role?.toLowerCase() === "employee"}
          >
            <option value="">Select priority</option>

            {priorities.map((priority) => (
              <option key={priority.id} value={priority.id}>
                {priority.name}
              </option>
            ))}
          </select>

          {formErrors.priorityId && (
            <p className="mt-1 text-xs text-red-500">
              {formErrors.priorityId.message}
            </p>
          )}
        </div>

        {/* Status */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Status
          </label>

          <select {...formRegister("statusId")} className={selectClass}>
            <option value="">Select status</option>

            {statuses.map((status) => (
              <option key={status.id} value={status.id}>
                {status.name}
              </option>
            ))}
          </select>

          {formErrors.statusId && (
            <p className="mt-1 text-xs text-red-500">
              {formErrors.statusId.message}
            </p>
          )}
        </div>
      </div>
    </>
  );

  return (
    <div className="space-y-5">
      {/* SEARCH AND FILTERS */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* SEARCH */}
          <div className="relative">
            <FontAwesomeIcon
              icon={faEye}
              className="absolute left-3 top-3.5 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className={`${inputClass} pl-9`}
            />
          </div>

          {/* SITE / CUSTOMER */}
          {user.role == "admin" && (
            <select
              value={filterSite}
              onChange={(e) => {
                setFilterSite(e.target.value);
                setCurrentPage(1);
              }}
              className={selectClass}
            >
              <option value="">All Sites / Customers</option>

              {sites.map((site) => (
                <option key={site.id} value={site.id}>
                  {site.name}
                </option>
              ))}
            </select>
          )}

          {/* EMPLOYEE */}
          {user.role == "admin" && (
            <select
              value={filterEmployee}
              onChange={(e) => {
                setFilterEmployee(e.target.value);
                setCurrentPage(1);
              }}
              className={selectClass}
            >
              <option value="">All Employees</option>

              {employees.map((employee) => (
                <option key={employee.id} value={employee.id}>
                  {employee.name}
                </option>
              ))}
            </select>
          )}

          {/* STATUS */}
          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
            className={selectClass}
          >
            <option value="">All Statuses</option>

            {statuses.map((status) => (
              <option key={status.id} value={status.id}>
                {status.name}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={resetFilters}
            className="flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
          >
            <FontAwesomeIcon icon={faXmark} />
            Reset Filters
          </button>
        </div>
      </div>

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FontAwesomeIcon icon={faClipboardList} />
          </div>

          <div>
            <h1 className="text-xl font-semibold text-gray-800">
              Task Management
            </h1>

            <p className="text-sm text-gray-500">
              Manage and track all assigned tasks.
            </p>
          </div>
        </div>

        {user?.role == "admin" && (
          <button
            type="button"
            onClick={openTaskModal}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <FontAwesomeIcon icon={faPlus} />
            Add Task
          </button>
        )}
      </div>

      {/* TOTAL TASKS */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <p className="text-sm text-gray-500">Total Tasks</p>

        <p className="mt-1 text-2xl font-semibold text-gray-800">
          {totalRecords}
        </p>
      </div>

      {/* DESKTOP TABLE */}
      <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-4">S.No</th>
                <th className="px-4 py-4">Site / Customer</th>
                <th className="px-4 py-4">Employee</th>
                <th className="px-4 py-4">Task Description</th>
                <th className="px-4 py-4">Deadline</th>
                <th className="px-4 py-4">Priority</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4 text-center">Comments</th>
                <th className="px-4 py-4 text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {tasks.map((task, index) => (
                <tr key={task.id} className="align-middle hover:bg-gray-50/70">
                  <td className="px-4 py-4 text-gray-500">{index + 1}</td>

                  <td className="px-4 py-4 font-medium text-gray-700">
                    {getSiteName(task.siteCustomerId)}
                  </td>

                  <td className="px-4 py-4 text-gray-600">
                    {getEmployeeName(task.assignedTo)}
                  </td>

                  <td className="max-w-64 px-4 py-4 text-gray-700">
                    <p className="line-clamp-2">{task.description}</p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-gray-600">
                    {task.deadline
                      ? new Date(task.deadline).toLocaleDateString("en-GB")
                      : "-"}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${getPriorityStyle(
                        getPriorityName(task.priorityId),
                      )}`}
                    >
                      {getPriorityName(task.priorityId)}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <StatusBadge status={getStatusName(task.statusId)} />
                  </td>

                  <td className="px-4 py-4 text-center">
                    <span className="inline-flex items-center gap-1.5 text-sm text-gray-600">
                      <FontAwesomeIcon
                        icon={faComments}
                        className="text-gray-400"
                      />
                      {task.commentCount}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => openTaskDetails(task)}
                        className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        title="View and edit task"
                      >
                        <FontAwesomeIcon icon={faEye} />
                      </button>

                      <button
                        onClick={() => deleteTask(task.id)}
                        className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                        title="Delete task"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {tasks.length === 0 && (
          <p className="p-10 text-center text-sm text-gray-500">
            No tasks available. Add your first task.
          </p>
        )}
      </div>

      {/* MOBILE TASK CARDS */}

      <div className="space-y-2 lg:hidden">
        {tasks.map((task, index) => (
          <div
            key={task.id}
            className="rounded-xl border border-gray-200 bg-white px-3 py-3 shadow-sm"
          >
            {/* Top row */}
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-gray-500">
                {`To : ${getEmployeeName(task.assignedTo)}`}
              </p>

              <div className="flex items-center gap-1">
                <span className="inline-flex items-center gap-1.5 text-sm text-gray-600">
                  <FontAwesomeIcon
                    icon={faComments}
                    className="text-gray-400"
                  />
                  {task.commentCount}
                </span>
                <button
                  onClick={() => openTaskDetails(task)}
                  className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50"
                  title="View task"
                >
                  <FontAwesomeIcon icon={faEye} />
                </button>

                <button
                  onClick={() => deleteTask(task.id)}
                  className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
                  title="Delete task"
                >
                  <FontAwesomeIcon icon={faTrash} />
                </button>
              </div>
            </div>

            {/* Description */}
            <h3
              className="truncate text-sm font-semibold text-gray-800"
              title={task.description}
            >
              {task.description}
            </h3>

            {/* Bottom row */}
            <div className="mt-2 flex items-center justify-between gap-2">
              <p
                className="min-w-0 truncate text-xs text-gray-500"
                title={getSiteName(task.siteCustomerId)}
              >
                {getSiteName(task.siteCustomerId) || "No customer assigned"}
              </p>

              <div className="shrink-0">
                <StatusBadge status={getStatusName(task.statusId)} />
              </div>
            </div>
          </div>
        ))}

        {tasks.length === 0 && (
          <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            No tasks available. Add your first task.
          </div>
        )}
      </div>

      {/* PAGINATION */}
      {totalRecords > 0 && (
        <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          {/* RECORD INFORMATION */}
          <p className="text-sm text-gray-500">
            Showing{" "}
            <span className="font-medium text-gray-800">
              {(currentPage - 1) * pageSize + 1}
            </span>{" "}
            to{" "}
            <span className="font-medium text-gray-800">
              {Math.min(currentPage * pageSize, totalRecords)}
            </span>{" "}
            of <span className="font-medium text-gray-800">{totalRecords}</span>{" "}
            tasks
          </p>

          {/* PAGE BUTTONS */}
          <div className="flex items-center justify-center gap-1">
            {/* PREVIOUS */}
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => prev - 1)}
              disabled={currentPage === 1 || loading}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span aria-hidden="true">‹</span>
            </button>

            {/* FIRST PAGE */}
            {currentPage > 3 && (
              <>
                <button
                  type="button"
                  onClick={() => setCurrentPage(1)}
                  className="h-9 min-w-9 rounded-lg border border-gray-300 px-3 text-sm text-gray-600 hover:bg-gray-50"
                >
                  1
                </button>
                {currentPage > 4 && (
                  <span className="px-1 text-gray-400">...</span>
                )}
              </>
            )}

            {/* PAGE NUMBERS */}
            {getPageNumbers().map((page) => (
              <button
                key={page}
                type="button"
                onClick={() => setCurrentPage(page)}
                disabled={loading}
                className={`h-9 min-w-9 rounded-lg border px-3 text-sm font-medium transition ${
                  currentPage === page
                    ? "border-blue-600 bg-blue-600 text-white"
                    : "border-gray-300 text-gray-600 hover:bg-gray-50"
                }`}
              >
                {page}
              </button>
            ))}

            {/* LAST PAGE */}
            {currentPage < totalPages - 2 && (
              <>
                {currentPage < totalPages - 3 && (
                  <span className="px-1 text-gray-400">...</span>
                )}
                <button
                  type="button"
                  onClick={() => setCurrentPage(totalPages)}
                  className="h-9 min-w-9 rounded-lg border border-gray-300 px-3 text-sm text-gray-600 hover:bg-gray-50"
                >
                  {totalPages}
                </button>
              </>
            )}

            {/* NEXT */}
            <button
              type="button"
              onClick={() => setCurrentPage((prev) => prev + 1)}
              disabled={currentPage >= totalPages || loading}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span aria-hidden="true">›</span>
            </button>
          </div>
        </div>
      )}

      {/* ADD TASK MODAL */}
      {showTaskModal && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white p-5 sm:rounded-xl sm:p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Add New Task
                </h2>

                <p className="text-sm text-gray-500">
                  Enter the task details below.
                </p>
              </div>

              <button
                onClick={closeTaskModal}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {renderTaskFields(register, control, errors)}

              <div className="flex flex-col-reverse gap-2 border-t border-gray-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeTaskModal}
                  className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <FontAwesomeIcon icon={faPlus} className="mr-2" />
                  {isLoading ? (
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="w-2 h-2 bg-white rounded-full animate-bounce"></span>
                    </span>
                  ) : (
                    "Create Task"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TASK DETAILS / EDIT MODAL */}
      {selectedTask && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white sm:rounded-xl">
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-800">
                  Task Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  View and update task information.
                </p>
              </div>

              <button
                onClick={closeTaskDetails}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="flex-1 space-y-5 overflow-y-auto p-5">
              {/* TASK SUMMARY */}
              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-gray-700">
                    Current Task
                  </p>

                  <StatusBadge status={getStatusName(selectedTask.statusId)} />
                </div>

                <p className="text-sm leading-6 text-gray-600">
                  {selectedTask.description}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-gray-400">Site / Customer</p>
                    <p className="mt-1 text-sm font-medium text-gray-700">
                      {getSiteName(selectedTask.siteCustomerId)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Assigned Employee</p>
                    <p className="mt-1 text-sm font-medium text-gray-700">
                      {getEmployeeName(selectedTask.assignedTo)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Deadline</p>
                    <p className="mt-1 text-sm font-medium text-gray-700">
                      {selectedTask.deadline
                        ? new Date(selectedTask.deadline).toLocaleDateString(
                            "en-GB",
                          )
                        : "-"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Priority</p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-medium ${getPriorityStyle(getPriorityName(selectedTask.priorityId))}`}
                    >
                      {getPriorityName(selectedTask.priorityId)}
                    </span>
                  </div>
                </div>
              </div>

              {/* EDIT TASK FORM */}
              <div>
                <div className="mb-4 flex items-center gap-2">
                  <FontAwesomeIcon
                    icon={faPenToSquare}
                    className="text-blue-600"
                  />

                  <h3 className="text-sm font-semibold text-gray-800">
                    Edit Task
                  </h3>
                </div>

                <form
                  id="edit-task-form"
                  onSubmit={handleEditSubmit(onUpdateTask)}
                  className="space-y-4"
                >
                  {renderTaskFields(registerEdit, editControl, editErrors)}
                </form>
              </div>

              {/* COMMENTS HISTORY */}
              <div className="border-t border-gray-100 pt-5">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-gray-800">
                    <FontAwesomeIcon
                      icon={faComments}
                      className="text-blue-600"
                    />
                    Comments
                  </h3>

                  <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                    {selectedTask.comments.length}
                  </span>
                </div>

                <div className="max-h-52 space-y-3 overflow-y-auto">
                  {commentsLoading ? (
                    <p className="py-6 text-center text-sm text-gray-500">
                      Loading comments...
                    </p>
                  ) : selectedTask.comments.length > 0 ? (
                    selectedTask.comments.map((comment) => (
                      <div
                        key={comment.id}
                        className="rounded-lg bg-gray-50 p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-700">
                            {comment.author}
                          </p>

                          <p className="text-xs text-gray-400">
                            {new Date(comment.date).toLocaleString()}
                          </p>
                        </div>

                        <p className="mt-2 whitespace-pre-wrap text-sm text-gray-600">
                          {comment.message}
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-lg bg-gray-50 py-7 text-center">
                      <FontAwesomeIcon
                        icon={faComments}
                        className="mb-2 text-2xl text-gray-300"
                      />

                      <p className="text-sm text-gray-500">No comments yet.</p>
                    </div>
                  )}
                </div>

                {/* ADD COMMENT */}
                <form
                  onSubmit={handleCommentSubmit(onAddComment)}
                  className="mt-4 space-y-3"
                >
                  <textarea
                    {...registerComment("message", {
                      required: "Please enter a comment.",
                      validate: (value) =>
                        value.trim().length > 0 || "Comment cannot be empty.",
                    })}
                    rows={2}
                    placeholder="Write a comment..."
                    className={inputClass}
                  />

                  {commentErrors.message && (
                    <p className="text-xs text-red-500">
                      {commentErrors.message.message}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={commentSaving || commentsLoading}
                      className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <FontAwesomeIcon icon={faPlus} className="mr-2" />

                      {commentSaving ? "Adding..." : "Add Comment"}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* MODAL FOOTER */}
            <div className="flex flex-col-reverse gap-2 border-t border-gray-100 bg-white p-4 sm:flex-row sm:justify-end sm:px-5">
              <button
                type="button"
                onClick={closeTaskDetails}
                className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Close
              </button>

              <button
                type="submit"
                form="edit-task-form"
                disabled={isLoading}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              >
                <FontAwesomeIcon icon={faPenToSquare} className="mr-2" />
                {isLoading ? (
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-2 h-2 bg-white rounded-full animate-bounce"></span>
                  </span>
                ) : (
                  "Update Task"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
