
class ApiResponse {
  constructor(
    statusCode,
    data,
    message = "Success"
  ) {
    this.success = statusCode < 400;
    this.statusCode = statusCode;
    this.message = message;
    this.data = data;
  }

  static success(
    res,
    data = null,
    message = "Success",
    statusCode = 200
  ) {
    return res.status(statusCode).json(
      new ApiResponse(statusCode, data, message)
    );
  }

  static created(
    res,
    data = null,
    message = "Resource created successfully"
  ) {
    return ApiResponse.success(res, data, message, 201);
  }

  static noContent(res) {
    return res.status(204).send();
  }
}

module.exports = ApiResponse;
