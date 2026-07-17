import { useState, useMemo } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  createColumnHelper,
  type SortingState,
} from '@tanstack/react-table';
import {
  DenseTable,
  DenseTableBody,
  DenseTableCell,
  DenseTableHead,
  DenseTableHeader,
  DenseTableRow,
} from '@/components/ui/dense-table';
import { DenseInput } from '@/components/ui/dense-input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Copy, Search, Plus, FileUp, FileDown, Filter, X, ArrowUpDown, ArrowUp, ArrowDown, History } from 'lucide-react';
import { useBOMStore } from '@/stores/bom-store';
import type { BOMItem } from '@/types/bom';

import { PartSearchDialog } from './part-search-dialog';
import { ImportDialog } from './import-dialog';
import { ExportDialog } from './export-dialog';
import { HistoryDialog } from './history-dialog';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface SearchResult {
  id: number;
  part_number: string;
  description: string;
  secondary_description?: string | null;
  manufacturer?: string;
  unit?: string;
  unit_price?: number;
  category?: string;
}

const columnHelper = createColumnHelper<BOMItem>();

export function BomTable() {
  const {
    items,
    currentScopePackageId,
    currentLocationId,
    updateItem,
    deleteItem,
    bulkDeleteItems,
    duplicateItem,
    createItem,
    selectedItemIds,
    setSelectedItemIds,
    searchTerm,
    setSearchTerm,
    selectedManufacturers,
    setSelectedManufacturers,
    selectedCategories,
    setSelectedCategories,
  } = useBOMStore();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  
  // Extract unique manufacturers and categories for filters
  const uniqueManufacturers = useMemo(() => {
    const mfrs = new Set<string>();
    items.forEach(item => {
      if (item.manufacturer) mfrs.add(item.manufacturer);
    });
    return Array.from(mfrs).sort();
  }, [items]);

  const uniqueCategories = useMemo(() => {
    const cats = new Set<string>();
    items.forEach(item => {
      if (item.category) cats.add(item.category);
    });
    return Array.from(cats).sort();
  }, [items]);

  // Filter items based on search term and filters
  const filteredItems = useMemo(() => {
    let result = items;

    // Search query filter
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();
      result = result.filter(item => 
        item.part_number.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        (item.manufacturer && item.manufacturer.toLowerCase().includes(query)) ||
        (item.reference_designator && item.reference_designator.toLowerCase().includes(query))
      );
    }

    // Manufacturer filter
    if (selectedManufacturers.length > 0) {
      result = result.filter(item => 
        item.manufacturer && selectedManufacturers.includes(item.manufacturer)
      );
    }

    // Category filter
    if (selectedCategories.length > 0) {
      result = result.filter(item => 
        item.category && selectedCategories.includes(item.category)
      );
    }

    return result;
  }, [items, searchTerm, selectedManufacturers, selectedCategories]);

  // Define Columns
  const columns = useMemo(() => [
    columnHelper.display({
      id: 'select',
      size: 40,
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllPageRowsSelected()}
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label="Select all"
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label="Select row"
        />
      ),
      enableSorting: false,
    }),
    columnHelper.accessor('part_number', {
      header: 'Part Number',
      size: 180,
      cell: ({ getValue, row }) => (
        <DenseInput
          value={getValue()}
          onChange={(e) => updateItem(row.original.id, { part_number: e.target.value })}
          className="font-mono"
        />
      ),
    }),
    columnHelper.accessor('manufacturer', {
      header: 'Manufacturer',
      size: 150,
      cell: ({ getValue, row }) => (
        <DenseInput
          value={getValue() || ''}
          onChange={(e) => updateItem(row.original.id, { manufacturer: e.target.value })}
        />
      ),
    }),
    columnHelper.accessor('description', {
      header: 'Description',
      size: 300,
      cell: ({ getValue, row }) => (
        <DenseInput
          value={getValue()}
          onChange={(e) => updateItem(row.original.id, { description: e.target.value })}
        />
      ),
    }),
    columnHelper.accessor('quantity', {
      header: 'Qty',
      size: 80,
      cell: ({ getValue, row }) => (
        <DenseInput
          type="number"
          value={getValue()}
          onChange={(e) => updateItem(row.original.id, { quantity: parseFloat(e.target.value) || 0 })}
          className="w-full"
        />
      ),
    }),
    columnHelper.accessor('unit', {
      header: 'Unit',
      size: 70,
      cell: ({ getValue, row }) => (
        <DenseInput
          value={getValue()}
          onChange={(e) => updateItem(row.original.id, { unit: e.target.value })}
          className="w-full"
        />
      ),
    }),
    columnHelper.accessor('reference_designator', {
      header: 'Ref Des',
      size: 120,
      cell: ({ getValue, row }) => (
        <DenseInput
          value={getValue() || ''}
          onChange={(e) => updateItem(row.original.id, { reference_designator: e.target.value })}
        />
      ),
    }),
    columnHelper.display({
      id: 'actions',
      size: 90,
      cell: ({ row }) => (
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => duplicateItem(row.original.id)}>
            <Copy className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteItem(row.original.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    }),
  ], [updateItem, deleteItem, duplicateItem]);

  const table = useReactTable({
    data: filteredItems,
    columns,
    columnResizeMode: 'onChange',
    defaultColumn: {
      minSize: 40,
      maxSize: 1000,
    },
    getRowId: (row) => row.id.toString(),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    onRowSelectionChange: (updater) => {
      const currentSelection = table.getState().rowSelection;
      const nextSelection = typeof updater === 'function' ? updater(currentSelection) : updater;
      
      // Map selection object keys (which are IDs because of getRowId) back to numbers
      const selectedIds = Object.keys(nextSelection).map(id => parseInt(id, 10));
      setSelectedItemIds(selectedIds);
      table.setRowSelection(nextSelection);
    },
    state: {
      sorting,
      rowSelection: useMemo(() => {
        const selection: Record<string, boolean> = {};
        selectedItemIds.forEach(id => {
          selection[id.toString()] = true;
        });
        return selection;
      }, [selectedItemIds]),
    },
  });

  const handlePartSelect = (part: SearchResult) => {
    if (!currentScopePackageId || !currentLocationId) return;

    createItem({
      project_id: currentScopePackageId,
      location_id: currentLocationId,
      part_id: part.id,
      part_number: part.part_number,
      description: part.description,
      secondary_description: part.secondary_description ?? null,
      quantity: 1,
      unit: part.unit || 'EA',
      unit_price: part.unit_price ?? null,
      manufacturer: part.manufacturer || '',
      supplier: '',
      category: part.category || '',
      reference_designator: '',
      is_spare: 0,
      sort_order: items.length + 1,
      metadata: null,
    });
    toast.success('Part added to BOM');
  };

  const handleAddNew = () => {
    if (!currentScopePackageId || !currentLocationId) return;
    createItem({
      project_id: currentScopePackageId,
      location_id: currentLocationId,
      part_id: null,
      part_number: 'NEW-PART',
      description: 'New Item',
      secondary_description: null,
      quantity: 1,
      unit: 'EA',
      unit_price: null,
      manufacturer: '',
      supplier: '',
      category: '',
      reference_designator: '',
      is_spare: 0,
      sort_order: items.length + 1,
      metadata: null,
    });
  };

  if (!currentLocationId) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground border-2 border-dashed rounded-lg py-12">
        Select a location to view items
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Table Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => setIsSearchOpen(true)}>
            <Search className="w-4 h-4 mr-2" />
            Add from Catalog
          </Button>
          <Button size="sm" variant="outline" onClick={handleAddNew}>
            <Plus className="w-4 h-4 mr-2" />
            Add Manual
          </Button>
          <Button size="sm" variant="outline" onClick={() => setIsImportOpen(true)}>
            <FileUp className="w-4 h-4 mr-2" />
            Import BOM
          </Button>
          <Button size="sm" variant="outline" onClick={() => setIsHistoryOpen(true)}>
            <History className="w-4 h-4 mr-2" />
            History
          </Button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
            <DenseInput
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-7 h-8 text-xs"
            />
          </div>
          
          {searchTerm && (
            <Button size="sm" variant="ghost" onClick={() => setSearchTerm('')} className="h-8 px-2">
              <X className="h-3 w-3 mr-1" />
              Clear Search
            </Button>
          )}

          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 flex gap-2">
                  <Filter className="h-3 w-3" />
                  Filters
                  {(selectedManufacturers.length > 0 || selectedCategories.length > 0) && (
                    <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">
                      {selectedManufacturers.length + selectedCategories.length}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 max-h-[400px] overflow-y-auto" align="end">
                {uniqueManufacturers.length > 0 && (
                  <>
                    <DropdownMenuLabel>Manufacturers</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {uniqueManufacturers.map(mfr => (
                      <DropdownMenuCheckboxItem
                        key={mfr}
                        checked={selectedManufacturers.includes(mfr)}
                        onCheckedChange={(checked) => {
                          const next = checked 
                            ? [...selectedManufacturers, mfr] 
                            : selectedManufacturers.filter(m => m !== mfr);
                          setSelectedManufacturers(next);
                        }}
                      >
                        {mfr}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </>
                )}
                
                {uniqueCategories.length > 0 && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Categories</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {uniqueCategories.map(cat => (
                      <DropdownMenuCheckboxItem
                        key={cat}
                        checked={selectedCategories.includes(cat)}
                        onCheckedChange={(checked) => {
                          const next = checked 
                            ? [...selectedCategories, cat] 
                            : selectedCategories.filter(c => c !== cat);
                          setSelectedCategories(next);
                        }}
                      >
                        {cat}
                      </DropdownMenuCheckboxItem>
                    ))}
                  </>
                )}

                {(selectedManufacturers.length > 0 || selectedCategories.length > 0) && (
                  <>
                    <DropdownMenuSeparator />
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="w-full justify-start font-normal text-destructive hover:text-destructive"
                      onClick={() => {
                        setSelectedManufacturers([]);
                        setSelectedCategories([]);
                      }}
                    >
                      <X className="h-3 w-3 mr-2" />
                      Clear Filters
                    </Button>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {selectedItemIds.length > 0 && (
              <Button size="sm" variant="destructive" onClick={() => bulkDeleteItems(selectedItemIds)}>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete ({selectedItemIds.length})
              </Button>
            )}
            <Button size="sm" onClick={() => setIsExportOpen(true)}>
              <FileDown className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto border rounded-md">
        <DenseTable style={{ width: table.getCenterTotalSize(), tableLayout: 'fixed' }}>
          <DenseTableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <DenseTableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <DenseTableHead 
                    key={header.id}
                    className={header.column.getCanSort() ? 'cursor-pointer select-none group relative' : 'relative'}
                    style={{ width: header.getSize() }}
                  >
                    <div 
                      className="flex items-center gap-2"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {header.column.getCanSort() && (
                        <div className="w-4 h-4 flex items-center justify-center">
                          {{
                            asc: <ArrowUp className="w-3 h-3" />,
                            desc: <ArrowDown className="w-3 h-3" />,
                          }[header.column.getIsSorted() as string] ?? (
                            <ArrowUpDown className="w-3 h-3 text-muted-foreground/30 opacity-0 group-hover:opacity-100" />
                          )}
                        </div>
                      )}
                    </div>
                    {/* Resizer handle */}
                    {header.column.getCanResize() && (
                      <div
                        onMouseDown={header.getResizeHandler()}
                        onTouchStart={header.getResizeHandler()}
                        className={`absolute right-0 top-0 h-full w-1 cursor-col-resize select-none touch-none hover:bg-primary/30 ${
                          header.column.getIsResizing() ? 'bg-primary w-1' : 'bg-transparent'
                        }`}
                      />
                    )}
                  </DenseTableHead>
                ))}
              </DenseTableRow>
            ))}
          </DenseTableHeader>
          <DenseTableBody>
            {table.getRowModel().rows.map((row) => (
              <DenseTableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <DenseTableCell 
                    key={cell.id}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </DenseTableCell>
                ))}
              </DenseTableRow>
            ))}
            {filteredItems.length === 0 && (
              <DenseTableRow>
                <DenseTableCell colSpan={columns.length} className="h-24 text-center text-muted-foreground">
                  {items.length === 0 
                    ? "No items in this location." 
                    : "No items match your filters."}
                </DenseTableCell>
              </DenseTableRow>
            )}
          </DenseTableBody>
        </DenseTable>
      </div>

      <PartSearchDialog
        open={isSearchOpen}
        onOpenChange={setIsSearchOpen}
        onSelect={handlePartSelect}
      />

      <ImportDialog
        open={isImportOpen}
        onOpenChange={setIsImportOpen}
      />

      <ExportDialog
        open={isExportOpen}
        onOpenChange={setIsExportOpen}
      />

      <HistoryDialog
        open={isHistoryOpen}
        onOpenChange={setIsHistoryOpen}
      />
    </div>
  );
}
