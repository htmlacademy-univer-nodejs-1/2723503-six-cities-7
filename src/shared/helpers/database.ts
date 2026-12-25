import type { DatabaseSchema } from '../libs/config/rest.schema.js';

export function getMongoURI(config: Omit<DatabaseSchema, 'SALT'>): string {
  const username = encodeURIComponent(config.DB_USER);
  const password = encodeURIComponent(config.DB_PASSWORD);

  return `mongodb://${username}:${password}@${config.DB_HOST}:${config.DB_PORT}/${config.DB_NAME}?authSource=admin`;
}
