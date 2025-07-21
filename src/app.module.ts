/* eslint-disable prettier/prettier */
import { MiddlewareConsumer, Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { CouponsModule } from "./modules/coupons/coupons.module";
import { CustomersModule } from "./modules/customers/customers.module";
import { CampaignsModule } from "./modules/campaigns/campaigns.module";
import { PointsModule } from "./modules/points/points.module";
import { IntegrationsModule } from "./modules/integrations/integrations.module";
import { TiersModule } from "./modules/tiers/tiers.module";
import { TenantMiddleware } from "./middleware/tenant.middleware";
import { BusinessUnitService } from "src/modules/business_unit/business_unit/business_unit.service";
import { BusinessUnitModule } from "./modules/business_unit/business_unit.module";
import { ScheduleModule } from "@nestjs/schedule";
import { TypeOrmModule } from "@nestjs/typeorm";

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: "mysql",
      host: process.env.DB_HOST,
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: true,
    }),
    CouponsModule,
    CustomersModule,
    CampaignsModule,
    PointsModule,
    IntegrationsModule,
    TiersModule,
    BusinessUnitModule,
  ],
  controllers: [AppController],
  providers: [AppService, BusinessUnitService],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(TenantMiddleware).forRoutes("*");
  }
}
