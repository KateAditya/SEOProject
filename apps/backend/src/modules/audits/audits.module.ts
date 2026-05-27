import { Module } from '@nestjs/common';
import { AuditsService } from './services/audits.service';
import { AuditsController } from './controllers/audits.controller';
import { PrismaModule } from '../../common/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [AuditsService],
  controllers: [AuditsController],
  exports: [AuditsService],
})
export class AuditsModule {}
