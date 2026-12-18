import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { IncomeDeclaration } from './entities/income_declaration.entity.js';
import { CreateIncomeDeclarationDto } from './dto/create-income-declaration.dto.js';
import { UpdateIncomeDeclarationDto } from './dto/update-income-declaration.dto.js';

@Injectable()
export class IncomeDeclarationsService {
  constructor(
    @InjectRepository(IncomeDeclaration)
    private readonly incomeDeclarationRepository: Repository<IncomeDeclaration>,
  ) {}

  async create(createDto: CreateIncomeDeclarationDto) {
    const incomeDeclaration =
      this.incomeDeclarationRepository.create(createDto);

    return this.incomeDeclarationRepository.save(incomeDeclaration);
  }

  async findAll() {
    return this.incomeDeclarationRepository.find();
  }

  async findOne(id: string) {
    const incomeDeclaration = await this.incomeDeclarationRepository.findOneBy({
      incomeDeclarationId: id,
    });

    if (!incomeDeclaration) {
      throw new NotFoundException(
        `Nie znaleziono deklaracji dochodowej o ID ${id}`,
      );
    }

    return incomeDeclaration;
  }

  async update(id: string, updateDto: UpdateIncomeDeclarationDto) {
    await this.incomeDeclarationRepository.update(id, updateDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    const incomeDeclaration = await this.findOne(id);
    return this.incomeDeclarationRepository.remove(incomeDeclaration);
  }

  async findByEmployeeId(employeeId: string) {
    return this.incomeDeclarationRepository.find({
      where: { employeeId },
    });
  }
}
