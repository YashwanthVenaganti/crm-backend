const { body } = require("./common.validator");

const updateAssignmentRuleValidator = [
  body("mode")
    .isIn(["manual", "round_robin"])
    .withMessage("Assignment mode must be 'manual' or 'round_robin'."),
  body("eligibleUserIds")
    .optional()
    .isArray()
    .withMessage("eligibleUserIds must be an array of user IDs."),
  body("eligibleUserIds.*")
    .optional()
    .isUUID()
    .withMessage("Each eligible user ID must be a valid UUID."),
];

module.exports = {
  updateAssignmentRuleValidator,
};
