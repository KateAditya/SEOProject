import {
  Controller,
  Get,
  Put,
  Post,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CurrentUser } from '@/common/decorators';
import { UpdateUserDto, ChangePasswordDto } from './dto';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('api/v1/users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get user by ID' })
  async getUser(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Put(':id')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Update user profile' })
  async updateUser(
    @Param('id') id: string,
    @CurrentUser() currentUser: any,
    @Body() dto: UpdateUserDto,
  ) {
    // Users can only update their own profile
    if (currentUser.userId !== id) {
      throw new Error('Unauthorized');
    }

    return this.usersService.update(id, dto);
  }

  @Post(':id/change-password')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change user password' })
  async changePassword(
    @Param('id') id: string,
    @CurrentUser() currentUser: any,
    @Body() dto: ChangePasswordDto,
  ) {
    // Users can only change their own password
    if (currentUser.userId !== id) {
      throw new Error('Unauthorized');
    }

    return this.usersService.changePassword(id, dto);
  }

  @Get(':id/organizations')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get user organizations' })
  async getUserOrganizations(@Param('id') id: string) {
    return this.usersService.getUserOrganizations(id);
  }

  @Get(':id/workspaces')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Get user workspaces' })
  async getUserWorkspaces(@Param('id') id: string) {
    return this.usersService.getUserWorkspaces(id);
  }
}
