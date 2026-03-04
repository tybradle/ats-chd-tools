import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { PartsTable } from '../parts-table';
import { usePartsStore } from '@/stores/parts-store';
import type { Mock } from 'vitest';

// Mock the store
vi.mock('@/stores/parts-store', () => ({
  usePartsStore: vi.fn(),
}));

const mockedUsePartsStore = usePartsStore as unknown as Mock;

// Mock ResizeObserver as a proper class (required by @tanstack/react-virtual)
class MockResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
vi.stubGlobal('ResizeObserver', MockResizeObserver);

describe('PartsTable Render Test', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedUsePartsStore.mockReturnValue({
      parts: [],
      manufacturers: [
        { id: 1, name: 'Manufacturer 1' },
        { id: 2, name: 'Manufacturer 2' }
      ],
      categories: [],
      deletePart: vi.fn(),
      searchQuery: '',
      setSearchQuery: vi.fn(),
      selectedManufacturerIds: [],
      setManufacturerFilter: vi.fn(),
      clearFilters: vi.fn(),
      searchParts: vi.fn(),
      isLoading: false,
      electricalCache: {},
      electricalLoading: {},
      loadElectricalForPart: vi.fn(),
      updatePartInline: vi.fn(),
      upsertElectrical: vi.fn(),
      deleteElectrical: vi.fn(),
    });
  });

  it('renders PartsTable and UI elements correctly', () => {
    render(<PartsTable />);

    // Check for search input
    expect(screen.getByPlaceholderText(/Search parts.../i)).toBeInTheDocument();

    // Check for Manufacturers button (DropdownMenuTrigger)
    expect(screen.getByRole('button', { name: /Manufacturers/i })).toBeInTheDocument();
  });

  it('renders parts count in footer', () => {
    mockedUsePartsStore.mockReturnValue({
      parts: [
        {
          id: 1,
          part_number: 'PART-001',
          manufacturer_name: 'Manufacturer 1',
          description: 'Test Part',
          unit: 'EA',
          category_id: 1,
          manufacturer_id: 1,
          created_at: '',
          updated_at: ''
        }
      ],
      manufacturers: [{ id: 1, name: 'Manufacturer 1' }],
      categories: [],
      deletePart: vi.fn(),
      searchQuery: '',
      setSearchQuery: vi.fn(),
      selectedManufacturerIds: [],
      setManufacturerFilter: vi.fn(),
      clearFilters: vi.fn(),
      searchParts: vi.fn(),
      isLoading: false,
      electricalCache: {},
      electricalLoading: {},
      loadElectricalForPart: vi.fn(),
      updatePartInline: vi.fn(),
      upsertElectrical: vi.fn(),
      deleteElectrical: vi.fn(),
    });

    render(<PartsTable />);

    // Virtualizer doesn't render rows in JSDOM (no container dimensions),
    // but footer shows correct count
    expect(screen.getByText('1 parts')).toBeInTheDocument();
  });
});
