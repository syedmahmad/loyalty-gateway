import { MiddlewareConsumer, Module, RequestMethod } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { CouponsModule } from "./modules/petromin_it/coupons/coupons.module";
import { GogomotorsCouponsModule } from "./modules/gogo_motors/coupons/coupons.module";
import { CustomersModule } from "./modules/petromin_it/customers/customers.module";
import { CampaignsModule } from "./modules/campaigns/campaigns.module";
import { PointsModule } from "./modules/points/points.module";
import { IntegrationsModule } from "./modules/integrations/integrations.module";
import { TiersModule } from "./modules/petromin_it/tiers/tiers.module";
import { TenantMiddleware } from "./middleware/tenant.middleware";
import { CrossSystemMiddleware } from "./middleware/cross-system.middleware";
import { BusinessUnitService } from "src/modules/business_unit/business_unit/business_unit.service";
import { BusinessUnitModule } from "./modules/business_unit/business_unit.module";
import { ScheduleModule } from "@nestjs/schedule";
import { TypeOrmModule } from "@nestjs/typeorm";
import { QrCodesModule } from "./qr_codes/qr_codes.module";
import { QrCodesController } from "./qr_codes/qr_codes/qr_codes.controller";
import { QrCodesService } from "./qr_codes/qr_codes/qr_codes.service";
import { RulesModule } from "./modules/rules/rules.module";
import { GatewayLoggerMiddleware } from "./middleware/gateway-logger.middleware";
import { decrypt } from "./utils/decrypt";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { APP_GUARD } from "@nestjs/core";
import { AxiosLoggerInterceptor } from "src/interceptors/axios-request-log.interceptor";
import { HttpModule } from "@nestjs/axios";
import { LoyaltyModule } from "./modules/petromin_it/loyalty/loyalty.module";
import { GvrLoyaltyModule } from "./modules/gvrLoyalty/gvr-loyalty.module";
import { AuthModule } from "src/modules/petromin_it/auth/auth.module";
import { CustomerProfileModule } from "./modules/petromin_it/profile/profile.module";
import { BannerModule } from "./modules/petromin_it/banner/banner.module";
import { RuleModule } from "./modules/petromin_it/rule/rule.module";
import { BurningModule } from "./modules/petromin_it/burning/burning.module";
import { HomeModule } from "./modules/petromin_it/home/home.module";
import { VehicleModule } from "src/modules/petromin_it/vehicles/vehicles.module";
import { PreferencesModule } from "./modules/petromin_it/preferences/preferences.module";
import { NotificationsModule } from "./modules/petromin_it/notifications/notifications.module";
import { WorkstationsModule } from "./modules/petromin_it/workstations/workstations.module";
import { OffersModule } from "./modules/petromin_it/offers/offers.module";
import { ProductsModule } from "./modules/petromin_it/products/products.module";
import { ServicesModule } from "./modules/petromin_it/services/services.module";
import { LeadModule } from "./modules/petromin_it/lead/lead.module";
import { SparepartModule } from "./modules/petromin_it/sparepart/sparepart.module";
import { CacheModuleConfig } from "src/config/cache.module.config";

@Module({
  /**
   * Throttling and Rate Limiting Configuration:
   *
   * The API uses the @nestjs/throttler module to apply global rate limiting.
   *
   * - Each client (by default, per IP address) is allowed a maximum of 30 requests
   *   within a 30-second window (ttl: 30000 ms, limit: 30).
   * - If a client exceeds this limit, further requests will be rejected with a 429 Too Many Requests error
   *   until the window resets.
   * - This helps protect the API from abuse and accidental overload.
   */
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 30000, // 30 seconds time window
          limit: 1000, // Max 1000 requests per window per client
        },
      ],
    }),
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      inject: [],
      useFactory: async () => {
        const host = await decrypt(process.env.DB_HOST || "");
        const port = parseInt(await decrypt(process.env.DB_PORT || ""), 10);
        const username = await decrypt(process.env.DB_USERNAME || "");
        const password = await decrypt(process.env.DB_PASSWORD || "");
        const database = await decrypt(process.env.DB_NAME || "");

        return {
          type: "mysql",
          host,
          port,
          username,
          password,
          database,
          autoLoadEntities: true,
          synchronize: true,
        };
      },
    }),

    CouponsModule,
    HttpModule,
    CustomersModule,
    AuthModule,
    CampaignsModule,
    RulesModule,
    PointsModule,
    IntegrationsModule,
    TiersModule,
    BusinessUnitModule,
    QrCodesModule,
    LoyaltyModule,
    CustomerProfileModule,
    // WalletCronModule,
    GvrLoyaltyModule,
    BurningModule,
    BannerModule,
    RuleModule,
    HomeModule,
    VehicleModule,
    PreferencesModule,
    NotificationsModule,
    WorkstationsModule,
    OffersModule,
    GogomotorsCouponsModule,
    ProductsModule,
    ServicesModule,
    LeadModule,
    SparepartModule,
    CacheModuleConfig,
  ],
  controllers: [AppController, QrCodesController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    AppService,
    BusinessUnitService,
    AxiosLoggerInterceptor,
    QrCodesService,
    GatewayLoggerMiddleware,
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(TenantMiddleware)
      .exclude(
        {
          path: "qrcodes/qr/:shortid",
          method: RequestMethod.ALL,
        },
        {
          path: "auth/(.*)", // 👈 exclude all auth routes (send-otp, verify, refresh, etc.)
          method: RequestMethod.ALL,
        },
        {
          path: "home",
          method: RequestMethod.ALL,
        },
        {
          path: "/customer/PE/invoices",
          method: RequestMethod.POST,
        },
        {
          path: "/customer/:uuid",
          method: RequestMethod.GET,
        },
        {
          path: "/customer/reward-history",
          method: RequestMethod.POST,
        },
        {
          path: "/",
          method: RequestMethod.ALL,
        },
        {
          path: "loyalty/programs",
          method: RequestMethod.GET,
        },
        {
          path: "loyalty/redemption-info",
          method: RequestMethod.GET,
        },
        {
          path: "loyalty/request-transaction",
          method: RequestMethod.POST,
        },
        {
          path: "loyalty/confirm-transaction",
          method: RequestMethod.POST,
        },
        {
          path: "loyalty/refund",
          method: RequestMethod.POST,
        },
      )
      .forRoutes("*");

    consumer.apply(CrossSystemMiddleware).forRoutes({
      path: "customer/reward-history",
      method: RequestMethod.POST,
    });

    consumer.apply(GatewayLoggerMiddleware).forRoutes("*");
  }
}
