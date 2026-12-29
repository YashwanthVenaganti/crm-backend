const notificationService = require("../services/notification.service");

exports.createNotification = async (req, res, next) => {
  try {
    const notification = await notificationService.createNotification({
      ...req.body,
      companyId: req.user.companyId,
    });

    res.status(201).json({
      success: true,
      message: "Notification created successfully",
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

exports.getUserNotifications = async (req, res, next) => {
  try {
    const result = await notificationService.getUserNotifications(
      req.user.companyId,
      req.user.id,
      req.query
    );

    res.status(200).json({
      success: true,
      data: result.notifications,
      pagination: result.pagination,
      total: result.pagination?.total || 0,
    });
  } catch (error) {
    next(error);
  }
};

exports.getUnreadCount = async (req, res, next) => {
  try {
    const count = await notificationService.getUnreadCount(
      req.user.companyId,
      req.user.id
    );

    res.status(200).json({
      success: true,
      data: { unreadCount: count },
    });
  } catch (error) {
    next(error);
  }
};

exports.markAsRead = async (req, res, next) => {
  try {
    const notification = await notificationService.markAsRead(
      req.params.id,
      req.user.companyId,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Notification marked as read",
      data: notification,
    });
  } catch (error) {
    next(error);
  }
};

exports.markAllAsRead = async (req, res, next) => {
  try {
    const result = await notificationService.markAllAsRead(
      req.user.companyId,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

exports.getNotificationSettings = async (req, res, next) => {
  try {
    const settings = await notificationService.getNotificationSettings(
      req.user.companyId
    );
    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateNotificationSettings = async (req, res, next) => {
  try {
    const settings = await notificationService.updateNotificationSettings(
      req.user.companyId,
      req.body,
      req.user.id
    );
    res.status(200).json({
      success: true,
      message: "Notification settings updated successfully",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

exports.checkReminders = async (req, res, next) => {
  try {
    const result = await notificationService.processScheduledNotificationChecks(
      req.user.companyId
    );
    res.status(200).json({
      success: true,
      message: "Reminder and escalation checks completed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteNotification = async (req, res, next) => {
  try {
    const result = await notificationService.deleteNotification(
      req.params.id,
      req.user.companyId,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};

exports.getNotificationSettings = async (req, res, next) => {
  try {
    const settings = await notificationService.getNotificationSettings(
      req.user.companyId
    );
    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateNotificationSettings = async (req, res, next) => {
  try {
    const settings = await notificationService.updateNotificationSettings(
      req.user.companyId,
      req.body,
      req.user.id
    );
    res.status(200).json({
      success: true,
      message: "Notification settings updated successfully",
      data: settings,
    });
  } catch (error) {
    next(error);
  }
};

exports.checkReminders = async (req, res, next) => {
  try {
    const result = await notificationService.processScheduledNotificationChecks(
      req.user.companyId
    );
    res.status(200).json({
      success: true,
      message: "Reminder and escalation checks completed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};