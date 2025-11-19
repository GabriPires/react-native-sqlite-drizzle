import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/database/schemas/*',
  dialect: 'sqlite',
  driver: 'expo',
  out: './drizzle',
})
