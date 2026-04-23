import { SetMetadata } from "@nestjs/common";

export const CROSS_SYSTEM_ACCESSIBLE_KEY = "cross-system";

export const CrossSystemAccessible = () =>
  SetMetadata(CROSS_SYSTEM_ACCESSIBLE_KEY, true);
