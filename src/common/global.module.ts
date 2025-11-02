// src/shared/partition/partition.module.ts
import { Global, Module } from '@nestjs/common';
import { PartitionService } from './services/partitionService';

@Global()
@Module({
  providers: [PartitionService],
  exports: [PartitionService],
})
export class PartitionModule {}
