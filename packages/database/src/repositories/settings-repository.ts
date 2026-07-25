import { PrismaClient } from '@prisma/client';
import { SystemSettings, SystemSettingsSchema } from '@companion/shared';

export class SettingsRepository {
  constructor(private prisma: PrismaClient) {}

  async getSettings(): Promise<SystemSettings> {
    const records = await this.prisma.systemSetting.findMany();
    const settingsObject: Record<string, any> = {};

    for (const rec of records) {
      try {
        settingsObject[rec.key] = JSON.parse(rec.valueJson);
      } catch {
        settingsObject[rec.key] = rec.valueJson;
      }
    }

    return SystemSettingsSchema.parse(settingsObject);
  }

  async updateSettings(partial: Partial<SystemSettings>): Promise<SystemSettings> {
    for (const [key, val] of Object.entries(partial)) {
      await this.prisma.systemSetting.upsert({
        where: { key },
        update: { valueJson: JSON.stringify(val) },
        create: { key, valueJson: JSON.stringify(val) },
      });
    }

    return this.getSettings();
  }
}
