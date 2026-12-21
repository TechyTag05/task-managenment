import { useCallback, useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarDays,
  faClock,
  faUserCheck,
  faSearch,
  faFilter,
  faRotateLeft,
  faChevronLeft,
  faChevronRight,
} from "@fortawesome/free-solid-svg-icons";

import { getAllAttendance, getShifts } from "./attendanceService.js";

const formatDate = (value) => {
  if (!value) return "--";

  const [year, month, day] = String(value).slice(0, 10).split("-");

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day),
  ).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "--";

  return new Date(value).toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getRecords = (response) =>
  Array.isArray(response?.data) ? response.data : [];

const AttendanceRecords = () => {
  const [records, setRecords] = useState([]);
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    search: "",
    attendanceDate: "",
    employeeId: "",
    shiftId: "",
    status: "",
  });

  const pageSize = 10;

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      search: "",
      attendanceDate: "",
      employeeId: "",
      shiftId: "",
      status: "",
    },
  });

  const loadAttendance = useCallback(async (appliedFilters = {}) => {
    setLoading(true);
    setError("");

    try {
      const apiFilters = {
        attendanceDate: appliedFilters.attendanceDate || "",
        employeeId: appliedFilters.employeeId || "",
        shiftId: appliedFilters.shiftId || "",
      };

      const response = await getAllAttendance(apiFilters);

      if (response?.success) {
        setRecords(getRecords(response));
      } else {
        setRecords([]);
        setError(response?.message || "Unable to load attendance records.");
      }
    } catch {
      setError("Something went wrong while loading attendance records.");
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadShifts = useCallback(async () => {
    const response = await getShifts();

    if (response?.success) {
      setShifts(getRecords(response));
    }
  }, []);

  useEffect(() => {
    loadAttendance();
    loadShifts();
  }, [loadAttendance, loadShifts]);

  const handleFilter = async (data) => {
    const appliedFilters = {
      ...data,
      search: data.search.trim(),
    };

    setFilters(appliedFilters);
    setCurrentPage(1);

    await loadAttendance(appliedFilters);
  };

  const handleReset = async () => {
    const emptyFilters = {
      search: "",
      attendanceDate: "",
      employeeId: "",
      shiftId: "",
      status: "",
    };

    reset(emptyFilters);
    setFilters(emptyFilters);
    setCurrentPage(1);

    await loadAttendance(emptyFilters);
  };

  // Employee and status search is applied to the fetched records.
  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const search = filters.search.toLowerCase();

      const employeeName = (record.employeeName || "").toLowerCase();

      const employeeCode = (record.employeeCode || "").toLowerCase();

      const searchMatch =
        !search ||
        employeeName.includes(search) ||
        employeeCode.includes(search);

      const status = record.isLate
        ? "Late"
        : record.checkOutAt
          ? "Present"
          : "Incomplete";

      const statusMatch = !filters.status || status === filters.status;

      return searchMatch && statusMatch;
    });
  }, [records, filters.search, filters.status]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / pageSize));

  const paginatedRecords = filteredRecords.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const presentCount = records.filter(
    (item) => item.checkOutAt && !item.isLate,
  ).length;

  const lateCount = records.filter((item) => item.isLate).length;

  const incompleteCount = records.filter((item) => !item.checkOutAt).length;

  const stats = [
    {
      title: "Total Records",
      value: records.length,
      icon: faCalendarDays,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Present",
      value: presentCount,
      icon: faUserCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Late",
      value: lateCount,
      icon: faClock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Incomplete",
      value: incompleteCount,
      icon: faClock,
      color: "bg-orange-50 text-orange-600",
    },
  ];

  const getStatus = (record) => {
    if (record.isLate) return "Late";
    if (!record.checkOutAt) return "Incomplete";
    return "Present";
  };

  const statusStyles = {
    Present: "bg-emerald-50 text-emerald-700",
    Late: "bg-amber-50 text-amber-700",
    Incomplete: "bg-blue-50 text-blue-700",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">
          Attendance Records
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor and manage employee attendance records.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.title}
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-slate-500 sm:text-sm">
                {stat.title}
              </p>

              <div
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${stat.color}`}
              >
                <FontAwesomeIcon icon={stat.icon} />
              </div>
            </div>

            <h2 className="mt-3 text-2xl font-bold text-slate-800">
              {stat.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-2">
          <FontAwesomeIcon icon={faFilter} className="text-blue-600" />
          <h2 className="font-semibold text-slate-800">Filter Attendance</h2>
        </div>

        <form
          onSubmit={handleSubmit(handleFilter)}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        >
          <div>
            <label className="mb-2 block text-xs font-medium text-slate-600">
              Search Employee
            </label>

            <div className="relative">
              <FontAwesomeIcon
                icon={faSearch}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400"
              />
              <input
                {...register("search")}
                placeholder="Name or employee code"
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-600">
              Attendance Date
            </label>

            <input
              type="date"
              {...register("attendanceDate")}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-600">
              Employee ID
            </label>

            <input
              type="number"
              min="1"
              {...register("employeeId")}
              placeholder="Employee ID"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-600">
              Shift
            </label>

            <select
              {...register("shiftId")}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Shifts</option>

              {shifts.map((shift) => (
                <option key={shift.id} value={shift.id}>
                  {shift.shiftName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-xs font-medium text-slate-600">
              Status
            </label>

            <select
              {...register("status")}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Status</option>
              <option value="Present">Present</option>
              <option value="Late">Late</option>
              <option value="Incomplete">Incomplete</option>
            </select>
          </div>

          <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-3 xl:col-span-5">
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <FontAwesomeIcon icon={faSearch} />
              Apply Filters
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <FontAwesomeIcon icon={faRotateLeft} />
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-slate-800">
              Employee Attendance
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Showing {filteredRecords.length} matching records
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">Employee</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Shift</th>
                <th className="px-5 py-4">Check In</th>
                <th className="px-5 py-4">Check Out</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Early Checkout</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    Loading attendance records...
                  </td>
                </tr>
              ) : paginatedRecords.length > 0 ? (
                paginatedRecords.map((record) => {
                  const status = getStatus(record);

                  return (
                    <tr
                      key={record.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {record.employeeName || "--"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {record.employeeCode || `ID: ${record.employeeId}`}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(record.attendanceDate)}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {record.shiftName || "--"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatTime(record.checkInAt)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatTime(record.checkOutAt)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyles[status]}`}
                        >
                          {status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {record.isEarlyCheckout ? (
                          <span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-700">
                            Yes
                          </span>
                        ) : (
                          <span className="text-slate-500">No</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-12 text-center text-sm text-slate-500"
                  >
                    No attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Showing{" "}
            {filteredRecords.length === 0
              ? 0
              : (currentPage - 1) * pageSize + 1}{" "}
            to {Math.min(currentPage * pageSize, filteredRecords.length)} of{" "}
            {filteredRecords.length} records
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1 || loading}
              onClick={() => setCurrentPage((page) => Math.max(1, page - 1))}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <FontAwesomeIcon icon={faChevronLeft} />
            </button>

            <span className="text-sm font-medium text-slate-700">
              {currentPage} / {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages || loading}
              onClick={() =>
                setCurrentPage((page) => Math.min(totalPages, page + 1))
              }
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <FontAwesomeIcon icon={faChevronRight} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AttendanceRecords;
