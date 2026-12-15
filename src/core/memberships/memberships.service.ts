import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Membership, MembershipDocument } from './schemas/membership.schema';

@Injectable()
export class MembershipsService {
  constructor(
    @InjectModel(Membership.name) private readonly model: Model<MembershipDocument>,
  ) {}

  add(userId: string, communityId: string, role: 'admin' | 'member' = 'member') {
    return this.model.create({
      user: new Types.ObjectId(userId),
      community: new Types.ObjectId(communityId),
      role,
    });
  }
}
