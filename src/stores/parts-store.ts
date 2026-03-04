import { create } from 'zustand';
import { parts, manufacturers, categories, partsElectrical } from '@/lib/db/client';
import type { PartWithManufacturer, Manufacturer, Category, Part, PartElectrical } from '@/types/parts';
import { toast } from 'sonner';

interface PartsState {
  parts: PartWithManufacturer[];
  manufacturers: Manufacturer[];
  categories: Category[];
  isLoading: boolean;
  searchQuery: string;
  selectedManufacturerIds: number[];
  error: string | null;
  lastRequestId: number;

  // Electrical cache (lazy-loaded per part)
  electricalCache: Record<number, PartElectrical[]>;
  electricalLoading: Record<number, boolean>;

  // Actions
  loadInitialData: () => Promise<void>;
  searchParts: (options?: { query?: string; manufacturerIds?: number[] }) => Promise<void>;
  addPart: (part: Omit<Part, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  updatePart: (id: number, part: Partial<Omit<Part, 'id' | 'created_at' | 'updated_at'>>) => Promise<void>;
  updatePartInline: (partId: number, updates: Partial<Omit<Part, 'id' | 'created_at' | 'updated_at'>>) => Promise<void>;
  deletePart: (id: number) => Promise<void>;
  deleteAllParts: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setManufacturerFilter: (ids: number[]) => void;
  clearFilters: () => void;

  // Electrical actions
  loadElectricalForPart: (partId: number) => Promise<void>;
  upsertElectrical: (entry: {
    part_id: number;
    voltage_type: string;
    voltage?: number | null;
    phase?: string | null;
    amperage?: number | null;
    wattage?: number | null;
    heat_dissipation_btu?: number | null;
    max_temp_c?: number | null;
    utilization_default?: number | null;
    sccr_rating?: number | null;
  }) => Promise<void>;
  deleteElectrical: (partId: number, voltageType: string) => Promise<void>;
}

export const usePartsStore = create<PartsState>((set, get) => ({
  parts: [],
  manufacturers: [],
  categories: [],
  isLoading: false,
  searchQuery: '',
  selectedManufacturerIds: [],
  error: null,
  lastRequestId: 0,
  electricalCache: {},
  electricalLoading: {},

  loadInitialData: async () => {
    set({ isLoading: true, error: null, electricalCache: {}, electricalLoading: {} });
    try {
      const [allParts, allManufacturers, allCategories] = await Promise.all([
        parts.getAll(),
        manufacturers.getAll(),
        categories.getAll(),
      ]);
      set({
        parts: allParts,
        manufacturers: allManufacturers,
        categories: allCategories,
        isLoading: false
      });
    } catch (error) {
      console.error('Failed to load parts data:', error);
      set({ error: 'Failed to load parts data', isLoading: false });
      toast.error("Failed to load parts data");
    }
  },

  searchParts: async (options) => {
    const queryTerm = options?.query ?? get().searchQuery;
    const mfrIds = options?.manufacturerIds ?? get().selectedManufacturerIds;
    const requestId = get().lastRequestId + 1;

    set({
      searchQuery: queryTerm,
      selectedManufacturerIds: mfrIds,
      isLoading: true,
      lastRequestId: requestId,
      error: null,
      electricalCache: {},
      electricalLoading: {},
    });

    try {
      let results: PartWithManufacturer[];
      if (!queryTerm.trim() && mfrIds.length === 0) {
        results = await parts.getAll();
      } else {
        results = await parts.search(queryTerm, mfrIds);
      }

      if (get().lastRequestId === requestId) {
        set({ parts: results, isLoading: false });
      }
    } catch (error) {
      console.error('Search failed:', error);
      if (get().lastRequestId === requestId) {
        set({ error: 'Search failed', isLoading: false });
        toast.error("Search failed");
      }
    }
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },

  setManufacturerFilter: (ids: number[]) => {
    set({ selectedManufacturerIds: ids });
  },

  clearFilters: () => {
    set({ searchQuery: '', selectedManufacturerIds: [] });
  },

  addPart: async (part) => {
    set({ isLoading: true });
    try {
      await parts.create(part);
      const query = get().searchQuery;
      const mfrIds = get().selectedManufacturerIds;
      if (query || mfrIds.length > 0) {
        await get().searchParts({ query, manufacturerIds: mfrIds });
      } else {
        const allParts = await parts.getAll();
        set({ parts: allParts, isLoading: false });
      }
    } catch (error) {
      console.error('Failed to add part:', error);
      set({ error: 'Failed to add part', isLoading: false });
      toast.error("Failed to add part");
      throw error;
    }
  },

  updatePart: async (id, updates) => {
    set({ isLoading: true });
    try {
      await parts.update(id, updates);
      const query = get().searchQuery;
      const mfrIds = get().selectedManufacturerIds;
      if (query || mfrIds.length > 0) {
        await get().searchParts({ query, manufacturerIds: mfrIds });
      } else {
        const allParts = await parts.getAll();
        set({ parts: allParts, isLoading: false });
      }
      toast.success("Part updated successfully");
    } catch (error) {
      console.error('Failed to update part:', error);
      set({ error: 'Failed to update part', isLoading: false });
      toast.error("Failed to update part");
      throw error;
    }
  },

  updatePartInline: async (partId, updates) => {
    try {
      await parts.update(partId, updates);
      // Re-fetch just this one part (preserves scroll/expand state)
      const updatedPart = await parts.getById(partId);
      if (updatedPart) {
        set(state => ({
          parts: state.parts.map(p => p.id === partId ? updatedPart : p)
        }));
      }
      toast.success("Part updated");
    } catch (error) {
      console.error('Failed to update part:', error);
      toast.error("Failed to update part");
      throw error;
    }
  },

  deletePart: async (id) => {
    set({ isLoading: true });
    try {
      await parts.delete(id);
      set((state) => ({
        parts: state.parts.filter((p) => p.id !== id),
        isLoading: false,
        electricalCache: (() => { const c = { ...state.electricalCache }; delete c[id]; return c; })(),
      }));
      toast.success("Part deleted successfully");
    } catch (error) {
      console.error('Failed to delete part:', error);
      set({ error: 'Failed to delete part', isLoading: false });
      toast.error("Failed to delete part");
      throw error;
    }
  },

  deleteAllParts: async () => {
    set({ isLoading: true });
    try {
      await parts.deleteAll();
      set({ parts: [], isLoading: false, electricalCache: {}, electricalLoading: {} });
      toast.success("All parts deleted successfully");
    } catch (error) {
      console.error('Failed to delete all parts:', error);
      set({ error: 'Failed to delete all parts', isLoading: false });
      toast.error("Failed to delete all parts");
      throw error;
    }
  },

  // Electrical actions
  loadElectricalForPart: async (partId) => {
    if (get().electricalCache[partId]) return;

    set(state => ({
      electricalLoading: { ...state.electricalLoading, [partId]: true }
    }));

    try {
      const records = await partsElectrical.getByPartId(partId);
      set(state => ({
        electricalCache: { ...state.electricalCache, [partId]: records as unknown as PartElectrical[] },
        electricalLoading: { ...state.electricalLoading, [partId]: false }
      }));
    } catch (error) {
      console.error('Failed to load electrical specs:', error);
      set(state => ({
        electricalLoading: { ...state.electricalLoading, [partId]: false }
      }));
      toast.error("Failed to load electrical specs");
    }
  },

  upsertElectrical: async (entry) => {
    try {
      await partsElectrical.create(entry);
      const records = await partsElectrical.getByPartId(entry.part_id);
      set(state => ({
        electricalCache: { ...state.electricalCache, [entry.part_id]: records as unknown as PartElectrical[] }
      }));
      toast.success("Electrical spec saved");
    } catch (error) {
      console.error('Failed to save electrical spec:', error);
      toast.error("Failed to save electrical spec");
      throw error;
    }
  },

  deleteElectrical: async (partId, voltageType) => {
    try {
      await partsElectrical.deleteByPartAndVoltageType(partId, voltageType);
      const records = await partsElectrical.getByPartId(partId);
      set(state => ({
        electricalCache: { ...state.electricalCache, [partId]: records as unknown as PartElectrical[] }
      }));
      toast.success("Electrical spec removed");
    } catch (error) {
      console.error('Failed to remove electrical spec:', error);
      toast.error("Failed to remove electrical spec");
      throw error;
    }
  },
}));
