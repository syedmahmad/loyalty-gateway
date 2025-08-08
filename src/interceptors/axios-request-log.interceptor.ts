import { Injectable, OnModuleInit } from "@nestjs/common";
import { HttpService } from "@nestjs/axios";
import { ConfigService } from "@nestjs/config";

/**
 * Interceptor for logging all outgoing HTTP requests made via Axios
 * Captures request details, response data, and timing information
 * Complements the RequestLogMiddleware by tracking external API calls
 */
@Injectable()
export class AxiosLoggerInterceptor implements OnModuleInit {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Sets up Axios interceptors when the module initializes
   * Configures both request and response interceptors to capture the full HTTP lifecycle
   */
  onModuleInit() {
    const axios = this.httpService.axiosRef;

    /**
     * Request interceptor - captures outgoing request details
     * Creates an initial log entry with request information
     * Attaches log ID to the request config for later correlation
     */
    axios.interceptors.request.use((config) => {
      try {
        console.log("//////////////////////////");
        console.log("//////////////////////////");
        console.log("//////////////////////////");
        if (config.headers && typeof config.headers.set === "function") {
          config.headers.set(
            "referer",
            this.configService.get("APPLICATION_REFERER_URL"),
          );
        }
      } catch (err) {
        console.error("Failed to create request log", err);
      }
      return config;
    });
  }
}
