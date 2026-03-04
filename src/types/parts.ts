export interface Manufacturer {
  id: number;
  name: string;
  code: string | null;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  parent_id: number | null;
  created_at: string;
}

export interface Part {
  id: number;
  part_number: string;
  manufacturer_id: number;
  description: string;
  secondary_description: string | null;
  category_id: number | null;
  unit: string;
  created_at: string;
  updated_at: string;
}

export interface PartWithManufacturer extends Part {
  manufacturer_name: string;
  manufacturer_code: string | null;
  category_name: string | null;
}

export interface PartElectrical {
  id: number;
  part_id: number;
  voltage_type: string;
  voltage: number | null;
  phase: string | null;
  amperage: number | null;
  wattage: number | null;
  heat_dissipation_btu: number | null;
  max_temp_c: number | null;
  utilization_default: number | null;
  sccr_rating: number | null;
  created_at: string;
  updated_at: string;
}

export const VOLTAGE_TYPES = [
  'DC',
  '120VAC_1PH',
  '230VAC_3PH',
  '480VAC_3PH',
  '480VAC_1PH',
  '600VAC_3PH',
  'LEGACY',
] as const;

export type VoltageType = (typeof VOLTAGE_TYPES)[number];

export interface PartExportRow {
  manufacturer: string;
  partNumber: string;
  description: string;
  secondaryDescription: string;
  unit: string;
  category: string;
  voltageType: string;
  amperage: string;
  wattage: string;
  heatDissipationBtu: string;
  maxTempC: string;
  utilizationDefault: string;
  sccrRating: string;
}
