import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class FeatureFlagsService {
  constructor(private prisma: PrismaService) {}

  private readonly defaultFlags = {
    ai_content_generation: {
      key: 'ai_content_generation',
      name: 'AI Content Generation',
      description: 'Enable AI-powered content generation',
      enabled: true,
      minPlan: 'PRO',
    },
    advanced_analytics: {
      key: 'advanced_analytics',
      name: 'Advanced Analytics',
      description: 'Enable advanced analytics features',
      enabled: true,
      minPlan: 'BUSINESS',
    },
    custom_integrations: {
      key: 'custom_integrations',
      name: 'Custom Integrations',
      description: 'Enable custom integrations',
      enabled: true,
      minPlan: 'ENTERPRISE',
    },
    white_label: {
      key: 'white_label',
      name: 'White Label',
      description: 'Enable white label support',
      enabled: true,
      minPlan: 'ENTERPRISE',
    },
    sso_saml: {
      key: 'sso_saml',
      name: 'SSO SAML',
      description: 'Enable SAML single sign-on',
      enabled: true,
      minPlan: 'ENTERPRISE',
    },
  };

  async findAll() {
    return this.prisma.featureFlag.findMany();
  }

  async findOne(flagId: string) {
    const flag = await this.prisma.featureFlag.findUnique({
      where: { id: flagId },
    });

    if (!flag) {
      throw new NotFoundException(`Feature flag ${flagId} not found`);
    }

    return flag;
  }

  async isEnabled(flagKey: string, userId?: string, workspaceId?: string): Promise<boolean> {
    const flag = await this.prisma.featureFlag.findFirst({
      where: { key: flagKey },
    });

    if (!flag) {
      return false;
    }

    if (!flag.enabled) {
      return false;
    }

    // Check user-specific overrides
    if (userId) {
      const userFlag = await this.prisma.featureFlag.findFirst({
        where: {
          key: flagKey,
          users: {
            some: {
              id: userId,
            },
          },
        },
      });

      if (userFlag) {
        return userFlag.enabled;
      }
    }

    return true;
  }

  async evaluateFlag(flagKey: string, userId?: string, workspaceId?: string) {
    const enabled = await this.isEnabled(flagKey, userId, workspaceId);

    return {
      key: flagKey,
      enabled,
      evaluatedAt: new Date(),
    };
  }

  async seedDefaultFlags() {
    for (const [key, flagData] of Object.entries(this.defaultFlags)) {
      const existing = await this.prisma.featureFlag.findFirst({
        where: { key: flagData.key },
      });

      if (!existing) {
        await this.prisma.featureFlag.create({
          data: {
            key: flagData.key,
            name: flagData.name,
            description: flagData.description,
            enabled: flagData.enabled,
            minPlan: flagData.minPlan,
          },
        });
      }
    }
  }
}
