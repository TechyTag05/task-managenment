import { apiUrls } from "./apiURL";
import ApiInstance from "./axiosInstance";

export const postAPI = async (url, payload, config = {}) => {
  try {
    const response = await ApiInstance.post(url, payload, config);

    return {
      ...response.data,
      status: response.status,
    };
  } catch (error) {
    console.error("API Error:", error);

    if (error.response) {
      return {
        ...error.response.data,
        status: error.response.status,
      };
    }

    return {
      status: 500,
      success: false,
      message: error.message,
    };
  }
};

export const getAPI = async (url, config = {}) => {
  try {
    const response = await ApiInstance.get(url, config);
    return response.data;
  } catch (error) {
    console.error("API Error:", error);

    // Return backend error payload if available
    if (error.response && error.response.data) {
      return error.response.data;
    }

    // Fallback for network or unexpected errors
    return { status: 500, success: false, message: error.message };
  }
};

export const deleteAPI = async (url) => {
  try {
    const response = await ApiInstance.delete(url);
    return response.data;
  } catch (error) {
    console.error("API Error:", error);
  }
};

export const putAPI = async (url, payload, config = {}) => {
  try {
    const response = await ApiInstance.put(url, payload, config);
    return response.data;
  } catch (error) {
    console.error("API Error:", error);

    if (error.response && error.response.data) {
      return error.response.data;
    }

    return { status: 500, success: false, message: error.message };
  }
};

export const customerOrderAPI = (obj) =>
  postAPI(apiUrls["customer-order"], obj);
