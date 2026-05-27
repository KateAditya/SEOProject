import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

export interface UserPreferencesData {
  theme?: 'light' | 'dark' | 'system';
  language?: string;
  timezone?: string;
  dashboardLayout?: 'grid' | 'list' | 'compact';
  defaultWorkspaceId?: string;
  onboardingCompleted?: boolean;
  sidebarCollapsed?: boolean;
  compactMode?: boolean;
  aiPreferences?: {
    model?: string;
    temperature?: number;
    maxTokens?: number;
  };
  emailNotifications?: {
    auditComplete?: boolean;
    workflowUpdates?: boolean;
    billingAlerts?: boolean;
  };
}

@Injectable()
export class UserPreferencesService {
  constructor(private prisma: PrismaService) {}

  async findOrCreate(userId: string, workspaceId?: string) {
    let preferences = await this.prisma.userPreferences.findFirst({
      where: {
        userId,
        ...(workspaceId && { workspaceId }),
      },
    });

    if (!preferences && workspaceId) {
      preferences = await this.prisma.userPreferences.create({
        data: {
          userId,
          workspaceId,
          data: {},
        },
      });
    }

    return preferences;
  }

  async getPreferences(userId: string, workspaceId?: string) {
    const prefs = await this.findOrCreate(userId, workspaceId);

    if (!prefs) {
      throw new NotFoundException('User preferences not found');
    }

    return prefs;
  }

  async updatePreferences(
    userId: string,
    updates: UserPreferencesData,
    workspaceId?: string,
  ) {
    let prefs = await this.findOrCreate(userId, workspaceId);

    if (!prefs && workspaceId) {
      prefs = await this.prisma.userPreferences.create({
        data: {
          userId,
          workspaceId,
          data: updates,
        },
      });
    } else if (prefs) {
      prefs = await this.prisma.userPreferences.update({
        where: { id: prefs.id },
        data: {
          data: {
            ...prefs.data,
            ...updates,
          },
        },
      });
    }

    return prefs;
  }

  async getDashboardConfig(userId: string, workspaceId: string) {
    const prefs = await this.getPreferences(userId, workspaceId);
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        email: true,
        firstName: true,
        lastName: true,
      },
    });

    return {
      user,
      preferences: prefs.data,
      workspace: {
        id: workspaceId,
      },
    };
  }

  async getDefaultWorkspace(userId: string) {
    const userPrefs = await this.prisma.userPreferences.findFirst({
      where: { userId },
      orderBy: { createdAt: 'asc' },
    });

    return (userPrefs?.data as any)?.defaultWorkspaceId;
  }

  async setDefaultWorkspace(userId: string, workspaceId: string) {
    let prefs = await this.prisma.userPreferences.findFirst({
      where: { userId, workspaceId },
    });

    if (!prefs) {
      prefs = await this.prisma.userPreferences.create({
        data: {
          userId,
          workspaceId,
          data: { defaultWorkspaceId: workspaceId },
        },
      });
    } else {
      prefs = await this.prisma.userPreferences.update({
        where: { id: prefs.id },
        data: {
          data: {
            ...prefs.data,
            defaultWorkspaceId: workspaceId,
          },
        },
      });
    }

    return prefs;
  }
}
