/* eslint-disable @typescript-eslint/no-explicit-any */
// ARQUIVO: electron/store.ts
import { app } from 'electron';
import path from 'path';
import fs from 'fs';

interface StoreData {
  token?: string;
  user?: any;
}

class Store {
  private path: string;
  private data: StoreData;

  constructor() {
    // Salva em: %APPDATA%/cineveodesktop/session.json
    this.path = path.join(app.getPath('userData'), 'session.json');
    this.data = this.parseDataFile(this.path);
  }

  private parseDataFile(filePath: string): StoreData {
    try {
      if (!fs.existsSync(filePath)) {
        return {};
      }
      return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    } catch (error) {
      console.error('Erro ao ler arquivo de sessão:', error);
      return {};
    }
  }

  get(): StoreData {
    return this.data;
  }

  set(value: Partial<StoreData>) {
    this.data = { ...this.data, ...value };
    try {
      fs.writeFileSync(this.path, JSON.stringify(this.data));
    } catch (error) {
      console.error('Erro ao salvar sessão:', error);
    }
  }

  clear() {
    this.data = {};
    try {
      fs.writeFileSync(this.path, JSON.stringify({}));
    } catch (error) {
      console.error('Erro ao limpar sessão:', error);
    }
  }
}

export const sessionStore = new Store();
