import type { BOMItem, BOMLocation, BOMPackage, BOMPackageWithCounts } from '@/types/bom';

/**
 * Escape XML special characters
 */
function escapeXml(unsafe: string | null | undefined): string {
  if (!unsafe) return '';
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Render an XML tag with a value, or as a self-closing tag if the value is empty
 */
function renderTag(tagName: string, value: string | number | null | undefined, indent: string): string {
  if (value === null || value === undefined || value === '') {
    return `${indent}<${tagName} />`;
  }
  const escaped = escapeXml(String(value));
  return `${indent}<${tagName}>${escaped}</${tagName}>`;
}

/**
 * Generate Eplan P8-compatible XML export
 */
export function generateEplanXML(
  project: BOMPackage | BOMPackageWithCounts,
  locations: BOMLocation[],
  items: BOMItem[]
): string {
  // Use project_number if available (BOMPackageWithCounts), fallback to generic mapping if needed
  const projectNumber = 'project_number' in project ? (project as any).project_number : 'UNKNOWN';
  const fullProjectName = `${projectNumber}_${project.package_name}`;
  
  let xml = `<?xml version="1.0" encoding="utf-8"?>
<Project Name="${escapeXml(fullProjectName)}">
  <Package Name="${escapeXml(project.package_name)}">
`;

  locations.forEach(loc => {
    const locItems = items.filter(i => i.location_id === loc.id);
    if (locItems.length === 0) return;

    const locationName = loc.export_name || loc.name;
    const kittingLocationName = `${project.package_name}+${locationName}`;
    xml += `    <KittingLocation Name="${escapeXml(kittingLocationName)}">\n`;
    
    locItems.forEach(item => {
      xml += `      <Part>\n`;
      xml += renderTag('P_ARTICLE_MANUFACTURER', item.manufacturer, '        ') + '\n';
      xml += renderTag('P_ARTICLE_DESCR1', item.description, '        ') + '\n';
      xml += renderTag('P_ARTICLE_DESCR2', item.secondary_description, '        ') + '\n';
      xml += renderTag('P_ARTICLE_ORDERNR', item.part_number, '        ') + '\n';
      xml += renderTag('P_ARTICLE_DEVTAG', item.reference_designator, '        ') + '\n';
      xml += renderTag('P_ARTICLE_QUANTITY_IN_PROJECT_UNIT', item.quantity, '        ') + '\n';
      xml += renderTag('P_ARTICLE_SALESPRICE_1', item.unit_price, '        ') + '\n';
      xml += renderTag('P_ARTICLE_SPARE', item.is_spare ? '1' : '0', '        ') + '\n';
      xml += `      </Part>\n`;
    });

    xml += `    </KittingLocation>\n`;
  });

  xml += `  </Package>
</Project>`;

  return xml;
}

/**
 * Generate CSV export for current location's items
 */
export function generateCSV(items: BOMItem[]): string {
  const headers = [
    'Part Number',
    'Manufacturer',
    'Description',
    'Secondary Description',
    'Quantity',
    'Unit',
    'Unit Price',
    'Supplier',
    'Category',
    'Ref Des',
    'Is Spare'
  ];
  
  const escapeCSV = (val: string | number | null | undefined): string => {
    if (val === null || val === undefined) return '';
    const str = String(val);
    // Escape quotes and wrap in quotes if contains comma, quote, or newline
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  
  const rows = items.map(i => [
    escapeCSV(i.part_number),
    escapeCSV(i.manufacturer),
    escapeCSV(i.description),
    escapeCSV(i.secondary_description),
    escapeCSV(i.quantity),
    escapeCSV(i.unit),
    escapeCSV(i.unit_price),
    escapeCSV(i.supplier),
    escapeCSV(i.category),
    escapeCSV(i.reference_designator),
    escapeCSV(i.is_spare ? 'Yes' : 'No'),
  ].join(','));
  
  return [headers.join(','), ...rows].join('\r\n');
}

/**
 * Generate JSON export with full project structure
 */
export function generateJSON(
  project: BOMPackage | BOMPackageWithCounts,
  locations: BOMLocation[],
  items: BOMItem[]
): string {
  const projectNumber = 'project_number' in project ? (project as any).project_number : 'UNKNOWN';

  const exportData = {
    exportVersion: '1.0',
    exportDate: new Date().toISOString(),
    project: {
      projectNumber: projectNumber,
      packageName: project.package_name,
      name: project.name,
      description: project.description,
      version: project.version,
    },
    locations: locations.map(loc => ({
      name: loc.name,
      exportName: loc.export_name,
      items: items
        .filter(i => i.location_id === loc.id)
        .map(item => ({
          partNumber: item.part_number,
          description: item.description,
          secondaryDescription: item.secondary_description,
          quantity: item.quantity,
          unit: item.unit,
          unitPrice: item.unit_price,
          manufacturer: item.manufacturer,
          supplier: item.supplier,
          category: item.category,
          referenceDesignator: item.reference_designator,
          isSpare: item.is_spare === 1,
        })),
    })),
  };

  return JSON.stringify(exportData, null, 2);
}

/**
 * Generate .zw1 header file for Eplan imports
 * This file tells Eplan how to interpret the XML structure
 */
export function generateZW1Header(projectNumber: string): string {
  return `[Header]
Version=1.0
Project=${projectNumber}
Type=BOM
Format=XML
Encoding=UTF-8

[ColumnMapping]
PartNumber=PartNumber
Description=Description
Quantity=Quantity
Unit=Unit
Manufacturer=Manufacturer
Supplier=Supplier
RefDes=RefDes

[Options]
CreateParts=true
UpdateExisting=true
`;
}
