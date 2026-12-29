const enforceCompany = (req, res, next) => {
  if (!req.user || !req.user.companyId) {
    return res.status(401).json({
      success: false,
      message: "Authenticated company context is required.",
    });
  }

  const companyId = req.user.companyId;

  // Never accept company ownership from the request body.
  if (req.body && req.body.companyId) {
    if (req.body.companyId !== companyId) {
      return res.status(403).json({
        success: false,
        message: "You cannot access another company's data.",
      });
    }

    delete req.body.companyId;
  }

  // Use the authenticated user's company as the source of truth.
  req.companyId = companyId;

  next();
};

module.exports = { enforceCompany };