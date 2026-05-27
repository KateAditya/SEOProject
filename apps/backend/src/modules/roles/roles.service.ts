import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

@Injectable()
export class RolesService {
  constructor(private prisma: PrismaService) {}

  private readonly predefinedRoles = {
    super_admin: {
      name: 'Super Admin',
      description: 'Full system access',
      scope: 'ORGANIZATION',
      permissions: [
        'organization:*',
        'workspace:*',
        'user:*',
        'role:*',
        'audit:*',
        'billing:*',
      ],
    },
    admin: {
      name: 'Admin',
      description: 'Organization administration',
      scope: 'ORGANIZATION',
      permissions: [
        'organization:read',
        'organization:update',
        'workspace:*',
        'user:read',
        'user:invite',
        'role:read',
        'audit:read',
      ],
    },
    manager: {
      name: 'Manager',
      description: 'Workspace management',
      scope: 'WORKSPACE',
      permissions: [
        'workspace:read',
        'workspace:update',
        'workspace:invite_members',
        'workspace:manage_members',
        'audit:read',
        'audit:create',
        'report:read',
      ],
    },
    team_member: {
      name: 'Team Member',
      description: 'Standard team member access',
      scope: 'WORKSPACE',
      permissions: [
        'workspace:read',
        'audit:read',
        'audit:create',
        'report:read',
        'content:write',
      ],
    },
    viewer: {
      name: 'Viewer',
      description: 'Read-only access',
      scope: 'WORKSPACE',
      permissions: [
        'workspace:read',
        'audit:read',
        'report:read',
      ],
    },
  };

  async findAll(scope?: string) {
    return this.prisma.role.findMany({
      where: scope ? { scope } : {},
      include: {
        permissions: true,
      },
    });
  }

  async findOne(roleId: string) {
    const role = await this.prisma.role.findUnique({
      where: { id: roleId },
      include: {
        permissions: true,
      },
    });

    if (!role) {
      throw new NotFoundException(`Role ${roleId} not found`);
    }

    return role;
  }

  async getPermissions(roleId: string) {
    const role = await this.findOne(roleId);
    return role.permissions;
  }

  async getMembers(roleId: string) {
    return this.prisma.userRole.findMany({
      where: { roleId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });
  }

  async seedPredefinedRoles() {
    for (const [key, roleData] of Object.entries(this.predefinedRoles)) {
      const existingRole = await this.prisma.role.findFirst({
        where: { name: roleData.name },
      });

      if (!existingRole) {
        const permissions = await Promise.all(
          roleData.permissions.map((permission) =>
            this.prisma.permission.upsert({
              where: { name: permission },
              update: {},
              create: {
                name: permission,
                description: `Permission: ${permission}`,
              },
            }),
          ),
        );

        await this.prisma.role.create({
          data: {
            name: roleData.name,
            description: roleData.description,
            scope: roleData.scope,
            isBuiltin: true,
            permissions: {
              connect: permissions.map((p) => ({ id: p.id })),
            },
          },
        });
      }
    }
  }
}
