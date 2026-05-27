import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    super({
      log: [
        { emit: 'stdout', level: 'error' },
        { emit: 'stdout', level: 'warn' },
      ],
    });
  }

  async onModuleInit() {
    await this.$connect();
    console.log('✓ Prisma connected to database');
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }

  // Utility method for scoped workspace queries
  getWorkspaceQuery(workspaceId: string) {
    return {
      workspaceId,
    };
  }
}
