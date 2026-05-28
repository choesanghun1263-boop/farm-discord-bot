import { promises as fs } from 'node:fs';
import path from 'node:path';

export class MemberStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.members = {};
  }

  async init() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });

    try {
      const raw = await fs.readFile(this.filePath, 'utf8');
      this.members = raw.trim() ? JSON.parse(raw) : {};
    } catch (error) {
      if (error.code === 'ENOENT') {
        this.members = {};
        await this.save();
        return;
      }

      if (error instanceof SyntaxError) {
        const backupPath = `${this.filePath}.bak-${Date.now()}`;
        await fs.rename(this.filePath, backupPath);
        this.members = {};
        await this.save();
        console.warn(`members.json was invalid JSON. Backed up to ${backupPath} and created an empty store.`);
        return;
      }

      throw error;
    }
  }

  normalizeKey(playerName) {
    return playerName.toLowerCase();
  }

  async save() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const tempPath = `${this.filePath}.${process.pid}.${Date.now()}.tmp`;
    const payload = `${JSON.stringify(this.members, null, 2)}\n`;

    await fs.writeFile(tempPath, payload, 'utf8');
    await fs.rename(tempPath, this.filePath);
  }

  get(playerName) {
    return this.members[this.normalizeKey(playerName)] ?? null;
  }

  isAllowed(playerName) {
    const member = this.get(playerName);
    return Boolean(member?.enabled);
  }

  listEnabled() {
    return Object.values(this.members)
      .filter((member) => member.enabled)
      .sort((a, b) => a.minecraftName.localeCompare(b.minecraftName, 'en', { sensitivity: 'base' }));
  }

  async add(playerName, addedBy) {
    const now = Date.now();
    const key = this.normalizeKey(playerName);
    const existing = this.members[key];

    this.members[key] = {
      minecraftName: playerName,
      enabled: true,
      addedBy: existing?.addedBy ?? addedBy,
      addedAt: existing?.addedAt ?? now,
      updatedAt: now
    };

    await this.save();
    return this.members[key];
  }

  async remove(playerName) {
    const key = this.normalizeKey(playerName);
    const existing = this.members[key];

    if (!existing) {
      return null;
    }

    existing.enabled = false;
    existing.updatedAt = Date.now();
    await this.save();
    return existing;
  }
}
