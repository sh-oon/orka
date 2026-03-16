import { IsEmail, IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8, { message: '비밀번호는 최소 8자 이상이어야 합니다' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/, {
    message: '비밀번호는 대문자, 소문자, 숫자, 특수문자(@$!%*?&)를 포함해야 합니다',
  })
  password: string;

  @IsString()
  @IsOptional()
  name?: string;
}
