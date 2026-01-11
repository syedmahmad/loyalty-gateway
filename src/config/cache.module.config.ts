/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { createKeyv } from "@keyv/redis";
import { CacheModule, CacheModuleOptions } from "@nestjs/cache-manager";
import { Global, Logger, Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";

@Global()
@Module({
  imports: [
    CacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      isGlobal: true,
      useFactory: (configService: ConfigService) => {
        const redisUrl = configService.get<string>("REDIS_URL");
        const redisTTL = configService.get<number>("REDIS_TTL");

        if (redisUrl) {
          const logger = new Logger("CacheModule");
          logger.log(
            `Initializing Redis cache with URL: ${redisUrl.replace(/\/\/.*@/, "//*****@")}`,
          );

          const keyvRedis = createKeyv({
            url: redisUrl,
            socket: {
              tls: true,
              rejectUnauthorized: false, // <-- equivalent to redis-cli --tls-insecure
            },
          });

          return {
            stores: [keyvRedis],
            ttl: redisTTL || 43200000,
          };
        } else {
          Logger.warn(
            "REDIS_URL is not defined. Falling back to in-memory cache.",
          );
          return {
            ttl: 300,
            max: 100,
          } as CacheModuleOptions;
        }
      },
    }),
  ],
  exports: [CacheModule],
})
export class CacheModuleConfig {}
