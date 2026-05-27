import { IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateWorkspaceQuotasDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  aiUsageQuotaMonthly?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxTeamMembers?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxAudits?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxKeywordProjects?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxWorkflows?: number;
}
