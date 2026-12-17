import {
  getAllMastersService,
  createMasterService,
  updateMasterService,
  deleteMasterService,
} from "../services/masterService.js";

const allowedTypes = ["SITE_CUSTOMER", "PRIORITY", "STATUS"];

export const getAllMasters = async (req, res) => {
  try {
    const { type } = req.query;

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid master type",
      });
    }

    const data = await getAllMastersService(type);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch master list",
    });
  }
};

export const createMaster = async (req, res) => {
  try {
    const { master_type, name } = req.body;

    if (!allowedTypes.includes(master_type) || !name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid master type and name are required",
      });
    }

    const id = await createMasterService(master_type, name.trim());

    return res.status(201).json({
      success: true,
      message: "Master created successfully",
      data: { id },
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This value already exists",
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to create master",
    });
  }
};

export const updateMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { master_type, name } = req.body;

    if (!allowedTypes.includes(master_type) || !name?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Valid master type and name are required",
      });
    }

    const result = await updateMasterService(id, name.trim(), master_type);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Master not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Master updated successfully",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This value already exists",
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to update master",
    });
  }
};

export const deleteMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.query;

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid master type",
      });
    }

    const result = await deleteMasterService(id, type);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Master not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Master deleted successfully",
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete master",
    });
  }
};
