import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiOkResponse, ApiConflictResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { Public } from '@/common/decorators';
import { RegisterDto, LoginDto, RefreshTokenDto } from './dto';

@ApiTags('Authentication')
@Controller('api/v1/auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Register a new user' })
  @ApiOkResponse({
    description: 'User registered successfully',
    schema: {
      example: {
        success: true,
        data: {
          user: {
            id: 'user-id',
            email: 'user@example.com',
            firstName: 'John',
            lastName: 'Doe',
            createdAt: '2024-01-01T00:00:00Z',
          },
          message: 'Registration successful. Please verify your email.',
        },
      },
    },
  })
  @ApiConflictResponse({ description: 'User already exists' })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  @ApiOkResponse({
    description: 'Login successful',
    schema: {
      example: {
        success: true,
        data: {
          accessToken: 'jwt-token',
          refreshToken: 'uuid-token',
          user: {
            id: 'user-id',
            email: 'user@example.com',
            firstName: 'John',
            lastName: 'Doe',
          },
        },
      },
    },
  })
  async login(@Body() dto: LoginDto, @Req() req: any) {
    const ipAddress = req.ip;
    const userAgent = req.get('user-agent');
    return this.authService.login(dto, ipAddress, userAgent);
  }

  @Post('refresh-token')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  async refreshToken(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto);
  }

  @Post('logout')
  @UseGuards(AuthGuard('jwt'))
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout user' })
  async logout(@Req() req: any) {
    return this.authService.logout(req.headers.authorization?.split(' ')[1]);
  }
}
