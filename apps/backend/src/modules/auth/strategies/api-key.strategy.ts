import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-custom';
import { AuthService } from '../auth.service';

@Injectable()
export class ApiKeyStrategy extends PassportStrategy(Strategy, 'api-key') {
  constructor(private authService: AuthService) {
    super();
  }

  async validate(req: any) {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
      return false;
    }

    const validated = await this.authService.validateApiKey(apiKey);
    return validated;
  }
}
