import { IsEmail, IsIn, IsString, Length, Matches, ValidateIf } from 'class-validator';
import { USER_TYPES, UserType } from '../../types/index.js';

export class CreateUserDto {
  @IsString()
  @Length(1, 15)
  public name!: string;

  @IsEmail()
  public email!: string;

  @ValidateIf((user: CreateUserDto) => user.avatarUrl !== undefined)
  @IsString()
  @Matches(/\.(jpg|png)$/i)
  public avatarUrl?: string;

  @IsString()
  @Length(6, 12)
  public password!: string;

  @IsIn(USER_TYPES)
  public type!: UserType;
}
