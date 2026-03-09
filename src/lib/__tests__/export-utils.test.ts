import { describe, it, expect } from 'vitest';
import { generateEplanXML } from '../export-utils';
import type { BOMItem, BOMLocation } from '@/types/bom';

describe('Eplan Export Utilities', () => {
  const mockPackage: any = {
    id: 1,
    project_id: 101,
    package_name: 'VCS_B2',
    name: 'Test Project',
    description: 'A test project',
    version: '1.0',
    location_count: 1,
    item_count: 2,
    created_at: '',
    updated_at: '',
    project_number: '14723'
  };

  const mockLocations: BOMLocation[] = [
    { id: 10, project_id: 1, name: 'Main Panel', export_name: 'VCS+RT_7212_200_LCP', sort_order: 1, created_at: '', updated_at: '' }
  ];

  const mockItems: BOMItem[] = [
    {
      id: 1, project_id: 1, location_id: 10, part_id: null, part_number: '6XV18703QH10',
      manufacturer: 'Siemens', description: 'INDUSTRIAL ETHERNET', secondary_description: null,
      quantity: 1, unit: 'EA', unit_price: 40.01, supplier: '', category: '', reference_designator: '10103CBL1',
      is_spare: 0, metadata: null, sort_order: 1, created_at: '', updated_at: ''
    },
    {
      id: 2, project_id: 1, location_id: 10, part_id: null, part_number: '761404',
      manufacturer: 'LAPP', description: 'OLFLEX VFD', secondary_description: 'VFD Cable',
      quantity: 5, unit: 'M', unit_price: null, supplier: '', category: '', reference_designator: '10124CBL1',
      is_spare: 1, metadata: null, sort_order: 2, created_at: '', updated_at: ''
    }
  ];

  it('generates XML matching the Eplan P8 Article schema', () => {
    const xml = generateEplanXML(mockPackage as any, mockLocations, mockItems);

    // Check Root Structure
    expect(xml).toContain('<?xml version="1.0" encoding="utf-8"?>');
    expect(xml).toContain('<Project Name="14723_VCS_B2">');
    expect(xml).toContain('<Package Name="VCS_B2">');

    // Check Kitting Location (using export_name prefixed with package_name)
    expect(xml).toContain('<KittingLocation Name="VCS_B2+VCS+RT_7212_200_LCP">');

    // Check Part 1 (Full data + self-closing for null desc2)
    expect(xml).toContain('<P_ARTICLE_MANUFACTURER>Siemens</P_ARTICLE_MANUFACTURER>');
    expect(xml).toContain('<P_ARTICLE_ORDERNR>6XV18703QH10</P_ARTICLE_ORDERNR>');
    expect(xml).toContain('<P_ARTICLE_QUANTITY_IN_PROJECT_UNIT>1</P_ARTICLE_QUANTITY_IN_PROJECT_UNIT>');
    expect(xml).toContain('<P_ARTICLE_SALESPRICE_1>40.01</P_ARTICLE_SALESPRICE_1>');
    expect(xml).toContain('<P_ARTICLE_DESCR2 />');
    expect(xml).toContain('<P_ARTICLE_SPARE>0</P_ARTICLE_SPARE>');

    // Check Part 2 (Null price should be self-closing, spare should be 1)
    expect(xml).toContain('<P_ARTICLE_MANUFACTURER>LAPP</P_ARTICLE_MANUFACTURER>');
    expect(xml).toContain('<P_ARTICLE_ORDERNR>761404</P_ARTICLE_ORDERNR>');
    expect(xml).toContain('<P_ARTICLE_QUANTITY_IN_PROJECT_UNIT>5</P_ARTICLE_QUANTITY_IN_PROJECT_UNIT>');
    expect(xml).toContain('<P_ARTICLE_SALESPRICE_1 />');
    expect(xml).toContain('<P_ARTICLE_SPARE>1</P_ARTICLE_SPARE>');
  });
  it('escapes XML special characters correctly', () => {
    const itemWithSpecials = { ...mockItems[0], description: 'Safety & "Control" <Logic>' };
    const xml = generateEplanXML(mockPackage as any, mockLocations, [itemWithSpecials]);
    
    expect(xml).toContain('<P_ARTICLE_DESCR1>Safety &amp; &quot;Control&quot; &lt;Logic&gt;</P_ARTICLE_DESCR1>');
  });
});
