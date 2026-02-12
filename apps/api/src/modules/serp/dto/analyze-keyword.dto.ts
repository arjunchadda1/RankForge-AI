import { IsString } from "class-validator";

export class AnalyzeKeywordDto {
  @IsString()
  keywordId!: string;
}
