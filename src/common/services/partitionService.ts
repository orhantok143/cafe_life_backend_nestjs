// partition.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { getMetadataArgsStorage } from 'typeorm';
import { PARTITION_KEY } from '../decorator/partitioned.decorator';

@Injectable()
export class PartitionService {
  private readonly logger = new Logger(PartitionService.name);

  constructor(private readonly dataSource: DataSource) {}

  private getPartitionedEntities() {
    return getMetadataArgsStorage()
      .tables.filter((table) => {
        const hasPartition = Reflect.getMetadata(PARTITION_KEY, table.target);
        console.log(`Entity: ${table.name}, Partitioned: ${hasPartition}`);
        return hasPartition === true;
      })
      .map((table) => ({
        tableName: table.name,
        columns: getMetadataArgsStorage().columns.filter(
          (col) => col.target === table.target,
        ),
      }));
  }

  async initializePartitionTables(): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const partitioned = this.getPartitionedEntities();

      for (const table of partitioned) {
        const tableName = table.tableName;
        if (!tableName) continue;

        const exists = await queryRunner.hasTable(tableName);
        const businessColumn = table.columns.find(
          (col) => col.propertyName === 'businessId',
        );
        if (!businessColumn) continue;

        if (!exists) {
          const primaryCols = table.columns
            .filter((col) => col.options.primary)
            .map((col) => `"${col.propertyName}"`);

          if (!primaryCols.includes(`"businessId"`)) {
            primaryCols.unshift(`"businessId"`);
          }

          const columnDefs = table.columns
            .map(
              (col) =>
                `"${col.propertyName}" ${this.mapType(col.options.type)}`,
            )
            .join(',\n');

          const tableSql = `
  CREATE TABLE IF NOT EXISTS "${table.tableName}" (
    ${columnDefs},
    PRIMARY KEY (${primaryCols.join(', ')})
  ) PARTITION BY LIST ("businessId");
`;
          try {
            await queryRunner.query(tableSql);
          } catch (err) {
            this.logger.error(
              `Failed to create partitioned table: ${tableName}`,
              err,
            );
          }
        } else {
          await this.syncTableColumns(queryRunner, tableName, table.columns);
        }
      }
    } finally {
      await queryRunner.release();
    }
  }

  async createPartitionForBusiness(businessId: string): Promise<void> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      await queryRunner.query(`
  DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'role') THEN
      CREATE TYPE "role" AS ENUM ('ADMIN', 'STAFF', 'MANAGER');
    END IF;
  END$$;
`);

      await queryRunner.query(`
  DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'status') THEN
      CREATE TYPE "status" AS ENUM ('PENDING', 'PAID', 'CANCELLED');
    END IF;
  END$$;
`);

      const partitioned = this.getPartitionedEntities();

      for (const table of partitioned) {
        const partitionName = `${table.tableName}_${businessId.replace(/-/g, '_')}`;
        const exists = await queryRunner.hasTable(partitionName);

        if (!exists) {
          await queryRunner.query(`
            CREATE TABLE IF NOT EXISTS "${partitionName}"
            PARTITION OF "${table.tableName}"
            FOR VALUES IN ('${businessId}');
          `);
          this.logger.log(`Created partition: ${partitionName}`);
        }
      }
    } finally {
      await queryRunner.release();
    }
  }

  private async syncTableColumns(
    queryRunner: any,
    tableName: string,
    columns: any[],
  ) {
    const currentColumns: { column_name: string }[] = await queryRunner.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = '${tableName}';`,
    );
    const currentColNames = currentColumns.map((col) => col.column_name);

    for (const col of columns) {
      if (!currentColNames.includes(col.propertyName.toLowerCase())) {
        const type = this.mapType(col.options.type);
        await queryRunner.query(
          `ALTER TABLE "${tableName}" ADD COLUMN "${col.propertyName}" ${type};`,
        );
        this.logger.log(
          `Added missing column "${col.propertyName}" to table "${tableName}".`,
        );
      }
    }
  }

  private mapType(type: any): string {
    if (typeof type === 'string') return type.toUpperCase();
    if (type === String) return 'TEXT';
    if (type === Number) return 'NUMERIC';
    if (type === Date) return 'TIMESTAMP';
    if (type === Boolean) return 'BOOLEAN';
    if (type === 'uuid') return 'UUID';
    if (typeof type === 'object' && type?.enum) return 'TEXT';
    return 'TEXT'; // fallback
  }
}
