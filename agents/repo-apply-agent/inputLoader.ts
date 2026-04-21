import fs from 'node:fs';
import path from 'node:path';
import type { DeliveryPack } from './artifactContracts.ts';

export function loadLatestPack(): {
  pack: DeliveryPack;
  path: string;
} {
  const filePath = path.resolve(process.cwd(), '../delivery-pack-agent/output/latest-pack.json');

  if (!fs.existsSync(filePath)) {
    throw new Error(`Delivery pack not found: ${filePath}`);
  }

  const pack = JSON.parse(fs.readFileSync(filePath, 'utf8')) as DeliveryPack;

  return {
    pack,
    path: filePath
  };
}