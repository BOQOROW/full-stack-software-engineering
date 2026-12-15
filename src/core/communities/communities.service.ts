import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Community, CommunityDocument } from './schemas/community.schema';
import { CreateCommunityDto } from './dto/create-community.dto';
import { UsersService } from '../users/users.service';
import { MembershipsService } from '../memberships/memberships.service';

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

@Injectable()
export class CommunitiesService {
  constructor(
    @InjectModel(Community.name) private readonly model: Model<CommunityDocument>,
    private readonly users: UsersService,
    private readonly memberships: MembershipsService,
  ) {}

  findAll(search?: string) {
    return this.model.find(search ? { $text: { $search: search } } : {});
  }

  async findOne(id: string) {
    const community = await this.model.findById(id);
    if (!community) throw new NotFoundException('Community not found');
    return community;
  }

  async create(dto: CreateCommunityDto) {
    await this.users.findOne(dto.userId);
    const community = await this.model.create({
      name: dto.name,
      slug: slugify(dto.name),
      description: dto.description,
      type: dto.type,
      createdBy: new Types.ObjectId(dto.userId),
    });
    try {
      await this.memberships.add(dto.userId, community.id, 'admin');
    } catch (err) {
      await this.model.findByIdAndDelete(community._id);
      throw err;
    }
    return community;
  }

  async addMember(communityId: string, userId: string) {
    await this.findOne(communityId);
    await this.users.findOne(userId);
    return this.memberships.add(userId, communityId, 'member');
  }
}
