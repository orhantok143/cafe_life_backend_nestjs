import { DataSource } from 'typeorm';
import { partitionedEntities } from './partitioned-entities';
import { Injectable } from '@nestjs/common';

@Injectable()
export class MigrationService {
  constructor(private readonly datasource: DataSource) {}

  private jsToPgTypeMap: Record<string, string> = {
    String: 'varchar',
    Number: 'integer',
    Boolean: 'boolean',
    Date: 'timestamp without time zone',
    Object: 'jsonb',
    Array: 'jsonb',
    uuid: 'uuid',
    string: 'varchar',
  };

  async syncPartitionWithBaseEntity(
    entity: any,
    table: string,
    businessId: string,
  ) {
    const partitionName = `${table}_${businessId.replace(/-/g, '_')}`;
    const queryRunner = this.datasource.createQueryRunner();

    const baseColumns = this.datasource
      .getMetadata(entity)
      .columns.map((col) => col.databaseName);

    const dbColumnsRes = await queryRunner.query(`
    SELECT column_name FROM information_schema.columns 
    WHERE table_name = '${partitionName}';
  `);
    const dbColumns = dbColumnsRes.map((row) => row.column_name);

    const missingColumns = baseColumns.filter(
      (col) => !dbColumns.includes(col),
    );

    for (const missing of missingColumns) {
      const baseCol = this.datasource
        .getMetadata(entity)
        .columns.find((c) => c.databaseName === missing);

      // Eğer eşleşen kolon bulunamazsa devam etme
      if (!baseCol) {
        console.warn(
          `[!] Column "${missing}" not found in base entity "${table}". Skipping.`,
        );
        continue;
      }
      // Tip ve varsayılan değer al
      const rawType =
        typeof baseCol.type === 'string'
          ? baseCol.type
          : typeof baseCol.type === 'function'
            ? baseCol.type.name
            : String(baseCol.type);

      let type = this.jsToPgTypeMap[rawType] || rawType;

      if (baseCol.enum) {
        type = `"${partitionName}_${baseCol.databaseName}_enum"`;
      }

      const nullable = baseCol.isNullable ? '' : 'NOT NULL';

      let def = '';
      if (baseCol.default !== undefined && baseCol.default !== null) {
        const val =
          typeof baseCol.default === 'function'
            ? baseCol.default()
            : baseCol.default;
        def = `DEFAULT ${typeof val === 'string' ? `'${val}'` : val}`;
      }

      const alterSql = `
      ALTER TABLE "${partitionName}" 
      ADD COLUMN "${missing}" ${type} ${nullable} ${def};
    `;

      try {
        await queryRunner.query(alterSql);
        console.log(
          `[+] Column added to partition: ${partitionName}.${missing}`,
        );
      } catch (err) {
        console.warn(
          `[!] Column add failed: ${partitionName}.${missing} → ${err.message}`,
        );
      }
    }

    await queryRunner.release();
  }

  async createEntityTable(entity: any, table: string, businessId?: string) {
    const queryRunner = this.datasource.createQueryRunner();
    const tableExists = await queryRunner.hasTable(table);
    const metadata = this.datasource.getMetadata(entity);
    const isPartitioned = partitionedEntities.has(entity);

    if (tableExists) {
      const existingColumnsResult = await queryRunner.query(`
    SELECT column_name FROM information_schema.columns
    WHERE table_name = '${table}'
  `);

      const existingColumns = existingColumnsResult.map(
        (row: any) => row.column_name,
      );

      for (const column of metadata.columns) {
        if (!existingColumns.includes(column.databaseName)) {
          const rawType =
            typeof column.type === 'string'
              ? column.type
              : typeof column.type === 'function'
                ? column.type.name
                : String(column.type);

          let type = this.jsToPgTypeMap[rawType] || rawType;

          if (column.enum) {
            type = `"${table}_${column.databaseName}_enum"`;
          }

          const nullable = column.isNullable ? '' : 'NOT NULL';
          const defaultValue = column.default
            ? typeof column.default === 'string'
              ? `DEFAULT '${column.default}'`
              : `DEFAULT ${column.default}`
            : '';

          const alterQuery = `
        ALTER TABLE "${table}"
        ADD COLUMN "${column.databaseName}" ${type} ${nullable} ${defaultValue};
      `;

          await queryRunner.query(alterQuery);
          console.log(`[+] Column added: ${column.databaseName}`);
        }
      }
    }

    // Enum tiplerini oluştur
    for (const column of metadata.columns) {
      if (column.enum) {
        const enumName = `${table}_${column.databaseName}_enum`;
        const enumValues = column.enum.map((v: string) => `'${v}'`).join(', ');
        const createEnumSql = `DO $$ BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = '${enumName}') THEN
            CREATE TYPE "${enumName}" AS ENUM (${enumValues});
          END IF;
        END $$;`;
        await queryRunner.query(createEnumSql);
      }
    }

    if (!tableExists) {
      // Kolon tiplerini hazırla
      const columns = metadata.columns
        .map((column) => {
          let rawType = '';
          if (typeof column.type === 'string') {
            rawType = column.type;
          } else if (typeof column.type === 'function') {
            rawType = column.type.name;
          } else {
            rawType = String(column.type);
          }

          let type = this.jsToPgTypeMap[rawType] || rawType;

          if (column.enum) {
            type = `"${table}_${column.databaseName}_enum"`;
          }

          const nullable = column.isNullable ? '' : 'NOT NULL';

          let def = '';
          if (column.isPrimary && column.generationStrategy === 'uuid') {
            type = 'uuid';
            def = 'DEFAULT uuid_generate_v4()';
          } else if (
            column.isPrimary &&
            column.generationStrategy === 'increment'
          ) {
            type = 'serial';
            def = '';
          } else if (column.default !== undefined && column.default !== null) {
            const defVal =
              typeof column.default === 'function'
                ? column.default()
                : column.default;

            const pgFunctions = [
              'CURRENT_TIMESTAMP',
              'NOW()',
              'uuid_generate_v4()',
            ];

            if (
              typeof defVal === 'string' &&
              pgFunctions.includes(defVal.toUpperCase())
            ) {
              def = `DEFAULT ${defVal}`;
            } else if (
              typeof defVal === 'number' ||
              typeof defVal === 'boolean'
            ) {
              def = `DEFAULT ${defVal}`;
            }
            if (typeof defVal === 'string') {
              const trimmed = defVal.trim();

              if (trimmed.startsWith('[')) {
                // JSON array string — doğru biçimde cast et
                def = `DEFAULT '${JSON.stringify(JSON.parse(trimmed))}'::jsonb`;
              } else if (trimmed.endsWith('::jsonb')) {
                def = `DEFAULT ${trimmed}`;
              } else if (pgFunctions.includes(trimmed.toUpperCase())) {
                def = `DEFAULT ${trimmed}`;
              } else {
                def = `DEFAULT '${trimmed.replace(/'/g, "''")}'`;
              }
            } else if (
              typeof defVal === 'number' ||
              typeof defVal === 'boolean'
            ) {
              def = `DEFAULT ${defVal}`;
            } else {
              def = `DEFAULT '${JSON.stringify(defVal)}'::jsonb`;
            }
          }

          return `"${column.databaseName}" ${type} ${nullable} ${def}`.trim();
        })
        .filter(Boolean)
        .join(',\n  ');

      // Primary key kolonlarını al
      const primaryColumns = metadata.primaryColumns.map(
        (col) => `"${col.databaseName}"`,
      );

      // Partition key varsa ve primary keyde yoksa ekle (örneğin businessId)
      if (isPartitioned && !primaryColumns.includes(`"businessId"`)) {
        primaryColumns.push(`"businessId"`);
      }

      const primaryKeyClause = primaryColumns.length
        ? `,\n  PRIMARY KEY (${primaryColumns.join(', ')})`
        : '';

      const partitionClause = isPartitioned
        ? 'PARTITION BY LIST ("businessId")'
        : '';

      const createTableQuery = `
        CREATE TABLE IF NOT EXISTS "${table}" (
          ${columns}
          ${primaryKeyClause}
        ) ${partitionClause};
      `;

      await queryRunner.query(createTableQuery);
      console.log(`[+] Table created: ${table}`);
    }

    if (isPartitioned && businessId) {
      const partitionName = `${table}_${businessId.replace(/-/g, '_')}`;
      const partitionExists = await queryRunner.hasTable(partitionName);
      if (!partitionExists) {
        const createPartitionQuery = `
          CREATE TABLE IF NOT EXISTS "${partitionName}" PARTITION OF "${table}"
          FOR VALUES IN ('${businessId}');
        `;
        await queryRunner.query(createPartitionQuery);
        console.log(`[+] Partition created: ${partitionName}`);
      }
    }

    await queryRunner.release();

    if (isPartitioned && businessId) {
      await this.syncPartitionWithBaseEntity(entity, table, businessId);
    }
  }

  async createForeignKeys(entity: any, table: string) {
    const queryRunner = this.datasource.createQueryRunner();
    const metadata = this.datasource.getMetadata(entity);

    for (const foreignKey of metadata.foreignKeys) {
      const columnNames = foreignKey.columns
        .map((col) => `"${col.databaseName}"`)
        .join(', ');

      const referencedTable = foreignKey.referencedEntityMetadata.tableName;
      const referencedColumnNames = foreignKey.referencedColumns
        .map((col) => `"${col.databaseName}"`)
        .join(', ');
      const constraintName = `fk_${table}_${referencedTable}_${foreignKey.columns
        .map((col) => col.databaseName)
        .join('_')}`;

      const fkSql = `
      ALTER TABLE "${table}"
      ADD CONSTRAINT "${constraintName}"
      FOREIGN KEY (${columnNames})
      REFERENCES "${referencedTable}" (${referencedColumnNames})
      ON DELETE NO ACTION
      ON UPDATE NO ACTION;
    `;

      const checkConstraintSql = `
      SELECT 1
      FROM information_schema.table_constraints
      WHERE constraint_type = 'FOREIGN KEY'
        AND constraint_name = '${constraintName}';
    `;

      const constraintExists = await queryRunner.query(checkConstraintSql);

      if (constraintExists.length === 0) {
        try {
          await queryRunner.query(fkSql);
          console.log(`[+] FK created: ${constraintName}`);
        } catch (err) {
          console.warn(
            `[!] FK creation failed for ${constraintName}: ${err.message}`,
          );
        }
      } else {
        console.log(`[!] FK already exists: ${constraintName}`);
      }
    }

    await queryRunner.release();
  }

  async migrateAll(entities: any[], businessId?: string) {
    for (const entity of entities) {
      const table = this.datasource.getMetadata(entity).tableName;
      await this.createEntityTable(entity, table, businessId);
    }

    // FK'leri oluşturmak için tekrar döngü
    for (const entity of entities) {
      const table = this.datasource.getMetadata(entity).tableName;
      await this.createForeignKeys(entity, table);
    }
  }
}
