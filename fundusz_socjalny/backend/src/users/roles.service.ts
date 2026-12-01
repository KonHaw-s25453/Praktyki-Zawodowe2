import { Injectable, NotFoundException,ConflictException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository,  QueryFailedError } from 'typeorm';
import { CreateRoleDto } from './dto/create-role.dto.js';
import { Role } from './entities/role.entity.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';


@Injectable()
export class RolesService {
    constructor(
        @InjectRepository(Role)
        private readonly roleRepository: Repository<Role>,
    ) {}

async create(createRoleDto: CreateRoleDto): Promise<Role> {
    try {
        const role = this.roleRepository.create(createRoleDto);
        return await this.roleRepository.save(role);
    } catch (error) {
        if (
            error instanceof QueryFailedError &&
            (error.driverError as { code?: string }).code === 'ER_DUP_ENTRY'
        ) {
            throw new ConflictException(
                'Rola o podanym kodzie już istnieje.',
            );
        }

        throw error;
    }
}

async findAll(): Promise<Role[]> {
    return await this.roleRepository.find();
}

async findOne(id: string): Promise<Role> {
    const role = await this.roleRepository.findOne({
        where: { roleId: id },
    });

    if (!role) {
        throw new NotFoundException(`Role with ID ${id} not found`);
    }

    return role;
}

async update(id: string, updateRoleDto: UpdateRoleDto): Promise<Role> {
    const role = await this.findOne(id);
    Object.assign(role, updateRoleDto);

    try {
        return await this.roleRepository.save(role);
    } catch (error) {
        if (
            error instanceof QueryFailedError &&
            (error.driverError as { code?: string }).code === 'ER_DUP_ENTRY'
        ) {
            throw new ConflictException(
                'Rola o podanym kodzie już istnieje.',
            );
        }
        throw error;
    }
}

async remove(id: string): Promise<void> {
    const role = await this.findOne(id);

    try {
        await this.roleRepository.remove(role);
    } catch (error) {
        if (
            error instanceof QueryFailedError &&
            (error.driverError as { code?: string }).code === 'ER_ROW_IS_REFERENCED_2'
        ) {
            throw new ConflictException(
                'Nie można usunąć roli, ponieważ jest przypisana do użytkowników.',
            );
        }
        throw error;
    }
}

}