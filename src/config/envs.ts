import * as dotenv from 'dotenv';
import * as joi from 'joi';

dotenv.config();

type EnvVars = {
  PORT: number;
  DATABASE_HOST: string;
  DATABASE_PORT: number;
  DATABASE_NAME: string;
  DATABASE_USER: string;
  DATABASE_PASSWORD: string;
};
type EnvVarsSchema = {
  [K in keyof EnvVars]: joi.Schema;
};

const createEnvSchema = (schema: EnvVarsSchema): joi.ObjectSchema<EnvVars> => {
  return joi.object<EnvVars>(schema).unknown();
};
const envVarsSchema = createEnvSchema({
  PORT: joi.number().integer().required().description('Server port'),
  DATABASE_HOST: joi.string().required().description('Database host'),
  DATABASE_PORT: joi.number().integer().required().description('Database port'),
  DATABASE_NAME: joi.string().required().description('Database name'),
  DATABASE_USER: joi.string().required().description('Database user'),
  DATABASE_PASSWORD: joi.string().required().description('Database password'),
});
const validationResult = envVarsSchema.validate(process.env);
if (validationResult.error) {
  throw new Error(
    `Environment variable validation error: ${validationResult.error.message}`,
  );
}
const envVars = validationResult.value;

export const envs = {
  port: envVars.PORT,
  databaseHost: envVars.DATABASE_HOST,
  databasePort: envVars.DATABASE_PORT,
  databaseName: envVars.DATABASE_NAME,
  databaseUser: envVars.DATABASE_USER,
  databasePassword: envVars.DATABASE_PASSWORD,
};
