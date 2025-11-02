import { ObjectLiteral, DataSource, Repository, EntityTarget } from 'typeorm';

export function getPartitionRepository<T extends ObjectLiteral>(
  entityClass: EntityTarget<T>,
  tableName: string,
  dataSource: DataSource
): Repository<T> {
  const metadata = dataSource.getMetadata(entityClass);
  const originalTableName = metadata.tableName;

  // Tablo adını geçici olarak değiştir
  (metadata as any).tableName = tableName;

  const repository = dataSource.getRepository<T>(entityClass);

  // Orijinal tablo adını geri yükle
  (metadata as any).tableName = originalTableName;

  return repository;
}
