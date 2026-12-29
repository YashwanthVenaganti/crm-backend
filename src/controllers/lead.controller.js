const xlsx = require("xlsx");
const leadService = require("../services/lead.service");

exports.createLead = async (req, res, next) => {
  try {
    const lead = await leadService.createLead({
      ...req.body,
      companyId: req.user.companyId,
      createdById: req.user.id,
    });

    res.status(201).json({
      success: true,
      message: "Lead created successfully",
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllLeads = async (req, res, next) => {
  try {
    const result = await leadService.getAllLeads(
      req.user.companyId,
      req.query
    );

    res.status(200).json({
      success: true,
      data: result.rows,
      total: result.count,
    });
  } catch (error) {
    next(error);
  }
};

exports.getLeadById = async (req, res, next) => {
  try {
    const lead = await leadService.getLeadById(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateLead = async (req, res, next) => {
  try {
    const lead = await leadService.updateLead(
      req.params.id,
      req.user.companyId,
      { ...req.body },
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Lead updated successfully",
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

exports.assignLead = async (req, res, next) => {
  try {
    const lead = await leadService.assignLead(
      req.params.id,
      req.user.companyId,
      req.body.assignedToId || req.body.assignedUserId,
      req.user.id,
      req.body.reason
    );

    res.status(200).json({
      success: true,
      message: "Lead assigned successfully",
      data: lead,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteLead = async (req, res, next) => {
  try {
    const result = await leadService.deleteLead(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

exports.getLeadActivities = async (req, res, next) => {
  try {
    const activities = await leadService.getLeadActivities(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: activities,
    });
  } catch (error) {
    next(error);
  }
};

exports.importLeads = async (req, res, next) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: "Please upload an Excel (.xlsx, .xls) or CSV file.",
      });
    }

    const workbook = xlsx.read(req.file.buffer, { type: "buffer" });
    const firstSheet = workbook.SheetNames[0];
    if (!firstSheet) {
      return res.status(400).json({
        success: false,
        message: "The uploaded spreadsheet has no sheets.",
      });
    }

    const rows = xlsx.utils.sheet_to_json(workbook.Sheets[firstSheet], {
      defval: "",
    });

    const result = await leadService.importLeads(
      req.user.companyId,
      req.user.id,
      rows
    );

    res.status(201).json({
      success: true,
      message: `${result.importedCount} lead${result.importedCount === 1 ? "" : "s"} imported successfully.`,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.createLeadActivity = async (req, res, next) => {
  try {
    const activity = await leadService.createLeadActivity(
      req.params.id,
      req.user.companyId,
      req.user.id,
      req.body
    );

    res.status(201).json({
      success: true,
      message: "Interaction logged successfully",
      data: activity,
    });
  } catch (error) {
    next(error);
  }
};