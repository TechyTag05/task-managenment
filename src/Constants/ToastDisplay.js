import toast from "react-hot-toast";

export const displayToast = (msg, status = "success") => {
  const options = { duration: 5000 };

  if (status === "success") return toast.success(msg, options);
  if (status === "error") return toast.error(msg, options);

  return toast(msg, options);
};

export const toastEnum = {
  success: "success",
  error: "error",
};
