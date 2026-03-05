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
 * Generate Eplan P8-compatible XML export
 */
export function generateEplanXML(
  project: BOMPackage | BOMPackageWithCounts,
  locations: BOMLocation[],
  items: BOMItem[]
): string {
  // Use project_number if available (BOMPackageWithCounts), fallback to generic mapping if needed
  const projectNumber = 'project_number' in project ? (project as any).project_number : 'UNKNOWN';
  
  let xml = `<?xml version="1.0" encoding="utf-8"?>
<Project Name="${escapeXml(projectNumber)}">
  <Package Name="${escapeXml(project.package_name)}">
`;

  locations.forEach(loc => {
    const locItems = items.filter(i => i.location_id === loc.id);
    if (locItems.length === 0) return;

    xml += `    <KittingLocation Name="${escapeXml(loc.export_name || loc.name)}">\n`;
    
    locItems.forEach(item => {
      const price = item.unit_price != null ? String(item.unit_price) : '0.00';
      xml += `      <Part>
        <P_ARTICLE_MANUFACTURER>${escapeXml(item.manufacturer)}</P_ARTICLE_MANUFACTURER>
        <P_ARTICLE_DESCR1>${escapeXml(item.description)}</P_ARTICLE_DESCR1>
        <P_ARTICLE_DESCR2>${escapeXml(item.secondary_description)}</P_ARTICLE_DESCR2>
        <P_ARTICLE_ORDERNR>${escapeXml(item.part_number)}</P_ARTICLE_ORDERNR>
        <P_ARTICLE_DEVTAG>${escapeXml(item.reference_designator)}</P_ARTICLE_DEVTAG>
        <P_ARTICLE_QUANTITY_IN_PROJECT_UNIT>${String(item.quantity)}</P_ARTICLE_QUANTITY_IN_PROJECT_UNIT>
        <P_ARTICLE_SALESPRICE_1>${price}</P_ARTICLE_SALESPRICE_1>
        <P_ARTICLE_SPARE>${item.is_spare ? '1' : '0'}</P_ARTICLE_SPARE>
      </Part>\n`;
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
