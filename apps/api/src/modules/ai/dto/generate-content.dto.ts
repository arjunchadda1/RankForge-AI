import { IsString } from "class-validator";

export class GenerateContentDto {
  @IsString()
  keywordId!: string;
}
