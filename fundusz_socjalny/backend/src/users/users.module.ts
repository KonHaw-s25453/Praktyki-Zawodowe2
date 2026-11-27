import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller.js';
import { RolesController } from './roles.controller.js';
import { RolesService } from './roles.service.js';
import { UsersService } from './users.service.js';
import { User } from './entities/user.entity.js';
import { Role } from './entities/role.entity.js';
import { UserRole } from './entities/user-roles.entity.js';
import { AccountInvitation } from './entities/account_invitation.entity.js';

@Module({
    imports: [
        TypeOrmModule.forFeature([
            User,
            Role,
            UserRole,
            AccountInvitation,
        ]),
    ],
    controllers: [UsersController, RolesController],
    providers: [UsersService, RolesService],
})
export class UsersModule {}