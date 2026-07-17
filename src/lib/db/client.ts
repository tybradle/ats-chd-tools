// Database client
// Exclusively uses the Real (Tauri/SQLite) client. 
// Mock client was removed to prevent environment confusion.

import * as RealClient from './real-client';

// 1. Export types directly
export type { Manufacturer, Category, Part, PartWithManufacturer } from '@/types/parts';
export type { Setting } from './real-client';

// 2. Export environment flag
// Since mock was removed, application expects Tauri environment.
export const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

if (!isTauri) {
  console.error("❌ ATS Tools: Browser Mode is no longer supported without Mock Database. Please run via Tauri.");
}

// 3. Export implementations
export const getDb = RealClient.getDb;
export const closeDb = RealClient.closeDb;
export const query = RealClient.query;
export const execute = RealClient.execute;
export const transaction = RealClient.transaction;

export const manufacturers = RealClient.manufacturers;
export const categories = RealClient.categories;
export const parts = RealClient.parts;
export const settings = RealClient.settings;

export const bomJobProjects = RealClient.bomJobProjects;
export const bomPackages = RealClient.bomPackages;
export const bomProjects = RealClient.bomProjects;
export const bomLocations = RealClient.bomLocations;
export const bomItems = RealClient.bomItems;
export const bomExports = RealClient.bomExports;
export const bomItemSnapshots = RealClient.bomItemSnapshots;

export const glenair = RealClient.glenair;

// Load Calc APIs
export const partsElectrical = RealClient.partsElectrical;
export const loadCalcProjects = RealClient.loadCalcProjects;
export const loadCalcVoltageTables = RealClient.loadCalcVoltageTables;
export const loadCalcLineItems = RealClient.loadCalcLineItems;
export const loadCalcResults = RealClient.loadCalcResults;
