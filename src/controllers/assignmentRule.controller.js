const assignmentRuleService = require("../services/assignmentRule.service");

exports.getAssignmentRule = async (req, res, next) => {
  try {
    const rule = await assignmentRuleService.getAssignmentRule(
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: rule,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateAssignmentRule = async (req, res, next) => {
  try {
    const rule = await assignmentRuleService.updateAssignmentRule(
      req.user.companyId,
      req.body,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Assignment rule updated successfully",
      data: rule,
    });
  } catch (error) {
    next(error);
  }
};
