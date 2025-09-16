import { Module } from "@nestjs/common";
import { RuleService } from "./rule/rule.service";
import { RuleController } from "./rule/rule.controller";

@Module({
  controllers: [RuleController],
  providers: [RuleService],
})
export class RuleModule {}
