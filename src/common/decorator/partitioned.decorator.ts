// partitioned.decorator.ts
import 'reflect-metadata';

export const PARTITION_KEY = 'isPartitioned';

export function Partitioned() {
  return function (target: Function) {
    Reflect.defineMetadata(PARTITION_KEY, true, target);
  };
}
