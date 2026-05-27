import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import {
  CreateWorkspaceDto,
  UpdateWorkspaceDto,
  InviteMemberDto,
} from './dto';

@Injectable()
export class WorkspacesService {
  constructor(private prisma: PrismaService) {}

  async create(organizationId: string, userId: string, dto: CreateWorkspaceDto) {
    // Verify user is org member
    const orgMember = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
    });

    if (!orgMember) {
      throw new ForbiddenException('Not an organization member');
    }

    // Check if workspace slug is unique within organization
    const existing = await this.prisma.workspace.findFirst({
      where: {
        organizationId,
        slug: dto.slug,
      },
    });

    if (existing) {
      throw new ConflictException('Workspace slug already exists in this organization');
    }

    // Create workspace
    const workspace = await this.prisma.workspace.create({
      data: {
        organizationId,
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
      },
    });

    // Add creator as owner
    await this.prisma.workspaceMember.create({
      data: {
        workspaceId: workspace.id,
        userId,
        role: 'owner',
      },
    });

    return workspace;
  }

  async findOne(id: string) {
    const workspace = await this.prisma.workspace.findUnique({
      where: { id },
    });

    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }

    return workspace;
  }

  async update(id: string, userId: string, dto: UpdateWorkspaceDto) {
    // Verify user is workspace owner/admin
    const member = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: id,
          userId,
        },
      },
    });

    if (!member || !['owner', 'admin'].includes(member.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    const updated = await this.prisma.workspace.update({
      where: { id },
      data: {
        name: dto.name ?? undefined,
        description: dto.description ?? undefined,
        icon: dto.icon ?? undefined,
      },
    });

    return updated;
  }

  async listOrganizationWorkspaces(organizationId: string, userId: string) {
    // Verify user is org member
    const orgMember = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId,
          userId,
        },
      },
    });

    if (!orgMember) {
      throw new ForbiddenException('Not an organization member');
    }

    const workspaces = await this.prisma.workspace.findMany({
      where: { organizationId },
    });

    return workspaces;
  }

  async getMembers(id: string, userId: string) {
    // Verify user is member
    const member = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: id,
          userId,
        },
      },
    });

    if (!member) {
      throw new ForbiddenException('Not a member of this workspace');
    }

    const members = await this.prisma.workspaceMember.findMany({
      where: { workspaceId: id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            avatar: true,
          },
        },
      },
    });

    return members.map((m) => ({
      user: m.user,
      role: m.role,
      joinedAt: m.joinedAt,
    }));
  }

  async inviteMember(id: string, userId: string, dto: InviteMemberDto) {
    // Verify user is owner/admin
    const member = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: id,
          userId,
        },
      },
    });

    if (!member || !['owner', 'admin'].includes(member.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    // Check if user is already a member
    const existingMember = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: id,
          userId: dto.userId,
        },
      },
    });

    if (existingMember) {
      throw new ConflictException('User is already a member');
    }

    // Add member
    const newMember = await this.prisma.workspaceMember.create({
      data: {
        workspaceId: id,
        userId: dto.userId,
        role: dto.role || 'member',
        invitedBy: userId,
        invitedAt: new Date(),
      },
    });

    return newMember;
  }

  async getQuotas(id: string, userId: string) {
    // Verify user is member
    const member = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: id,
          userId,
        },
      },
    });

    if (!member) {
      throw new ForbiddenException('Not a member of this workspace');
    }

    const workspace = await this.prisma.workspace.findUnique({
      where: { id },
      select: {
        aiQuotaLimit: true,
        aiQuotaUsed: true,
        aiQuotaResetDate: true,
      },
    });

    return {
      aiQuota: {
        limit: workspace?.aiQuotaLimit || 0,
        used: workspace?.aiQuotaUsed || 0,
        remaining: (workspace?.aiQuotaLimit || 0) - (workspace?.aiQuotaUsed || 0),
        resetDate: workspace?.aiQuotaResetDate,
      },
    };
  }
}
