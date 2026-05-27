import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  UseGuards,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { CurrentUser } from '@/common/decorators';
import { CreateOrganizationDto, UpdateOrganizationDto, InviteMemberDto } from './dto';

@ApiTags('Organizations')
@ApiBearerAuth()
@Controller('api/v1/organizations')
export class OrganizationsController {
  constructor(private organizationsService: OrganizationsService) {}

  @Post()
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create organization' })
  async create(
    @CurrentUser() user: any,
    @Body() dto: CreateOrganizationDto,
  ) {
    return this.organizationsService.create(user.userId, dto);
  }

  @Get()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'List user organizations' })
  async listUserOrganizations(@CurrentUser() user: any) {
    return this.organizationsService.listUserOrganizations(user.userId);
  }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get organization' })
  async findOne(@Param('id') id: string) {
    return this.organizationsService.findOne(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Update organization' })
  async update(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() dto: UpdateOrganizationDto,
  ) {
    return this.organizationsService.update(id, user.userId, dto);
  }

  @Get(':id/members')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get organization members' })
  async getMembers(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.organizationsService.getMembers(id, user.userId);
  }

  @Post(':id/invite-member')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Invite member to organization' })
  async inviteMember(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @Body() dto: InviteMemberDto,
  ) {
    return this.organizationsService.inviteMember(id, user.userId, dto);
  }

  @Get(':id/workspaces')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get organization workspaces' })
  async getWorkspaces(
    @Param('id') id: string,
    @CurrentUser() user: any,
  ) {
    return this.organizationsService.getWorkspaces(id, user.userId);
  }
}
