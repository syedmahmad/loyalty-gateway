/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { CacheInterceptor } from "@nestjs/cache-manager";
import { ExecutionContext, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";

@Injectable()
export class RedisCacheInterceptor extends CacheInterceptor {
  constructor(
    cacheManager: any,
    reflector: Reflector,
    private configService: ConfigService,
  ) {
    super(cacheManager, reflector);
  }

  protected get ttl(): number {
    return this.configService.get<number>("REDIS_TTL") || 43200000; // Default 12 hours
  }

  protected isRequestCacheable(context: ExecutionContext): boolean {
    const http = context.switchToHttp();
    const request = http.getRequest();

    const isPostMethod = request.method === "POST";
    const isGetMethod = request.method === "GET";

    return isGetMethod || isPostMethod;
  }

  trackBy(context: ExecutionContext): string | undefined {
    const request = context.switchToHttp().getRequest();
    const { method, url, body } = request;

    // TODO: will not apply caching on POST
    if (method === "POST") {
      const bodyString =
        body && Object.keys(body).length > 0 ? JSON.stringify(body) : "";
      return `cache:${url}:${method}:${bodyString}`;
    }

    if (method === "GET") {
      return `cache:${url}:${method}`;
    }

    return super.trackBy(context);
  }
}
