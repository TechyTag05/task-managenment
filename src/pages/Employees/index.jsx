import { useCallback, useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEllipsisVertical,
  faMagnifyingGlass,
  faPlus,
  faXmark,
  faTrash,
  faPenToSquare,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import { useForm } from "react-hook-form";
import {
  deleteAPI,
  getAPI,
  postAPI,
  putAPI,
} from "../../Constants/apiServices";
import { displayToast } from "../../Constants/ToastDisplay";
import { apiUrls } from "../../Constants/apiURL";

const emptyForm = {
  first_name: "",
  last_name: "",
  email: "",
  employee_code: "",
  role: "Employee",
  mobile_number: "",
  password: "",
};

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      employee_code: "",
      role: "Employee",
      mobile_number: "",
      password: "",
    },
  });

  const fetchUsers = useCallback(async () => {
    const res = await getAPI(`${apiUrls.users}`);
    if (res?.status === 200) {
      setEmployees(res?.data || []);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Search employees
  const filteredEmployees = employees.filter((employee) => {
    const searchValue = search.toLowerCase();

    return (
      employee.first_name.toLowerCase().includes(searchValue) ||
      employee.last_name.toLowerCase().includes(searchValue) ||
      employee.email.toLowerCase().includes(searchValue) ||
      employee.employee_code.toLowerCase().includes(searchValue)
    );
  });

  // Open Add Modal
  const handleAddUser = () => {
    setEditingEmployee(null);
    reset({
      first_name: "",
      last_name: "",
      email: "",
      employee_code: "",
      role: "Employee",
      mobile_number: "",
      password: "",
    });
    setActiveMenu(null);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleEditUser = (employee) => {
    setEditingEmployee(employee);

    reset({
      first_name: employee.first_name,
      last_name: employee.last_name,
      email: employee.email,
      employee_code: employee.employee_code,
      role: employee.role === "admin" ? "1" : "2",
      mobile_number: employee.mobile_number,
      password: employee.password || "",
    });

    setActiveMenu(null);
    setIsModalOpen(true);
  };

  const handleSaveUser = async (data) => {
    let res;

    if (editingEmployee) {
      // EDIT USER
      setIsLoading(true);
      res = await putAPI(`${apiUrls.users}/${editingEmployee.id}`, {
        ...data,
        role: data.role === "1" ? "admin" : "employee",
      });
      setIsLoading(false);
    } else {
      // ADD USER
      setIsLoading(true);
      res = await postAPI(`${apiUrls.users}`, {
        ...data,
        role: data.role === "1" ? "admin" : "employee",
      });
      setIsLoading(false);
    }
    if (res?.success) {
      displayToast(
        editingEmployee ? "Updated successfully!" : "Saved successfully!",
        "success",
      );
      fetchUsers();
      setEditingEmployee(null);
    } else {
      displayToast(res?.message || "An error occurred", "error");
    }
    reset(emptyForm);
    setIsModalOpen(false);
  };

  // Handle form input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const deleteEmployee = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) {
      return;
    }

    try {
      setIsLoading(true);
      const response = await deleteAPI(`${apiUrls.users}/${id}`);
      setIsLoading(false);
      if (response?.success) {
        displayToast("Employee deleted successfully!", "success");
        await fetchUsers();
      } else {
        displayToast(
          response?.message || "Failed to delete employee",
          "failed",
        );
      }
    } catch (error) {
      console.error("Delete employee error:", error);
      displayToast("Something went wrong while deleting employee", "failed");
    }
  };

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Page Header */}
      <div
        className="flex flex-col sm:flex-row sm:items-center
        sm:justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employees</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your team members and their information.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAddUser}
          className="inline-flex items-center justify-center
          gap-2 h-11 px-5 rounded-lg bg-blue-600
          hover:bg-blue-700 text-white font-medium
          text-sm transition"
        >
          <FontAwesomeIcon icon={faPlus} />
          Add New User
        </button>
      </div>

      {/* Employee List Container */}
      <div className="w-full min-w-0 max-w-full bg-white border border-slate-200 rounded-xl shadow-sm">
        {/* Search Section */}
        <div className="p-4 sm:p-5 border-b border-slate-100">
          <div className="relative w-full sm:max-w-sm">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-3.5 top-1/2
              -translate-y-1/2 text-slate-400 text-sm"
            />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employees..."
              className="w-full h-11 pl-10 pr-4
              rounded-lg border border-slate-200
              text-sm text-slate-700 outline-none
              focus:border-blue-500 focus:ring-2
              focus:ring-blue-100 transition"
            />
          </div>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block w-full min-w-0 max-w-full">
          <div className="w-full max-w-full overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[900px] table-fixed text-left">
              <thead>
                <tr
                  className="bg-slate-50 text-xs
                uppercase tracking-wider text-slate-500"
                >
                  <th className="px-6 py-4 font-semibold">First Name</th>
                  <th className="px-6 py-4 font-semibold">Last Name</th>
                  <th className="px-6 py-4 font-semibold">Employee Code</th>
                  <th className="px-6 py-4 w-16"></th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredEmployees.map((employee) => (
                  <tr
                    key={employee.id}
                    className="hover:bg-slate-50/70 transition"
                  >
                    <td
                      className="px-6 py-4 text-sm
                    font-medium text-slate-800"
                    >
                      {employee.first_name}
                    </td>

                    <td
                      className="px-6 py-4 text-sm
                    text-slate-600"
                    >
                      {employee.last_name}
                    </td>

                    {/* <td
                      className="px-6 py-4 text-sm
                    text-slate-600"
                    >
                      {employee.email}
                    </td> */}

                    <td
                      className="px-6 py-4 text-sm
                    text-slate-600"
                    >
                      {employee.employee_code}
                    </td>

                    {/* Three Dot Menu */}
                    <td className="px-6 py-4 text-right">
                      <div className="relative inline-block">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveMenu(
                              activeMenu === employee.id ? null : employee.id,
                            )
                          }
                          className="w-9 h-9 rounded-lg
                        hover:bg-slate-100 text-slate-500
                        transition"
                          aria-label="Employee actions"
                        >
                          <FontAwesomeIcon icon={faEllipsisVertical} />
                        </button>

                        {activeMenu === employee.id && (
                          <div
                            className="absolute right-0 top-10
                          w-36 bg-white border border-slate-200
                          rounded-lg shadow-lg z-20 py-1"
                          >
                            <button
                              type="button"
                              onClick={() => handleEditUser(employee)}
                              className="w-full px-4 py-2.5
                            flex items-center gap-2 text-sm
                            text-slate-700 hover:bg-slate-50"
                            >
                              <FontAwesomeIcon
                                icon={faPenToSquare}
                                className="text-slate-400"
                              />
                              Edit
                            </button>
                            <button
                              onClick={() => deleteEmployee(employee.id)}
                              className="w-full px-4 py-2.5
                            flex items-center gap-2 text-sm
                            text-red-500 hover:bg-slate-50"
                              title="Delete user"
                            >
                              <FontAwesomeIcon icon={faTrash} />
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Employee Cards */}
        <div className="md:hidden divide-y divide-slate-100">
          {filteredEmployees.map((employee) => (
            <div
              key={employee.id}
              className="p-4 flex items-start justify-between gap-3"
            >
              <div className="min-w-0 space-y-1.5">
                <p className="text-sm font-semibold text-slate-800">
                  {employee.first_name} {employee.last_name}
                </p>

                <p className="text-sm text-slate-500 break-all">
                  {employee.email}
                </p>
              </div>

              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setActiveMenu(
                      activeMenu === employee.id ? null : employee.id,
                    )
                  }
                  className="w-9 h-9 rounded-lg
                  hover:bg-slate-100 text-slate-500"
                  aria-label="Employee actions"
                >
                  <FontAwesomeIcon icon={faEllipsisVertical} />
                </button>

                {activeMenu === employee.id && (
                  <div
                    className="absolute right-0 top-10
                    w-36 bg-white border border-slate-200
                    rounded-lg shadow-lg z-20 py-1"
                  >
                    <button
                      type="button"
                      onClick={() => handleEditUser(employee)}
                      className="w-full px-4 py-2.5
                      flex items-center gap-2 text-sm
                      text-slate-700 hover:bg-slate-50"
                    >
                      <FontAwesomeIcon icon={faPenToSquare} />
                      Edit
                    </button>
                    <button
                      onClick={() => deleteEmployee(employee.id)}
                      className="w-full px-4 py-2.5
                            flex items-center gap-2 text-sm
                            text-red-500 hover:bg-slate-50"
                      title="Delete user"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {filteredEmployees.length === 0 && (
          <div className="py-12 px-4 text-center">
            <FontAwesomeIcon
              icon={faUsers}
              className="text-3xl text-slate-300 mb-3"
            />
            <p className="text-sm font-medium text-slate-700">
              No employees found
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Try searching with another name or email.
            </p>
          </div>
        )}

        {/* Footer */}
        <div
          className="px-4 sm:px-6 py-4 border-t
          border-slate-100 text-sm text-slate-500"
        >
          Showing {filteredEmployees.length} of {employees.length} employees
        </div>
      </div>

      {/* Add / Edit User Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center
          justify-center bg-slate-950/50 p-3 sm:p-5"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setIsModalOpen(false);
            }
          }}
        >
          <div
            className="bg-white w-full max-w-lg
            rounded-xl shadow-xl max-h-[90vh] overflow-y-auto"
          >
            {/* Modal Header */}
            <div
              className="flex items-center justify-between
              px-5 sm:px-6 py-5 border-b border-slate-100"
            >
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingEmployee ? "Edit User" : "Add New User"}
                </h2>

                <p className="text-xs text-slate-500 mt-1">
                  {editingEmployee
                    ? "Update employee information."
                    : "Enter the details to create a new user."}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-9 h-9 rounded-lg
                hover:bg-slate-100 text-slate-500"
                aria-label="Close modal"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit(handleSaveUser)}>
              <div className="p-5 sm:p-6 space-y-5">
                {/* First Name / Last Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      First Name <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      placeholder="First name"
                      {...register("first_name", {
                        required: "First name is required",
                        minLength: {
                          value: 2,
                          message: "Minimum 2 characters required",
                        },
                      })}
                      className="w-full h-11 px-3 rounded-lg border border-slate-200
    outline-none focus:border-blue-500 focus:ring-2
    focus:ring-blue-100 text-sm"
                    />

                    {errors.first_name && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.first_name.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Last Name <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="text"
                      placeholder="Last name"
                      {...register("last_name", {
                        required: "Last name is required",
                      })}
                      className="w-full h-11 px-3 rounded-lg border border-slate-200
    outline-none focus:border-blue-500 focus:ring-2
    focus:ring-blue-100 text-sm"
                    />

                    {errors.last_name && (
                      <p className="text-xs text-red-500 mt-1">
                        {errors.last_name.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email Address
                  </label>

                  <input
                    type="email"
                    placeholder="name@company.com"
                    {...register("email")}
                    className="w-full h-11 px-3 rounded-lg border border-slate-200
    outline-none focus:border-blue-500 focus:ring-2
    focus:ring-blue-100 text-sm"
                  />

                  {errors.email && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Employee Code */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Employee Code <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    placeholder="Employee code"
                    {...register("employee_code", {
                      required: "Employee code is required",
                    })}
                    className="w-full h-11 px-3 rounded-lg border border-slate-200
    outline-none focus:border-blue-500 focus:ring-2
    focus:ring-blue-100 text-sm"
                  />

                  {errors.employee_code && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.employee_code.message}
                    </p>
                  )}
                </div>

                {/* Role */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Role <span className="text-red-500">*</span>
                  </label>

                  <select
                    {...register("role", {
                      required: "Please select a role",
                    })}
                    className="w-full h-11 px-3 rounded-lg border border-slate-200
    outline-none focus:border-blue-500 focus:ring-2
    focus:ring-blue-100 text-sm bg-white"
                  >
                    <option value="1">Admin</option>
                    <option value="2">Employee</option>
                  </select>

                  {errors.role && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.role.message}
                    </p>
                  )}
                </div>

                {/* Mobile Number */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Mobile Number <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="tel"
                    placeholder="Enter mobile number"
                    {...register("mobile_number", {
                      required: "Mobile number is required",
                      pattern: {
                        value: /^[0-9]{10}$/,
                        message: "Enter a valid 10-digit mobile number",
                      },
                    })}
                    className="w-full h-11 px-3 rounded-lg border border-slate-200
    outline-none focus:border-blue-500 focus:ring-2
    focus:ring-blue-100 text-sm"
                  />

                  {errors.mobile_number && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.mobile_number.message}
                    </p>
                  )}
                </div>
                {/* Password */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Password <span className="text-red-500">*</span>
                  </label>

                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter password"
                      {...register("password", {
                        required: "Password is required",
                        minLength: {
                          value: 6,
                          message:
                            "Password must be at least 6 characters long",
                        },
                      })}
                      className="w-full h-11 px-3 rounded-lg border border-slate-200
    outline-none focus:border-blue-500 focus:ring-2
    focus:ring-blue-100 text-sm"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-blue-600"
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>

                  {errors.password && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.password.message}
                    </p>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div
                className="flex flex-col-reverse sm:flex-row
                justify-end gap-3 px-5 sm:px-6 py-4
                border-t border-slate-100 bg-slate-50/70
                rounded-b-xl"
              >
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="h-11 px-5 rounded-lg
                  border border-slate-200 bg-white
                  text-slate-700 text-sm font-medium
                  hover:bg-slate-50 transition"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="h-11 px-5 rounded-lg
                  bg-blue-600 hover:bg-blue-700
                  text-white text-sm font-semibold transition"
                >
                  {isLoading ? (
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                      <span className="w-2 h-2 bg-white rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                      <span className="w-2 h-2 bg-white rounded-full animate-bounce"></span>
                    </span>
                  ) : editingEmployee ? (
                    "Save Changes"
                  ) : (
                    "Create User"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
