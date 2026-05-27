import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { randomBytes } from 'crypto';

@Injectable()
export class ApiKeysService {
  constructor(private prisma: PrismaService) {}

  private generateKey(): string {
    return `rk_${randomBytes(32).toString('hex')}`;
  }

  private hashKey(key: string): string {
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(key).digest('hex');
  }

  async create(userId: string, workspaceId: string, name: string) {
    // Verify user access to workspace
    const member = await this.prisma.workspaceMember.findFirst({
      where: {
        userId,
        workspaceId,
      },
    });

    if (!member) {
      throw new ForbiddenException('No access to workspace');
    }

    const key = this.generateKey();
    const hashedKey = this.hashKey(key);

    const apiKey = await this.prisma.aPIKey.create({
      data: {
        name,
        keyHash: hashedKey,
        userId,
        workspaceId,
        lastUsedAt: null,
      },
    });

    return {
      ...apiKey,
      key, // Return unhashed key only once
    };
  }

  async findAll(userId: string) {
    return this.prisma.aPIKey.findMany({
      where: { userId },
      select: {
        id: true,
        name: true,
        createdAt: true,
        lastUsedAt: true,
        workspace: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findByKey(key: string) {
    const hashedKey = this.hashKey(key);
    
    const apiKey = await this.prisma.aPIKey.findUnique({
      where: { keyHash: hashedKey },
      include: {
        user: true,
        workspace: true,
      },
    });

    if (apiKey) {
      // Update last used timestamp
      await this.prisma.aPIKey.update({
        where: { id: apiKey.id },
        data: { lastUsedAt: new Date() },
      });
    }

    return apiKey;
  }

  async revoke(userId: string, apiKeyId: string) {
    const apiKey = await this.prisma.aPIKey.findUnique({
      where: { id: apiKeyId },
    });

    if (!apiKey || apiKey.userId !== userId) {
      throw new ForbiddenException('Cannot revoke this API key');
    }

    return this.prisma.aPIKey.delete({
      where: { id: apiKeyId },
    });
  }
}
