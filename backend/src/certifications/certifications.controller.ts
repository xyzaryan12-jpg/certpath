import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { CertificationsService } from './certifications.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../users/schemas/user.schema';

@Controller('certifications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CertificationsController {
  constructor(private readonly service: CertificationsService) {}

  @Get()
  findAll(@Request() req) {
    return this.service.findAll(req.user.userId, req.user.role);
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

  @Delete(':id')
  delete(@Param('id') id: string, @Request() req) {
    return this.service.delete(id, req.user.userId, req.user.role);
  }
}

