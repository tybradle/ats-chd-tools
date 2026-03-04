import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
  getSortedRowModel,
  type SortingState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useState, useEffect, useCallback, useRef } from "react";
import { usePartsStore } from "@/stores/parts-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Trash2, Search, Filter, X, ChevronDown, ChevronRight } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { PartWithManufacturer } from "@/types/parts";
import { PartDetailPanel } from "./part-detail-panel";

const columnHelper = createColumnHelper<PartWithManufacturer>();

export function PartsTable() {
  const {
    parts,
    manufacturers,
    deletePart,
    searchQuery,
    setSearchQuery,
    selectedManufacturerIds,
    setManufacturerFilter,
    clearFilters,
    searchParts,
    isLoading,
  } = usePartsStore();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [partToDelete, setPartToDelete] = useState<number | null>(null);
  const [expandedParts, setExpandedParts] = useState<Set<number>>(new Set());
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const toggleExpand = useCallback((partId: number) => {
    setExpandedParts((prev) => {
      const next = new Set(prev);
      if (next.has(partId)) {
        next.delete(partId);
      } else {
        next.add(partId);
      }
      return next;
    });
  }, []);

  const columns = [
    columnHelper.display({
      id: "expand",
      header: () => <span className="w-8" />,
      cell: (info) => {
        const isExpanded = expandedParts.has(info.row.original.id);
        return (
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={(e) => {
              e.stopPropagation();
              toggleExpand(info.row.original.id);
            }}
          >
            {isExpanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
          </Button>
        );
      },
      size: 40,
    }),
    columnHelper.accessor("part_number", {
      header: "Part Number",
      cell: (info) => <span className="font-medium">{info.getValue()}</span>,
    }),
    columnHelper.accessor("manufacturer_name", {
      header: "Manufacturer",
    }),
    columnHelper.accessor("description", {
      header: "Description",
      cell: (info) => (
        <div className="max-w-[300px] truncate" title={info.getValue()}>
          {info.getValue()}
        </div>
      ),
    }),
    columnHelper.accessor("unit", {
      header: "Unit",
    }),
    columnHelper.display({
      id: "actions",
      cell: (info) => (
        <div className="flex gap-2 justify-end">
          <AlertDialog
            open={partToDelete === info.row.original.id}
            onOpenChange={(open) => !open && setPartToDelete(null)}
          >
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-destructive hover:text-destructive-foreground"
                onClick={() => setPartToDelete(info.row.original.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Part</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete{" "}
                  {info.row.original.part_number}? This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
                  onClick={async () => {
                    await deletePart(info.row.original.id);
                    setPartToDelete(null);
                    setExpandedParts((prev) => {
                      const next = new Set(prev);
                      next.delete(info.row.original.id);
                      return next;
                    });
                  }}
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ),
    }),
  ];

  const table = useReactTable({
    data: parts,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    state: {
      sorting,
    },
  });

  const rows = table.getRowModel().rows;

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize: () => 40,
    overscan: 10,
  });

  // Re-measure when expanded parts change
  useEffect(() => {
    virtualizer.measure();
  }, [expandedParts, virtualizer]);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      searchParts({
        query: searchQuery,
        manufacturerIds: selectedManufacturerIds,
      });
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedManufacturerIds, searchParts]);

  const virtualItems = virtualizer.getVirtualItems();
  const paddingTop =
    virtualItems.length > 0 ? virtualItems[0].start : 0;
  const paddingBottom =
    virtualItems.length > 0
      ? virtualizer.getTotalSize() - virtualItems[virtualItems.length - 1].end
      : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search parts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8"
          />
        </div>

        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="flex gap-2">
                <Filter className="h-4 w-4" />
                Manufacturers
                {selectedManufacturerIds.length > 0 && (
                  <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                    {selectedManufacturerIds.length}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className="w-56 max-h-[300px] overflow-y-auto"
              align="end"
            >
              <DropdownMenuLabel>Filter by Manufacturer</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {manufacturers.length === 0 ? (
                <div className="px-2 py-1.5 text-sm text-muted-foreground">
                  No manufacturers
                </div>
              ) : (
                manufacturers.map((mfr) => (
                  <DropdownMenuCheckboxItem
                    key={mfr.id}
                    checked={selectedManufacturerIds.includes(mfr.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setManufacturerFilter([
                          ...selectedManufacturerIds,
                          mfr.id,
                        ]);
                      } else {
                        setManufacturerFilter(
                          selectedManufacturerIds.filter(
                            (id) => id !== mfr.id
                          )
                        );
                      }
                    }}
                  >
                    {mfr.name}
                  </DropdownMenuCheckboxItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {(searchQuery || selectedManufacturerIds.length > 0) && (
            <Button variant="ghost" onClick={clearFilters} className="px-2">
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-md border">
        <div
          ref={scrollContainerRef}
          className="overflow-auto"
          style={{ maxHeight: "70vh" }}
        >
          <table className="w-full caption-bottom text-sm">
            <thead className="sticky top-0 bg-background z-10 [&_tr]:border-b">
              {table.getHeaderGroups().map((headerGroup) => (
                <tr key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <th
                      key={header.id}
                      className="h-10 px-2 text-left align-middle font-medium text-muted-foreground whitespace-nowrap"
                      style={
                        header.column.columnDef.size
                          ? { width: header.column.columnDef.size }
                          : undefined
                      }
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>

            {isLoading ? (
              <tbody>
                <tr>
                  <td
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                      Searching...
                    </div>
                  </td>
                </tr>
              </tbody>
            ) : rows.length === 0 ? (
              <tbody>
                <tr>
                  <td
                    colSpan={columns.length}
                    className="h-24 text-center"
                  >
                    No parts found.
                  </td>
                </tr>
              </tbody>
            ) : (
              <>
                {paddingTop > 0 && (
                  <tbody>
                    <tr>
                      <td style={{ height: paddingTop }} />
                    </tr>
                  </tbody>
                )}

                {virtualItems.map((virtualRow) => {
                  const row = rows[virtualRow.index];
                  const part = row.original;
                  const isExpanded = expandedParts.has(part.id);

                  return (
                    <tbody
                      key={row.id}
                      ref={virtualizer.measureElement}
                      data-index={virtualRow.index}
                    >
                      <tr
                        className="hover:bg-muted/50 border-b transition-colors cursor-pointer"
                        onClick={() => toggleExpand(part.id)}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <td
                            key={cell.id}
                            className="p-2 align-middle whitespace-nowrap"
                            onClick={
                              cell.column.id === "actions"
                                ? (e) => e.stopPropagation()
                                : undefined
                            }
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </td>
                        ))}
                      </tr>
                      {isExpanded && (
                        <tr className="bg-muted/20">
                          <td
                            colSpan={columns.length}
                            className="p-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <PartDetailPanel partId={part.id} part={part} />
                          </td>
                        </tr>
                      )}
                    </tbody>
                  );
                })}

                {paddingBottom > 0 && (
                  <tbody>
                    <tr>
                      <td style={{ height: paddingBottom }} />
                    </tr>
                  </tbody>
                )}
              </>
            )}
          </table>
        </div>
      </div>

      <div className="flex items-center justify-between px-1 py-2 text-sm text-muted-foreground">
        <span>{parts.length} parts</span>
        {expandedParts.size > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpandedParts(new Set())}
          >
            Collapse All
          </Button>
        )}
      </div>
    </div>
  );
}
