import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class CreateKeywordDto {
  @IsString()
  projectId!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(255)
  value!: string;

  @IsString()
  @IsOptional()
  locale?: string;
}
