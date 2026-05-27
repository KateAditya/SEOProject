import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from '../../../common/prisma/prisma.service';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermission = this.reflector.get<string>(
      'requiredPermission',
      context.getHandler(),
    );

    if (!requiredPermission) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const workspaceId = request.params.workspaceId;

    if (!user || !workspaceId) {
      throw new ForbiddenException('Missing required context');
    }

    // Get user roles in workspace
    const userRoles = await this.prisma.userRole.findMany({
      where: {
        userId: user.id,
        workspaceId,
      },
      include: {
        role: {
          include: {
            permissions: true,
          },
        },
      },
    });

    // Check if any role has the required permission
    const hasPermission = userRoles.some((ur) =>
      ur.role.permissions.some((p) => {
        // Handle wildcard permissions
        if (p.name === '*' || p.name === `${requiredPermission.split(':')[0]}:*`) {
          return true;
        }
        return p.name === requiredPermission;
      }),
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        `Missing permission: ${requiredPermission}`,
      );
    }

    return true;
  }
}
