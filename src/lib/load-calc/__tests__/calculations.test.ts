import { describe, it, expect, vi } from 'vitest';
import { 
  calculateHeat, 
  calculateTotalWatts, 
  calculatePhaseLoading,
  calculateBalance,
  isThreePhase,
  resolveLineItem
} from '../calculations';
import type { LoadCalcLineItem } from '@/types/load-calc';

// Mock the db client
vi.mock('@/lib/db/client', () => ({
  partsElectrical: {
    getByPartAndVoltageType: vi.fn()
  }
}));

import { partsElectrical } from '@/lib/db/client';

describe('Load Calculator Logic', () => {

  const mockItem: LoadCalcLineItem = {
    id: 1,
    voltage_table_id: 201,
    qty: 2,
    utilization_pct: 0.5, // 50% util
    part_id: null,
    wattage_override: 100,
    amperage_override: 2,
    heat_dissipation_override: 10,
    phase_assignment: 'L1',
    created_at: '',
    updated_at: '',
    manual_part_number: null,
    description: null,
    power_group: null,
    sort_order: 0
  };

  describe('isThreePhase', () => {
    it('detects 3PH in voltage types', () => {
      expect(isThreePhase('480V 3PH')).toBe(true);
      expect(isThreePhase('120V 1PH')).toBe(false);
    });
  });

  describe('resolveLineItem', () => {
    it('uses overrides when present', async () => {
      const resolved = await resolveLineItem(mockItem, '120V');
      expect(resolved.wattage).toBe(100);
      expect(resolved.amperage).toBe(2);
      expect(resolved.heatBtu).toBe(10);
    });

    it('falls back to part specs if no overrides', async () => {
      const itemWithPart = { ...mockItem, wattage_override: null, amperage_override: null, heat_dissipation_override: null, part_id: 999 };
      vi.mocked(partsElectrical.getByPartAndVoltageType).mockResolvedValueOnce({
        id: 501,
        part_id: 999,
        voltage_type: '120V',
        wattage: 50,
        amperage: 1,
        heat_dissipation_btu: 5,
        created_at: '',
        updated_at: ''
      } as any);

      const resolved = await resolveLineItem(itemWithPart as any, '120V');
      expect(resolved.wattage).toBe(50);
      expect(resolved.amperage).toBe(1);
      expect(resolved.heatBtu).toBe(5);
    });
  });

  describe('calculateTotalWatts', () => {
    it('calculates (qty * util * wattage)', () => {
      const resolved = [{ lineItem: mockItem, wattage: 100, amperage: 2, heatBtu: 10 }];
      // 2 * 0.5 * 100 = 100
      expect(calculateTotalWatts(resolved)).toBe(100);
    });
  });

  describe('calculateHeat', () => {
    it('uses direct BTU override if available', () => {
      const resolved = [{ lineItem: mockItem, wattage: 100, amperage: 2, heatBtu: 10 }];
      // 2 * 0.5 * 10 = 10
      expect(calculateHeat(resolved)).toBe(10);
    });

    it('converts watts to BTU if no direct BTU available', () => {
      const itemNoBtu = { ...mockItem, heat_dissipation_override: 0 };
      const resolved = [{ lineItem: itemNoBtu as any, wattage: 100, amperage: 2, heatBtu: 0 }];
      // 2 * 0.5 * 100 * 3.412 = 341.2
      expect(calculateHeat(resolved)).toBe(341.2);
    });
  });

  describe('calculatePhaseLoading', () => {
    it('sums watts per phase correctly for simple and compound assignments', () => {
      const resolved = [
        { lineItem: { ...mockItem, phase_assignment: 'L1' }, wattage: 100, amperage: 0, heatBtu: 0 }, // 2 * 0.5 * 100 = 100 on L1
        { lineItem: { ...mockItem, phase_assignment: 'L1-L2' }, wattage: 100, amperage: 0, heatBtu: 0 }, // 100 split: 50 on L1, 50 on L2
        { lineItem: { ...mockItem, phase_assignment: 'L1-N' }, wattage: 100, amperage: 0, heatBtu: 0 }, // 100 on L1
        { lineItem: { ...mockItem, phase_assignment: 'L1-L2-L3' }, wattage: 300, amperage: 0, heatBtu: 0 }, // 300 split: 100 on L1, 100 on L2, 100 on L3
      ];
      const result = calculatePhaseLoading(resolved as any);
      
      // L1: 100 + 50 + 100 + 100 = 350
      // L2: 50 + 100 = 150
      // L3: 100
      expect(result.L1).toBe(350);
      expect(result.L2).toBe(150);
      expect(result.L3).toBe(100);
    });

    it('defaults unassigned items to balanced 3-phase', () => {
      const resolved = [
        { lineItem: { ...mockItem, phase_assignment: null }, wattage: 300, amperage: 0, heatBtu: 0 },
      ];
      const result = calculatePhaseLoading(resolved as any);
      // 300 split: 100, 100, 100
      expect(result.L1).toBe(100);
      expect(result.L2).toBe(100);
      expect(result.L3).toBe(100);
    });
  });

  describe('calculateBalance', () => {
    it('calculates (Max - Min) / Max', () => {
      const loading = { L1: 100, L2: 80, L3: 60 };
      // (100 - 60) / 100 = 0.4 = 40%
      expect(calculateBalance(loading)).toBe(40);
    });

    it('returns null if max is 0', () => {
      expect(calculateBalance({ L1: 0, L2: 0, L3: 0 })).toBe(null);
    });
  });

});
