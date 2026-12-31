import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faClipboardList,
  faClock,
  faCircleCheck,
  faTriangleExclamation,
  faArrowRight,
  faComment,
  faRotate,
} from "@fortawesome/free-solid-svg-icons";

import { apiUrls } from "../../Constants/apiURL";
import { getAPI } from "../../Constants/apiServices";
import { useAuth } from "../../context/AuthContext";
import post from "../../assets/ACE Global 2027 New Year Greeting.png";
import postDesk from "../../assets/ACE Global 2027 New Year Celebration.png";

const statsConfig = [
  {
    title: "Total Tasks",
    key: "totalTasks",
    description: "All assigned tasks",
    icon: faClipboardList,
    color: "bg-blue-50 text-blue-600",
  },
  {
    title: "In Progress",
    key: "inProgress",
    description: "Currently working",
    icon: faClock,
    color: "bg-amber-50 text-amber-600",
  },
  {
    title: "Completed",
    key: "completed",
    description: "Successfully completed",
    icon: faCircleCheck,
    color: "bg-green-50 text-green-600",
  },
  {
    title: "Overdue",
    key: "overdue",
    description: "Past deadline",
    icon: faTriangleExclamation,
    color: "bg-red-50 text-red-600",
  },
];

const statusStyles = {
  "In Progress": "bg-blue-50 text-blue-700",
  Completed: "bg-green-50 text-green-700",
  "Not Started": "bg-gray-100 text-gray-600",
};

const priorityStyles = {
  Low: "text-gray-600",
  Medium: "text-blue-600",
  High: "text-orange-600",
  "Very High": "text-red-600",
  Critical: "text-red-700",
};

// Format deadline
const formatDate = (date) => {
  if (!date) return "-";

  // Avoid timezone shifting for MySQL DATE strings.
  const dateOnly = String(date).split("T")[0];

  const [year, month, day] = dateOnly.split("-");

  if (!year || !month || !day) return "-";

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
  ).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// Format relative activity time
const formatRelativeTime = (date) => {
  if (!date) return "";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "";

  const difference = Math.max(0, Date.now() - timestamp);

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} minutes ago`;
  if (hours < 24) return `${hours} hours ago`;
  if (days < 7) return `${days} days ago`;

  return formatDate(date);
};

// Activity display
const getActivityTitle = (activity) => {
  if (activity.activityType === "STATUS_UPDATED") {
    return `${activity.userName} updated a task`;
  }

  if (activity.activityType === "COMMENT_ADDED") {
    return `${activity.userName} added a comment`;
  }

  return `${activity.userName} performed an activity`;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState({
    statistics: {
      totalTasks: 0,
      inProgress: 0,
      completed: 0,
      overdue: 0,
    },
    recentTasks: [],
    recentActivities: [],
  });
  const [showNewYearPopup, setShowNewYearPopup] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // Fetch dashboard data
  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError(false);

      const response = await getAPI(
        `${apiUrls.dashboard}/${user.id}/${user.role}`,
      );

      if (response?.success) {
        setDashboardData({
          statistics: response.data?.statistics || {
            totalTasks: 0,
            inProgress: 0,
            completed: 0,
            overdue: 0,
          },
          recentTasks: response.data?.recentTasks || [],
          recentActivities: response.data?.recentActivities || [],
        });
      } else {
        setError(true);
      }
    } catch (error) {
      console.error("Dashboard loading error:", error);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const { statistics, recentTasks, recentActivities } = dashboardData;

  return (
    <div className="space-y-6">
      {/* NEW YEAR 2027 POPUP */}
      {showNewYearPopup && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setShowNewYearPopup(false)}
        >
          <div
            className="relative w-fit max-w-[95vw] overflow-hidden rounded-xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* CLOSE BUTTON */}
            <button
              type="button"
              onClick={() => setShowNewYearPopup(false)}
              aria-label="Close New Year greeting"
              className="absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-xl font-bold text-gray-800 shadow-md transition hover:bg-gray-100"
            >
              &times;
            </button>

            {/* RESPONSIVE NEW YEAR POSTER */}
            <picture className="block">
              {/* Mobile: Portrait */}
              <source media="(max-width: 639px)" srcSet={post} />

              {/* Tablet and Desktop: Landscape */}
              <img
                src={postDesk}
                alt="ACE Global Industrial Solutions - Happy New Year 2027"
                className="block h-auto max-h-[85vh] w-auto max-w-[95vw] object-contain"
              />
            </picture>
          </div>
        </div>
      )}
      {/* PAGE HEADING */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">
            Overview
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Track tasks and monitor your team's progress.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          <FontAwesomeIcon
            icon={faRotate}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statsConfig.map((item) => (
          <div
            key={item.title}
            className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  {item.title}
                </p>

                <h3 className="mt-2 text-2xl font-bold text-gray-900">
                  {loading ? (
                    <span className="inline-block h-8 w-12 animate-pulse rounded bg-gray-100" />
                  ) : (
                    Number(statistics[item.key] || 0)
                  )}
                </h3>
              </div>

              <div
                className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}
              >
                <FontAwesomeIcon icon={item.icon} className="text-xl" />
              </div>
            </div>

            <p className="mt-3 text-xs text-gray-500">{item.description}</p>
          </div>
        ))}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          Unable to load dashboard data. Please try refreshing.
        </div>
      )}

      {/* RECENT TASKS AND ACTIVITIES */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* RECENT TASKS */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white xl:col-span-2">
          <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
            <div>
              <h3 className="font-semibold text-gray-900">Recent Tasks</h3>

              <p className="mt-1 text-xs text-gray-500">Latest created tasks</p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/tasks")}
              className="text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              View all <FontAwesomeIcon icon={faArrowRight} className="ml-1" />
            </button>
          </div>

          <div className="divide-y divide-gray-100">
            {loading ? (
              <div className="space-y-5 p-5">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="animate-pulse space-y-2">
                    <div className="h-3 w-16 rounded bg-gray-100" />
                    <div className="h-4 w-48 rounded bg-gray-100" />
                    <div className="h-3 w-36 rounded bg-gray-100" />
                  </div>
                ))}
              </div>
            ) : recentTasks.length > 0 ? (
              recentTasks.map((task) => (
                <div
                  key={task.id}
                  className="space-y-3 px-5 py-4 sm:flex sm:items-center sm:justify-between sm:space-y-0"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-blue-600">
                      T-{String(task.id).padStart(3, "0")}
                    </p>

                    <h4 className="mt-1 truncate text-sm font-semibold text-gray-800">
                      {task.description}
                    </h4>

                    <p className="mt-1 text-xs text-gray-500">
                      Assigned to {task.employeeName || "Not assigned"}
                      {" · "}
                      Due {formatDate(task.deadline)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        statusStyles[task.status] || "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {task.status || "Unknown"}
                    </span>

                    <span
                      className={`text-xs font-semibold ${
                        priorityStyles[task.priority] || "text-gray-600"
                      }`}
                    >
                      {task.priority || "-"}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-10 text-center text-sm text-gray-500">
                No recent tasks available.
              </div>
            )}
          </div>
        </section>

        {/* RECENT ACTIVITIES */}
        <section className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 px-5 py-4">
            <h3 className="font-semibold text-gray-900">Recent Activities</h3>

            <p className="mt-1 text-xs text-gray-500">Latest team updates</p>
          </div>

          <div className="space-y-5 p-5">
            {loading ? (
              [1, 2, 3].map((item) => (
                <div key={item} className="flex animate-pulse gap-3">
                  <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-gray-200" />

                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-36 rounded bg-gray-100" />
                    <div className="h-3 w-28 rounded bg-gray-100" />
                    <div className="h-3 w-20 rounded bg-gray-100" />
                  </div>
                </div>
              ))
            ) : recentActivities.length > 0 ? (
              recentActivities.map((activity, index) => (
                <div
                  key={`${activity.activityType}-${activity.taskId}-${activity.createdAt}-${index}`}
                  className="flex gap-3"
                >
                  <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-500" />

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-800">
                      {getActivityTitle(activity)}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {activity.taskDescription}
                    </p>

                    {activity.activityType === "STATUS_UPDATED" ? (
                      <p className="mt-1 text-xs text-blue-600">
                        {activity.activity}
                      </p>
                    ) : (
                      <p className="mt-1 flex items-start gap-1 text-xs text-gray-500">
                        <FontAwesomeIcon icon={faComment} className="mt-0.5" />
                        <span className="line-clamp-2">
                          {activity.activity}
                        </span>
                      </p>
                    )}

                    <p className="mt-1 text-xs text-gray-400">
                      {formatRelativeTime(activity.createdAt)}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="py-8 text-center text-sm text-gray-500">
                No recent activities available.
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
