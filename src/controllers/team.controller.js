const teamService = require("../services/team.service");

exports.createTeam = async (req, res, next) => {
  try {
    const team = await teamService.createTeam({
      ...req.body,
      companyId: req.user.companyId,
    });

    res.status(201).json({
      success: true,
      message: "Team created successfully",
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllTeams = async (req, res, next) => {
  try {
    const result = await teamService.getAllTeams(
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

exports.getTeamById = async (req, res, next) => {
  try {
    const team = await teamService.getTeamById(
      req.params.id,
      req.user.companyId
    );

    res.status(200).json({
      success: true,
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateTeam = async (req, res, next) => {
  try {
    const team = await teamService.updateTeam(
      req.params.id,
      req.user.companyId,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Team updated successfully",
      data: team,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteTeam = async (req, res, next) => {
  try {
    const result = await teamService.deleteTeam(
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