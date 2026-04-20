import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from "@nestjs/common";
import { Request, Response } from "express";

/**
 * Global filter — only normalises responses for /v1/ routes.
 * All other routes fall through with the standard NestJS format so existing
 * behaviour is completely unchanged.
 *
 * Handles exceptions thrown in middleware (e.g. TenantMiddleware) where
 * controller-scoped filters cannot reach.
 */
@Catch(HttpException)
export class V1HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();
    const raw = exception.getResponse() as any;

    if (!request.originalUrl.startsWith("/v1/")) {
      // Non-v1 route — preserve existing NestJS format exactly
      response
        .status(status)
        .json(
          typeof raw === "object" && raw !== null
            ? raw
            : { statusCode: status, message: raw },
        );
      return;
    }

    // v1 route — symmetric format
    let message: string;
    let errors: string[];

    if (typeof raw === "object" && raw !== null) {
      const msg = raw.message;

      if (Array.isArray(msg)) {
        const isFieldGrouped =
          msg.length > 0 && typeof msg[0] === "object" && "errors" in msg[0];

        if (isFieldGrouped) {
          message = "Validation failed";
          errors = (msg as { field: string; errors: string[] }[]).flatMap(
            (f) => f.errors,
          );
        } else {
          message = "Validation failed";
          errors = msg.map(String);
        }
      } else if (raw.success === false) {
        message = String(msg ?? "An error occurred");
        errors = Array.isArray(raw.errors)
          ? raw.errors
          : [String(raw.errors ?? message)];
      } else {
        message = String(msg ?? "An error occurred");
        errors = [message];
      }
    } else {
      message = String(raw ?? "An error occurred");
      errors = [message];
    }

    response.status(status).json({
      success: false,
      message,
      result: null,
      errors,
    });
  }
}
