import { IsString, IsUrl } from "class-validator";

export class CreatePortalSessionDto {
  @IsString()
  customerId!: string;

  @IsUrl({ require_tld: false })
  returnUrl!: string;
}
