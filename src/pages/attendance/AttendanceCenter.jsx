import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarDays,
  faClock,
  faRightToBracket,
  faRightFromBracket,
  faCheckCircle,
  faArrowRight,
  faBriefcase,
  faHistory,
} from "@fortawesome/free-solid-svg-icons";

import { useAuth } from "../../context/AuthContext";
import {
  getShifts,
  getMyAttendance,
  checkInAttendance,
  checkOutAttendance,
} from "./attendanceService.js";
import {
  formatAttendanceDate,
  formatAttendanceTime,
} from "../../utils/attendanceUtils.js";

const getTodayIST = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );

  return `${values.year}-${values.month}-${values.day}`;
};

const formatTime = (value) => {
  if (!value) return "--:--";

  return new Date(value).toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatDate = (value) => {
  if (!value) return "--";

  const date = String(value).slice(0, 10);
  const [year, month, day] = date.split("-");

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

const getRecords = (response) => {
  return Array.isArray(response?.data) ? response.data : [];
};

const AttendanceCenter = () => {
  const { user } = useAuth();

  const [shifts, setShifts] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const employeeId = user?.id;
  const today = getTodayIST();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      shiftId: "",
    },
  });

  const selectedShiftId = watch("shiftId");

  const selectedShift = shifts.find(
    (shift) => String(shift.id) === String(selectedShiftId),
  );

  const getAttendanceDateKey = (value) => {
    if (!value) return "";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "";

    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  };

  const todayAttendance = attendance.find(
    (item) => getAttendanceDateKey(item.attendanceDate) === today,
  );

  const attendanceStatus = !todayAttendance
    ? "not_checked_in"
    : todayAttendance.checkOutAt
      ? "checked_out"
      : "checked_in";

  const loadAttendance = useCallback(async () => {
    if (!employeeId) return;

    setLoading(true);
    setError("");

    try {
      const [shiftData, attendanceData] = await Promise.all([
        getShifts(),
        getMyAttendance(employeeId),
      ]);

      setShifts(Array.isArray(shiftData) ? shiftData : []);
      setAttendance(Array.isArray(attendanceData) ? attendanceData : []);
    } catch (error) {
      console.error("Attendance loading error:", error);
      setError(error.message || "Unable to load attendance information.");
    } finally {
      setLoading(false);
    }
  }, [employeeId]);

  useEffect(() => {
    loadAttendance();
  }, [loadAttendance]);

  const handleCheckIn = async (formData) => {
    if (!employeeId) {
      setError("Employee information not found.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await checkInAttendance({
        employeeId,
        shiftId: Number(formData.shiftId),
      });

      if (!response?.success) {
        setError(response?.message || "Check-in failed.");
        return;
      }

      setSuccess(response.message || "Checked in successfully.");
      await loadAttendance();
    } catch {
      setError("Something went wrong during check-in.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    if (!employeeId) return;

    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const response = await checkOutAttendance({
        employeeId,
      });

      if (!response?.success) {
        setError(response?.message || "Check-out failed.");
        return;
      }

      setSuccess(response.message || "Checked out successfully.");
      await loadAttendance();
    } catch {
      setError("Something went wrong during check-out.");
    } finally {
      setSubmitting(false);
    }
  };

  const formattedDate = new Date().toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const statusConfig = {
    not_checked_in: {
      label: "Not Checked In",
      style: "bg-slate-100 text-slate-600",
    },
    checked_in: {
      label: "Currently Working",
      style: "bg-blue-50 text-blue-700",
    },
    checked_out: {
      label: "Completed",
      style: "bg-emerald-50 text-emerald-700",
    },
  };

  const currentStatus = statusConfig[attendanceStatus];

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Attendance Center
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your daily attendance and working hours.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-600">
          <FontAwesomeIcon icon={faCalendarDays} className="text-blue-600" />
          {formattedDate}
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {/* Status Cards */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
          <p className="text-[10px] font-medium text-slate-500 sm:text-xs">
            Status
          </p>
          <span
            className={`mt-2 inline-block rounded-full px-2 py-1 text-[9px] font-semibold sm:text-xs ${currentStatus.style}`}
          >
            {currentStatus.label}
          </span>
        </div>

        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
          <p className="text-[10px] font-medium text-slate-500 sm:text-xs">
            Check In
          </p>
          <h2 className="mt-2 truncate text-base font-bold text-slate-800 sm:text-xl">
            {formatTime(todayAttendance?.checkInAt)}
          </h2>
        </div>

        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3 sm:p-4">
          <p className="text-[10px] font-medium text-slate-500 sm:text-xs">
            Check Out
          </p>
          <h2 className="mt-2 truncate text-base font-bold text-slate-800 sm:text-xl">
            {formatTime(todayAttendance?.checkOutAt)}
          </h2>
        </div>
      </div>

      {/* Daily Attendance */}

      {/* Attendance Main Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(260px,0.85fr)_minmax(0,1.5fr)]">
          {/* LEFT: Daily Attendance */}
          <section className="min-w-0 border-b border-slate-200 p-4 sm:p-5 lg:border-b-0 lg:border-r">
            <div className="mb-5">
              <h2 className="text-base font-semibold text-slate-800">
                Daily Attendance
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Manage your daily check-in and check-out.
              </p>
            </div>

            {loading ? (
              <div className="py-8 text-center text-sm text-slate-500">
                Loading attendance...
              </div>
            ) : (
              <div className="space-y-4">
                {/* Shift Selection */}
                <form
                  onSubmit={handleSubmit(handleCheckIn)}
                  className="space-y-3"
                >
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700">
                      Available Shift
                    </label>

                    <select
                      {...register("shiftId", {
                        required: "Please select your shift",
                      })}
                      disabled={
                        attendanceStatus !== "not_checked_in" || submitting
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
                    >
                      <option value="">Select Shift</option>

                      {shifts.map((shift) => (
                        <option key={shift.id} value={shift.id}>
                          {shift.shiftName} ({shift.startTime} - {shift.endTime}
                          )
                        </option>
                      ))}
                    </select>

                    {errors.shiftId && (
                      <p className="mt-1 text-xs text-red-500">
                        {errors.shiftId.message}
                      </p>
                    )}
                  </div>

                  {selectedShift && (
                    <div className="flex items-center justify-between rounded-lg bg-blue-50 px-3 py-2.5">
                      <span className="text-sm font-semibold text-blue-800">
                        {selectedShift.shiftName}
                      </span>

                      <span className="text-xs text-blue-700">
                        {selectedShift.startTime} - {selectedShift.endTime}
                      </span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={
                      attendanceStatus !== "not_checked_in" || submitting
                    }
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    <FontAwesomeIcon icon={faRightToBracket} />
                    {submitting ? "Processing..." : "Check In"}
                  </button>
                </form>

                {/* Today's Summary */}
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                    <FontAwesomeIcon
                      icon={faClock}
                      className="text-slate-500"
                    />
                    Today's Summary
                  </h3>

                  <div className="space-y-2.5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Shift</span>
                      <span className="font-medium text-slate-800">
                        {todayAttendance?.shiftName ||
                          selectedShift?.shiftName ||
                          "--"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Check In</span>
                      <span className="font-medium text-slate-800">
                        {formatTime(todayAttendance?.checkInAt)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Check Out</span>
                      <span className="font-medium text-slate-800">
                        {formatTime(todayAttendance?.checkOutAt)}
                      </span>
                    </div>
                  </div>

                  {todayAttendance && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {Number(todayAttendance.isLate) === 1 && (
                        <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                          Late Arrival
                        </span>
                      )}

                      {Number(todayAttendance.isEarlyCheckout) === 1 && (
                        <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">
                          Early Checkout
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Check Out */}
                <button
                  type="button"
                  onClick={handleCheckOut}
                  disabled={attendanceStatus !== "checked_in" || submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  <FontAwesomeIcon icon={faRightFromBracket} />
                  {submitting ? "Processing..." : "Check Out"}
                </button>
              </div>
            )}
          </section>

          {/* RIGHT: Recent Attendance */}
          <section className="min-w-0 p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-800">
                  Recent Attendance
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your latest attendance activity.
                </p>
              </div>

              <FontAwesomeIcon icon={faHistory} className="text-slate-400" />
            </div>

            {/* Mobile Attendance Cards */}
            <div className="space-y-3 md:hidden">
              {attendance.length > 0 ? (
                attendance.slice(0, 5).map((record) => (
                  <div
                    key={record.id}
                    className="rounded-lg border border-slate-200 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-800">
                        {formatAttendanceDate(record.attendanceDate)}
                      </span>

                      <span
                        className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                          Number(record.isLate) === 1
                            ? "bg-amber-50 text-amber-700"
                            : "bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {Number(record.isLate) === 1 ? "Late" : "On Time"}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                      {record.shiftName}
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                      <div>
                        <p className="text-xs text-slate-500">Check In</p>
                        <p className="mt-1 text-sm font-medium text-slate-800">
                          {formatAttendanceTime(record.checkInAt)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-slate-500">Check Out</p>
                        <p className="mt-1 text-sm font-medium text-slate-800">
                          {record.checkOutAt
                            ? formatAttendanceTime(record.checkOutAt)
                            : "Pending"}
                        </p>
                      </div>
                    </div>

                    {Number(record.isEarlyCheckout) === 1 && (
                      <p className="mt-2 text-xs font-medium text-orange-600">
                        Early Checkout
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <div className="rounded-lg bg-slate-50 px-3 py-8 text-center text-sm text-slate-500">
                  No attendance history found.
                </div>
              )}
            </div>

            {/* Desktop Attendance Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[10px] uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-3 py-3">Date</th>
                    <th className="px-3 py-3">Shift</th>
                    <th className="px-3 py-3">Check In</th>
                    <th className="px-3 py-3">Check Out</th>
                    <th className="px-3 py-3">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {attendance.length > 0 ? (
                    attendance.slice(0, 5).map((record) => (
                      <tr key={record.id} className="hover:bg-slate-50">
                        <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                          {formatAttendanceDate(record.attendanceDate)}
                        </td>

                        <td className="px-3 py-3 text-slate-700">
                          {record.shiftName}
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                          {formatAttendanceTime(record.checkInAt)}
                        </td>

                        <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                          {record.checkOutAt
                            ? formatAttendanceTime(record.checkOutAt)
                            : "Pending"}
                        </td>

                        <td className="px-3 py-3">
                          <span
                            className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                              Number(record.isLate) === 1
                                ? "bg-amber-50 text-amber-700"
                                : "bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {Number(record.isLate) === 1 ? "Late" : "On Time"}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-3 py-10 text-center text-sm text-slate-500"
                      >
                        No attendance history found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AttendanceCenter;
