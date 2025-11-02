import {
  HttpException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Business } from 'src/business/entities/business.entity';
import { MigrationService } from 'src/migration/migration.service';
import { RestaurantTable } from './entities/table.entity';
import { getPartitionRepository } from 'src/common/services/getPartitionRepository';
import { randomUUID } from 'crypto';

@Injectable()
export class TableService {
  constructor(
    @InjectRepository(RestaurantTable)
    private readonly restaurantTableRepository: Repository<RestaurantTable>,

    @InjectRepository(Business)
    private readonly businessRepository: Repository<Business>,
  ) {}

  async createTables(
    businessId: string,
    createTableDto: CreateTableDto,
  ): Promise<RestaurantTable[]> {
    const { region, prefix, quantity } = createTableDto;
    const business = await this.businessRepository.findOneBy({ businessId });
    if (!business) {
      throw new NotFoundException('İşletme bulunamadı');
    }

    const tables: RestaurantTable[] = [];

    for (let i = 1; i <= quantity; i++) {
      const table = new RestaurantTable();
      table.label = `${prefix}-${i}`;
      table.region = region;
      table.businessId = business.businessId;
      table.session = randomUUID();
      tables.push(table);
    }

    return await this.restaurantTableRepository.save(tables);

    // Assuming PartitionQueryService has a save or insert method, otherwise use restaurantTableRepository
  }

  async findAllTable(businessId: string): Promise<RestaurantTable[]> {
    const business = await this.businessRepository.findOneBy({ businessId });
    if (!business) {
      throw new NotFoundException('işletme bulunmadı');
    }
    const tables = await this.restaurantTableRepository.find({
      where: { businessId },
      relations: ['orders'],
    });
    if (!tables) {
      throw new NotFoundException('Masaları getirirken hata oluştu.');
    }
    return tables;
  }

  async findOneTable(param: {
    businessId: string;
    tableId: string;
  }): Promise<RestaurantTable> {
    const { businessId, tableId } = param;
    const business = await this.businessRepository.findOneBy({ businessId });
    if (!business) {
      throw new NotFoundException('işletme bulunmadı');
    }
    const table = await this.restaurantTableRepository.findOne({
      where: { businessId, tableId },
    });
    if (!table) {
      throw new NotFoundException('Masa getirirken hata oluştu.');
    }
    return table;
  }

  async updateTable(
    param: { businessId: string; tableId: string },
    updateTableDto: UpdateTableDto,
  ): Promise<RestaurantTable> {
    const { businessId, tableId } = param;
    const business = await this.businessRepository.findOneBy({ businessId });
    if (!business) {
      throw new NotFoundException('işletme bulunmadı');
    }
    const updatedTable = await this.restaurantTableRepository.findOne({
      where: { businessId, tableId },
    });
    if (!updatedTable) {
      throw new NotFoundException('Güncelleme yaparken hata oluştu.');
    }
    Object.assign(updatedTable, updateTableDto);
    return await this.restaurantTableRepository.save(updatedTable);
  }

  async removeTable(param: {
    businessId: string;
    tableId: string;
  }): Promise<RestaurantTable | null> {
    const { businessId, tableId } = param;
    const business = await this.businessRepository.findOneBy({ businessId });
    if (!business) {
      throw new NotFoundException('işletme bulunmadı');
    }
    const table = await this.findOneTable(param);
    const result = await this.restaurantTableRepository.delete({
      businessId,
      tableId: tableId,
    });

    if (result.affected === 0) {
      throw new HttpException(
        'Masa silerken hata oluştu',
        HttpStatus.NOT_FOUND,
      );
    }
    return table;
  }

  async refreshSession(params: { businessId: string; tableId: string }) {
    const { businessId, tableId } = params;
    const business = await this.businessRepository.findOneBy({ businessId });
    if (!business) {
      throw new NotFoundException('işletme bulunmadı');
    }
    const newSession = randomUUID();
    await this.restaurantTableRepository.update(
      { businessId, tableId },
      { session: newSession },
    );
    return { session: newSession };
  }

  async saveTable(
    params: { businessId: string; tableId: string },
    table: RestaurantTable,
  ): Promise<RestaurantTable> {
    const { businessId, tableId } = params;
    const business = await this.businessRepository.findOneBy({ businessId });
    if (!business) {
      throw new NotFoundException('işletme bulunmadı');
    }
    console.log("table::",table);
    
    const savedTable = await this.restaurantTableRepository.save(table);
    return savedTable;
  }
}
