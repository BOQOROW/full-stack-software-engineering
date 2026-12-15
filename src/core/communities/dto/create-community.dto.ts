import { IsIn, IsMongoId, IsNotEmpty, IsString } from 'class-validator';

export class CreateCommunityDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  description: string;

  @IsIn(['public', 'private'])
  type: 'public' | 'private';

  @IsMongoId()
  userId: string;
}
