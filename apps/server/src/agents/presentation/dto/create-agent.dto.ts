import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class CreateSkillDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  examples?: string[];
}

export class CreateAgentDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  url?: string;

  @IsString()
  @IsOptional()
  version?: string;

  @IsString()
  @IsOptional()
  documentationUrl?: string;

  @IsString()
  @IsOptional()
  providerOrg?: string;

  @IsString()
  @IsOptional()
  providerUrl?: string;

  @IsBoolean()
  @IsOptional()
  streaming?: boolean;

  @IsBoolean()
  @IsOptional()
  pushNotifications?: boolean;

  @IsBoolean()
  @IsOptional()
  stateTransitionHistory?: boolean;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  defaultInputModes?: string[];

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  defaultOutputModes?: string[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateSkillDto)
  @IsOptional()
  skills?: CreateSkillDto[];

  @IsString()
  @IsOptional()
  systemPrompt?: string;
}
