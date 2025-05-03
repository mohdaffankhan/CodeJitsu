class ApiResponse {
    public statusCode: number;
    message: string;
    data?: object;
    success: boolean;

    constructor(statusCode: number, message = "Success", data?: object) {
      this.statusCode = statusCode;
      this.message = message;
      this.data = data ?? {};
      this.success = statusCode < 400;
    }
  }
  
  export { ApiResponse };