import { Injectable, NotFoundException,ConflictException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository,  QueryFailedError } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto.js';
import { User } from './entities/user.entity.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) {}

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

}