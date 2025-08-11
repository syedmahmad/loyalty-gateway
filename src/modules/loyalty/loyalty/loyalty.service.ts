import { Injectable } from "@nestjs/common";
import { EarnLoyaltyDto } from "../dto/earn-loyalty.dto";
import { BurnLoyaltyDto } from "src/modules/loyalty/dto/burn-loyalty.dto";

@Injectable()
export class LoyaltyService {
  async earn(earnLoyaltyDto: EarnLoyaltyDto) {
    // TODO: Implement API call logic as in other modules
    return { message: "Earn logic to be implemented", data: earnLoyaltyDto };
  }

  async burn(burnLoyaltyDto: BurnLoyaltyDto) {
    // TODO: Implement API call logic as in other modules
    return { message: "Burn logic to be implemented", data: burnLoyaltyDto };
  }
}
