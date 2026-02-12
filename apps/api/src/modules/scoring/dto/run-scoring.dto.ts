import { IsOptional, IsString } from "class-validator";

export class RunScoringDto {
  @IsString()
  @IsOptional()
  articleId?: string;

  @IsString()
  @IsOptional()
  keywordId?: string;
}
