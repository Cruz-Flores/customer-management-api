import { DataSource, DataSourceOptions } from 'typeorm';

import { envs } from '../config';

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: envs.databaseHost,
  port: envs.databasePort,
  database: envs.databaseName,
  username: envs.databaseUser,
  password: envs.databasePassword,
  synchronize: false,
  logging: ['error'],
  entities: [`${__dirname}/../**/*.entity{.ts,.js}`],
  migrations: [`${__dirname}/migrations/{*.ts,*.js}`],
};

const dataSource = new DataSource(dataSourceOptions);

export default dataSource;
