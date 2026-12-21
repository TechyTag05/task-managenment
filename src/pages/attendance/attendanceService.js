import { apiUrls } from "../../Constants/apiURL";
import { getAPI, postAPI } from "../../Constants/apiServices";

export const getShifts = async () => {
  const response = await getAPI(apiUrls.shifts);

  if (response?.success) {
    return (response.data || []).filter(
      (shift) => Number(shift.isActive) === 1,
    );
  }

  throw new Error(response?.message || "Unable to fetch shifts");
};

export const getMyAttendance = async (employeeId) => {
  const response = await getAPI(apiUrls.myAttendance(employeeId));

  if (response?.success) {
    return response.data || [];
  }

  throw new Error(response?.message || "Unable to fetch attendance history");
};

export const checkInAttendance = (payload) =>
  postAPI(apiUrls.attendanceCheckIn, payload);

export const checkOutAttendance = (payload) =>
  postAPI(apiUrls.attendanceCheckOut, payload);

export const getAllAttendance = async (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      params.append(key, value);
    }
  });

  const query = params.toString();
  const url = query ? `${apiUrls.attendance}?${query}` : apiUrls.attendance;

  return getAPI(url);
};
