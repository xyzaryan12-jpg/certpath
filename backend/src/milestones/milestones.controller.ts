import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { MilestonesService } from './milestones.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';

@Controller('milestones')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MilestonesController {
  constructor(private readonly service: MilestonesService) {}

  @Get()
  findAll(@Query('certId') certId: string, @Request() req) {
    return this.service.findAll(req.user.userId, req.user.role, certId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @Request() req) {
    return this.service.findOne(id, req.user.userId, req.user.role);
  }

  @Post()
  create(@Body() body, @Request() req) {
    return this.service.create(body, req.user.userId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body, @Request() req) {
    return this.service.update(id, body, req.user.userId, req.user.role);
  }

  @Patch(':id/toggle')
  toggle(@Param('id') id: string, @Request() req) {
    return this.service.toggle(id, req.user.userId, req.user.role);
  }

  @Delete(':id')
  delete(@Param('id') id: string, @Request() req) {
    return this.service.delete(id, req.user.userId, req.user.role);
  }
}

