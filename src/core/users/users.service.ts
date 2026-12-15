import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly model: Model<UserDocument>) {}

  create(dto: CreateUserDto) {
    return this.model.create(dto);
  }

  async findOne(id: string) {
    const user = await this.model.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}
