import { IsOptional, IsString, MaxLength } from "class-validator";

export class StreamPreviewDto {
  @IsString()
  @MaxLength(5000)
  prompt!: string;

  @IsString()
  @IsOptional()
  context?: string;
}
