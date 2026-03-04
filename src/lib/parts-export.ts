import { save } from '@tauri-apps/plugin-dialog';
import * as XLSX from 'xlsx';
import type { PartWithManufacturer, PartExportRow } from '@/types/parts';
import { isTauri } from '@/lib/db/client';
import { partsElectrical } from '@/lib/db/client';

const EXPORT_HEADERS = [
  'Manufacturer',
  'Part Number',
  'Description',
  'Secondary Description',
  'Unit',
  'Category',
  'Voltage Type',
  'Amperage',
  'Wattage',
  'Heat Dissipation (BTU)',
  'Max Temp (C)',
  'Utilization Default',
  'SCCR (kA)'
];

/**
 * Build flat export rows from parts + their electrical data.
 * Parts with no electrical data get 1 row with blank electrical columns.
 * Parts with N voltage types get N rows (one per voltage_type).
 */
export async function buildExportRows(parts: PartWithManufacturer[]): Promise<PartExportRow[]> {
  const allElectrical = await partsElectrical.getAllForParts();

  // Group electrical entries by part_id
  const elecByPart = new Map<number, Record<string, unknown>[]>();
  for (const entry of allElectrical) {
    const partId = entry.part_id as number;
    if (!elecByPart.has(partId)) {
      elecByPart.set(partId, []);
    }
    elecByPart.get(partId)!.push(entry);
  }

  const rows: PartExportRow[] = [];

  for (const part of parts) {
    const elecEntries = elecByPart.get(part.id);

    const baseRow = {
      manufacturer: part.manufacturer_name || '',
      partNumber: part.part_number || '',
      description: part.description || '',
      secondaryDescription: part.secondary_description || '',
      unit: part.unit || '',
      category: part.category_name || '',
    };

    if (!elecEntries || elecEntries.length === 0) {
      rows.push({
        ...baseRow,
        voltageType: '',
        amperage: '',
        wattage: '',
        heatDissipationBtu: '',
        maxTempC: '',
        utilizationDefault: '',
        sccrRating: '',
      });
    } else {
      for (const elec of elecEntries) {
        rows.push({
          ...baseRow,
          voltageType: (elec.voltage_type as string) || '',
          amperage: elec.amperage != null ? String(elec.amperage) : '',
          wattage: elec.wattage != null ? String(elec.wattage) : '',
          heatDissipationBtu: elec.heat_dissipation_btu != null ? String(elec.heat_dissipation_btu) : '',
          maxTempC: elec.max_temp_c != null ? String(elec.max_temp_c) : '',
          utilizationDefault: elec.utilization_default != null ? String(elec.utilization_default) : '',
          sccrRating: elec.sccr_rating != null ? String(elec.sccr_rating) : '',
        });
      }
    }
  }

  return rows;
}

/**
 * Generate CSV content from export rows
 */
export function generatePartsCSV(rows: PartExportRow[]): string {
  const dataRows = rows.map(row => [
    row.manufacturer,
    row.partNumber,
    row.description,
    row.secondaryDescription,
    row.unit,
    row.category,
    row.voltageType,
    row.amperage,
    row.wattage,
    row.heatDissipationBtu,
    row.maxTempC,
    row.utilizationDefault,
    row.sccrRating,
  ]);

  const allRows = [EXPORT_HEADERS, ...dataRows];

  return allRows
    .map(row =>
      row
        .map(String)
        .map(field => {
          if (field.includes(',') || field.includes('"') || field.includes('\n')) {
            return `"${field.replace(/"/g, '""')}"`;
          }
          return field;
        })
        .join(',')
    )
    .join('\r\n');
}

/**
 * Generate XLSX content from export rows
 */
export function generatePartsXLSX(rows: PartExportRow[]): Uint8Array {
  const data = rows.map(row => ({
    'Manufacturer': row.manufacturer,
    'Part Number': row.partNumber,
    'Description': row.description,
    'Secondary Description': row.secondaryDescription,
    'Unit': row.unit,
    'Category': row.category,
    'Voltage Type': row.voltageType,
    'Amperage': row.amperage,
    'Wattage': row.wattage,
    'Heat Dissipation (BTU)': row.heatDissipationBtu,
    'Max Temp (C)': row.maxTempC,
    'Utilization Default': row.utilizationDefault,
    'SCCR (kA)': row.sccrRating,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Parts');

  return XLSX.write(workbook, { type: 'array', bookType: 'xlsx' });
}

/**
 * Export parts to CSV file
 */
export async function exportPartsToCSV(parts: PartWithManufacturer[], filename = 'parts-export.csv'): Promise<void> {
  const rows = await buildExportRows(parts);
  const csv = generatePartsCSV(rows);

  if (isTauri) {
    const filePath = await save({
      filters: [{ name: 'CSV Files', extensions: ['csv'] }],
      defaultPath: filename
    });

    if (filePath) {
      const { writeFile } = await import('@tauri-apps/plugin-fs');
      const encoder = new TextEncoder();
      await writeFile(filePath, encoder.encode(csv));
    }
  } else {
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }
}

/**
 * Export parts to XLSX file
 */
export async function exportPartsToXLSX(parts: PartWithManufacturer[], filename = 'parts-export.xlsx'): Promise<void> {
  const rows = await buildExportRows(parts);
  const xlsx = generatePartsXLSX(rows);

  if (isTauri) {
    const filePath = await save({
      filters: [{ name: 'Excel Files', extensions: ['xlsx'] }],
      defaultPath: filename
    });

    if (filePath) {
      const { writeFile } = await import('@tauri-apps/plugin-fs');
      await writeFile(filePath, xlsx);
    }
  } else {
    const arrayBuffer = new ArrayBuffer(xlsx.byteLength);
    new Uint8Array(arrayBuffer).set(xlsx);
    const blob = new Blob([arrayBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  }
}

export type ExportFormat = 'csv' | 'xlsx';

/**
 * Export parts to specified format
 */
export async function exportParts(parts: PartWithManufacturer[], format: ExportFormat): Promise<void> {
  if (format === 'csv') {
    await exportPartsToCSV(parts);
  } else {
    await exportPartsToXLSX(parts);
  }
}
