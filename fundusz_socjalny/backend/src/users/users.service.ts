import { Injectable, NotFoundException,ConflictException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository,  QueryFailedError, IsNull } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto.js';
import { User } from './entities/user.entity.js';
import { AccountInvitation } from './entities/account_invitation.entity.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { randomBytes, createHash } from 'node:crypto';
import * as argon2 from 'argon2';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,

        @InjectRepository(AccountInvitation)
        private readonly invitationRepository: Repository<AccountInvitation>,
    ) {}

    private generateInvitationToken(): {
    token: string;
    tokenHash: string;
    } {
    const token = randomBytes(32).toString('hex');

    const tokenHash = createHash('sha256')
        .update(token)
        .digest('hex');

    return {
        token,
        tokenHash,
    };
    }

    async create(createUserDto: CreateUserDto): Promise<User> {
    try {
        const user = this.userRepository.create(createUserDto);
        return await this.userRepository.save(user);
    } catch (error) {
        if (
            error instanceof QueryFailedError &&
            (error.driverError as { code?: string }).code === 'ER_DUP_ENTRY'
        ) {
            throw new ConflictException(
                'Użytkownik o podanej nazwie lub adresie e-mail już istnieje.',
            );
        }

        throw error;
    }
}

async findAll(): Promise<User[]> {
    return await this.userRepository.find();
}

async findOne(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
        where: { userId: id },
    });

    if (!user) {
        throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
}

async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);
    Object.assign(user, updateUserDto);
    return await this.userRepository.save(user);
}

async remove(id: string): Promise<void> {
    const user = await this.findOne(id);
    await this.userRepository.remove(user);
}

private async getUserForInvitation(userId: string): Promise<User> {
    const user = await this.findOne(userId);

    if (!user.isActive) {
        throw new ConflictException(
            'Nie można wystawić zaproszenia dla nieaktywnego konta.',
        );
    }

    if (user.isActivated) {
        throw new ConflictException(
            'To konto zostało już aktywowane.',
        );
    }

    return user;
}

async createInvitation(
    userId: string,
    invitedBy: string | null,
) {
    return this.invitationRepository.manager.transaction(
        async (manager) => {
            const userRepository = manager.getRepository(User);
            const invitationRepository =
                manager.getRepository(AccountInvitation);

            const user = await userRepository.findOne({
                where: { userId },
                lock: { mode: 'pessimistic_write' },
            });

            if (!user) {
                throw new NotFoundException(
                    `User with ID ${userId} not found`,
                );
            }

            if (!user.isActive || user.isActivated) {
                throw new ConflictException(
                    'Nie można wystawić zaproszenia dla tego konta.',
                );
            }

            const now = new Date();

            // Unieważnienie poprzednich zaproszeń
            await invitationRepository.update(
                {
                    userId,
                    usedAt: IsNull(),
                    revokedAt: IsNull(),
                },
                {
                    revokedAt: now,
                },
            );

            // Wygenerowanie nowego tokenu
            const { token, tokenHash } =
                this.generateInvitationToken();

            // Zaproszenie ważne przez 7 dni
            const expiresAt = new Date(
                now.getTime() + 7 * 24 * 60 * 60 * 1000,
            );

            const invitation = invitationRepository.create({
                userId,
                tokenHash,
                expiresAt,
                invitedBy,
            });

            const savedInvitation =
                await invitationRepository.save(invitation);

            return {
                invitationId: savedInvitation.invitationId,
                token,
                expiresAt,
            };
        },
    );
}

private async findInvitationByToken(token: string): Promise<AccountInvitation> {
    const tokenHash = createHash('sha256')
        .update(token)
        .digest('hex');

    const invitation = await this.invitationRepository.findOne({
        where: { tokenHash },
    });

    if (!invitation) {
        throw new NotFoundException(
            'Nie znaleziono zaproszenia.',
        );
    }

        if (invitation.usedAt) {
    throw new ConflictException(
        'To zaproszenie zostało już wykorzystane.',
    );
}

if (invitation.revokedAt) {
    throw new ConflictException(
        'To zaproszenie zostało cofnięte.',
    );
}

if (invitation.expiresAt <= new Date()) {
    throw new ConflictException(
        'To zaproszenie wygasło.',
    );
}
    return invitation;
}

private async validateInvitationUser(
    invitation: AccountInvitation,
): Promise<User> {
    const user = await this.userRepository.findOne({
        where: { userId: invitation.userId },
    });

    if (!user) {
        throw new NotFoundException(
            'Konto przypisane do zaproszenia nie istnieje.',
        );
    }

    if (!user.isActive) {
        throw new ConflictException(
            'To konto jest nieaktywne.',
        );
    }

    if (user.isActivated) {
        throw new ConflictException(
            'To konto zostało już aktywowane.',
        );
    }

    return user;
}

async activateAccount(token: string, password: string) {
    // Obliczenie skrótu tokenu
    const tokenHash = createHash('sha256')
        .update(token)
        .digest('hex');

    // Zahashowanie hasła
    const passwordHash = await argon2.hash(password);

    return this.invitationRepository.manager.transaction(
        async (manager) => {
            const invitationRepository =
                manager.getRepository(AccountInvitation);

            const userRepository =
                manager.getRepository(User);

            // Znalezienie i zablokowanie zaproszenia
            const invitation = await invitationRepository.findOne({
                where: { tokenHash },
                lock: { mode: 'pessimistic_write' },
            });

            if (!invitation) {
                throw new NotFoundException(
                    'Nie znaleziono zaproszenia.',
                );
            }

            const now = new Date();

            if (invitation.usedAt) {
                throw new ConflictException(
                    'To zaproszenie zostało już wykorzystane.',
                );
            }

            if (invitation.revokedAt) {
                throw new ConflictException(
                    'To zaproszenie zostało cofnięte.',
                );
            }

            if (invitation.expiresAt <= now) {
                throw new ConflictException(
                    'To zaproszenie wygasło.',
                );
            }

            // Znalezienie i zablokowanie konta
            const user = await userRepository.findOne({
                where: { userId: invitation.userId },
                lock: { mode: 'pessimistic_write' },
            });

            if (!user) {
                throw new NotFoundException(
                    'Konto przypisane do zaproszenia nie istnieje.',
                );
            }

            if (!user.isActive) {
                throw new ConflictException(
                    'To konto jest nieaktywne.',
                );
            }

            if (user.isActivated) {
                throw new ConflictException(
                    'To konto zostało już aktywowane.',
                );
            }

            // Aktywacja konta
            user.passwordHash = passwordHash;
            user.isActivated = true;
            user.activatedAt = now;

            // Oznaczenie zaproszenia jako wykorzystanego
            invitation.usedAt = now;

            await userRepository.save(user);
            await invitationRepository.save(invitation);

            return {
                message: 'Konto zostało pomyślnie aktywowane.',
            };
        },
    );
}

}