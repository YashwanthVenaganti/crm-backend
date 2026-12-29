const jwt = require("jsonwebtoken");
const crypto = require("crypto");

const {
  User,
  Session,
  Company,
} = require("../models");

const { USER_STATUS } = require("../constants");
const env = require("../config/env");

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
    }

    let decoded;

    try {
      decoded = jwt.verify(token, env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired authentication token.",
      });
    }

    if (!decoded.userId || !decoded.companyId || !decoded.sessionId) {
      return res.status(401).json({
        success: false,
        message: "Invalid authentication token payload.",
      });
    }

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const session = await Session.findOne({
      where: {
        id: decoded.sessionId,
        userId: decoded.userId,
        tokenHash,
        revokedAt: null,
      },
    });

    if (!session || new Date(session.expiresAt) <= new Date()) {
      return res.status(401).json({
        success: false,
        message: "Session expired. Please log in again.",
      });
    }

    const user = await User.findOne({
      where: {
        id: decoded.userId,
        companyId: decoded.companyId,
        status: USER_STATUS.ACTIVE,
      },
      attributes: { exclude: ["password"] },
      include: [
        {
          model: Company,
          as: "company",
          attributes: ["id", "name", "status"],
        },
      ],
    });

    if (!user || !user.company) {
      return res.status(401).json({
        success: false,
        message: "User account or company is unavailable.",
      });
    }

    if (user.company.status !== "active") {
      return res.status(403).json({
        success: false,
        message: "Company account is inactive.",
      });
    }

    req.user = {
      id: user.id,
      companyId: user.companyId,
      roleId: user.roleId,
      departmentId: user.departmentId,
      teamId: user.teamId,
      email: user.email,
      status: user.status,
    };

    req.session = session;

    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { authenticate };