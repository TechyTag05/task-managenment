import { useState, useEffect, useCallback } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faPen,
  faTrash,
  faLayerGroup,
  faBuilding,
  faFlag,
  faListCheck,
} from "@fortawesome/free-solid-svg-icons";
import { useForm } from "react-hook-form";

// Adjust these import paths to match your project
import {
  getAPI,
  postAPI,
  putAPI,
  deleteAPI,
} from "../../Constants/apiServices";
import { apiUrls } from "../../Constants/apiURL";
import { displayToast } from "../../Constants/ToastDisplay";

const tabs = [
  {
    id: "sites",
    label: "Site / Customer",
    icon: faBuilding,
    type: "SITE_CUSTOMER",
  },
  { id: "priorities", label: "Priority", icon: faFlag, type: "PRIORITY" },
  { id: "statuses", label: "Status", icon: faListCheck, type: "STATUS" },
];

const Masters = () => {
  const [activeTab, setActiveTab] = useState("sites");
  const [data, setData] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const activeTabDetails = tabs.find((tab) => tab.id === activeTab);
  const masterType = activeTabDetails.type;
  const activeItems = data;

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
    },
  });

  // Reset form
  const resetForm = () => {
    reset({ name: "" });
    setEditingId(null);
    clearErrors();
  };

  // Fetch master list based on selected tab
  const fetchMasters = useCallback(async () => {
    setIsLoading(true);

    try {
      const res = await getAPI(`${apiUrls.masters}?type=${masterType}`);

      if (res?.success) {
        setData(res.data || []);
      } else {
        setData([]);
        displayToast(res?.message || "Failed to fetch records", "error");
      }
    } catch (error) {
      console.error("Fetch Masters Error:", error);
      displayToast("Failed to fetch records", "error");
    } finally {
      setIsLoading(false);
    }
  }, [masterType]);

  useEffect(() => {
    fetchMasters();
  }, [fetchMasters]);

  // Add / Update master
  const onSubmit = async (values) => {
    const trimmedName = values.name.trim();

    const duplicate = activeItems.some(
      (item) =>
        item.name.toLowerCase() === trimmedName.toLowerCase() &&
        item.id !== editingId,
    );

    if (duplicate) {
      setError("name", {
        type: "manual",
        message: "This name already exists.",
      });
      return;
    }

    setIsSaving(true);

    try {
      let res;

      const payload = {
        master_type: masterType,
        name: trimmedName,
      };

      if (editingId) {
        // Update master
        res = await putAPI(`${apiUrls.masters}/${editingId}`, payload);
      } else {
        // Create master
        res = await postAPI(apiUrls.masters, payload);
      }

      if (res?.success) {
        displayToast(
          editingId ? "Updated successfully!" : "Saved successfully!",
          "success",
        );

        resetForm();
        await fetchMasters();
      } else {
        displayToast(res?.message || "An error occurred", "error");
      }
    } catch (error) {
      console.error("Save Master Error:", error);
      displayToast("Something went wrong", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // Edit master
  const handleEdit = (item) => {
    reset({ name: item.name });
    clearErrors();
    setEditingId(item.id);
  };

  // Delete master
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this record?",
    );

    if (!confirmed) return;

    try {
      const res = await deleteAPI(
        `${apiUrls.masters}/${id}?type=${masterType}`,
      );

      if (res?.success) {
        displayToast("Deleted successfully!", "success");

        if (editingId === id) {
          resetForm();
        }

        fetchMasters();
      } else {
        displayToast(res?.message || "Failed to delete record", "error");
      }
    } catch (error) {
      console.error("Delete Master Error:", error);
      displayToast("Something went wrong", "error");
    }
  };

  // Change tab
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    resetForm();
  };

  const getTitle = () => activeTabDetails.label;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FontAwesomeIcon icon={faLayerGroup} />
          </div>

          <div>
            <h1 className="text-xl font-semibold text-gray-800">
              Master Management
            </h1>
            <p className="text-sm text-gray-500">
              Manage sites, priorities and task statuses.
            </p>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* Tabs */}
        <div className="flex overflow-x-auto border-b border-gray-200 px-3 sm:px-5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-4 text-sm font-medium transition ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              <FontAwesomeIcon icon={tab.icon} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="space-y-6 p-4 sm:p-6">
          {/* Form */}
          <div>
            <h2 className="mb-1 text-base font-semibold text-gray-800">
              {editingId ? "Edit" : "Add"} {getTitle()}
            </h2>

            <p className="mb-4 text-sm text-gray-500">
              Enter the {getTitle().toLowerCase()} name below.
            </p>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-3 sm:flex-row sm:items-start"
            >
              <div className="flex-1">
                <input
                  type="text"
                  placeholder={`Enter ${getTitle()} name`}
                  {...register("name", {
                    required: "Please enter a name.",
                    validate: (value) =>
                      value.trim().length > 0 || "Name cannot be empty.",
                  })}
                  className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />

                {errors.name && (
                  <p className="mt-1 text-xs text-red-500">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <FontAwesomeIcon icon={editingId ? faPen : faPlus} />
                  {isSaving ? "Saving..." : editingId ? "Update" : "Add"}
                </button>

                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="border-t border-gray-100" />

          {/* Table Header */}
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-800">
                {getTitle()} List
              </h2>

              <p className="text-xs text-gray-500">
                {activeItems.length} records found
              </p>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-gray-200">
            <table className="w-full min-w-[450px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">S.No</th>
                  <th className="px-5 py-3 font-semibold">Name</th>
                  <th className="px-5 py-3 text-center font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {isLoading ? (
                  <tr>
                    <td
                      colSpan="3"
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      Loading records...
                    </td>
                  </tr>
                ) : activeItems.length > 0 ? (
                  activeItems.map((item, index) => (
                    <tr key={item.id} className="transition hover:bg-gray-50">
                      <td className="px-5 py-3.5 text-gray-500">{index + 1}</td>

                      <td className="px-5 py-3.5 font-medium text-gray-700">
                        {item.name}
                      </td>

                      <td className="px-5 py-3.5">
                        <div className="flex justify-center gap-3">
                          <button
                            type="button"
                            onClick={() => handleEdit(item)}
                            title="Edit"
                            className="text-blue-600 hover:text-blue-800"
                          >
                            <FontAwesomeIcon icon={faPen} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title="Delete"
                            className="text-red-500 hover:text-red-700"
                          >
                            <FontAwesomeIcon icon={faTrash} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="px-5 py-12 text-center">
                      <div className="text-gray-400">
                        <FontAwesomeIcon
                          icon={faLayerGroup}
                          className="mb-3 text-3xl"
                        />

                        <p className="text-sm font-medium text-gray-600">
                          No records found
                        </p>

                        <p className="mt-1 text-xs">
                          Add your first {getTitle().toLowerCase()}.
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Masters;
