import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '@/common/prisma/prisma.service';
import { CreateOrganizationDto, UpdateOrganizationDto, InviteMemberDto } from './dto';

@Injectable()
export class OrganizationsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateOrganizationDto) {
    // Check if slug is unique
    const existing = await this.prisma.organization.findUnique({
      where: { slug: dto.slug },
    });

    if (existing) {
      throw new ConflictException('Organization slug already exists');
    }

    // Create organization
    const org = await this.prisma.organization.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description,
        website: dto.website,
      },
    });

    // Add creator as owner
    await this.prisma.organizationMember.create({
      data: {
        organizationId: org.id,
        userId,
        role: 'owner',
      },
    });

    return org;
  }

  async findOne(id: string) {
    const org = await this.prisma.organization.findUnique({
      where: { id },
    });

    if (!org) {
      throw new NotFoundException('Organization not found');
    }

    return org;
  }

  async update(id: string, userId: string, dto: UpdateOrganizationDto) {
    // Verify user is owner/admin
    const member = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: id,
          userId,
        },
      },
    });

    if (!member || !['owner', 'admin'].includes(member.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    const updated = await this.prisma.organization.update({
      where: { id },
      data: {
        name: dto.name ?? undefined,
        description: dto.description ?? undefined,
        website: dto.website ?? undefined,
        logo: dto.logo ?? undefined,
      },
    });

    return updated;
  }

  async listUserOrganizations(userId: string) {
    const memberships = await this.prisma.organizationMember.findMany({
      where: { userId },
      include: {
        organization: true,
      },
    });

    return memberships.map((m) => ({
      ...m.organization,
      role: m.role,
    }));
  }

  async getMembers(id: string, userId: string) {
    // Verify user is member
    const member = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: id,
          userId,
        },
      },
    });

    if (!member) {
      throw new ForbiddenException('Not a member of this organization');
    }

    const members = await this.prisma.organizationMember.findMany({
      where: { organizationId: id },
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
    const member = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: id,
          userId,
        },
      },
    });

    if (!member || !['owner', 'admin'].includes(member.role)) {
      throw new ForbiddenException('Insufficient permissions');
    }

    // Check if user already a member
    const existingMember = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: id,
          userId: dto.userId,
        },
      },
    });

    if (existingMember) {
      throw new ConflictException('User is already a member');
    }

    // Add member
    const newMember = await this.prisma.organizationMember.create({
      data: {
        organizationId: id,
        userId: dto.userId,
        role: dto.role || 'member',
        invitedBy: userId,
        invitedAt: new Date(),
      },
    });

    return newMember;
  }

  async getWorkspaces(id: string, userId: string) {
    // Verify user is member
    const member = await this.prisma.organizationMember.findUnique({
      where: {
        organizationId_userId: {
          organizationId: id,
          userId,
        },
      },
    });

    if (!member) {
      throw new ForbiddenException('Not a member of this organization');
    }

    const workspaces = await this.prisma.workspace.findMany({
      where: { organizationId: id },
    });

    return workspaces;
  }
}
