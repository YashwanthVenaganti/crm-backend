const express = require("express");
const router = express.Router();

const teamController = require("../controllers/team.controller");

const { requirePermission } = require("../middlewares/permission.middleware");
const { validateRequest } = require("../middlewares/validation.middleware");

const {
  createTeamValidator,
  updateTeamValidator,
  teamIdValidator,
  getTeamsValidator,
} = require("../validators/team.validator");

router.post(
  "/",
  requirePermission("teams.create"),
  createTeamValidator,
  validateRequest,
  teamController.createTeam
);

router.get(
  "/",
  requirePermission("teams.view"),
  getTeamsValidator,
  validateRequest,
  teamController.getAllTeams
);

router.get(
  "/:id",
  requirePermission("teams.view"),
  teamIdValidator,
  validateRequest,
  teamController.getTeamById
);

router.put(
  "/:id",
  requirePermission("teams.update"),
  updateTeamValidator,
  validateRequest,
  teamController.updateTeam
);

router.delete(
  "/:id",
  requirePermission("teams.delete"),
  teamIdValidator,
  validateRequest,
  teamController.deleteTeam
);

module.exports = router;
