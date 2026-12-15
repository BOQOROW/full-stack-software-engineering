import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { CommunitiesService } from './communities.service';
import { CreateCommunityDto } from './dto/create-community.dto';
import { AddMemberDto } from '../memberships/dto/add-member.dto';
import { ParseObjectIdPipe } from '../../common/pipes/parse-object-id.pipe';

@Controller('communities')
export class CommunitiesController {
  constructor(private readonly communities: CommunitiesService) {}

  @Get()
  findAll(@Query('search') search?: string) {
    return this.communities.findAll(search);
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: string) {
    return this.communities.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateCommunityDto) {
    return this.communities.create(dto);
  }

  @Post(':id/members')
  addMember(@Param('id', ParseObjectIdPipe) id: string, @Body() dto: AddMemberDto) {
    return this.communities.addMember(id, dto.userId);
  }
}
