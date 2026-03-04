import { useEffect } from "react";
import { usePartsStore } from "@/stores/parts-store";
import { EditableCell } from "@/components/shared/editable-cell";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import type { PartWithManufacturer } from "@/types/parts";
import { ElectricalSpecsTable } from "./electrical-specs-table";

interface PartDetailPanelProps {
  partId: number;
  part: PartWithManufacturer;
}

function FieldRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-muted-foreground w-28 shrink-0 text-right">{label}:</span>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

export function PartDetailPanel({ partId, part }: PartDetailPanelProps) {
  const {
    manufacturers,
    categories,
    updatePartInline,
    electricalCache,
    electricalLoading,
    loadElectricalForPart,
  } = usePartsStore();

  useEffect(() => {
    loadElectricalForPart(partId);
  }, [partId, loadElectricalForPart]);

  const electricalData = electricalCache[partId];
  const isLoadingElectrical = electricalLoading[partId];

  const handleFieldSave = (field: string, rawValue: string) => {
    let value: unknown = rawValue || null;
    if (field === 'manufacturer_id' || field === 'category_id') {
      value = rawValue ? Number(rawValue) : null;
    }
    updatePartInline(partId, { [field]: value } as any);
  };

  return (
    <div className="p-4 space-y-4 border-t border-dashed">
      {/* Base Part Fields */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Part Details
        </h4>
        <div className="grid grid-cols-2 gap-x-8 gap-y-1">
          <FieldRow label="Part Number">
            <EditableCell
              value={part.part_number}
              onSave={(v) => handleFieldSave("part_number", v)}
            />
          </FieldRow>
          <FieldRow label="Manufacturer">
            <Select
              value={part.manufacturer_id.toString()}
              onValueChange={(v) => handleFieldSave("manufacturer_id", v)}
            >
              <SelectTrigger className="h-7 text-xs border-transparent bg-transparent hover:border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {manufacturers.map((m) => (
                  <SelectItem key={m.id} value={m.id.toString()} className="text-xs">
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldRow>
          <FieldRow label="Description">
            <EditableCell
              value={part.description}
              onSave={(v) => handleFieldSave("description", v)}
            />
          </FieldRow>
          <FieldRow label="2nd Description">
            <EditableCell
              value={part.secondary_description || ""}
              placeholder="--"
              onSave={(v) => handleFieldSave("secondary_description", v)}
            />
          </FieldRow>
          <FieldRow label="Category">
            <Select
              value={part.category_id?.toString() || "0"}
              onValueChange={(v) =>
                handleFieldSave("category_id", v === "0" ? "" : v)
              }
            >
              <SelectTrigger className="h-7 text-xs border-transparent bg-transparent hover:border-input">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0" className="text-xs">None</SelectItem>
                {categories.map((c) => (
                  <SelectItem key={c.id} value={c.id.toString()} className="text-xs">
                    {c.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FieldRow>
          <FieldRow label="Unit">
            <EditableCell
              value={part.unit}
              onSave={(v) => handleFieldSave("unit", v)}
            />
          </FieldRow>
        </div>
      </div>

      {/* Electrical Specifications */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Electrical Specifications
        </h4>
        {isLoadingElectrical ? (
          <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading electrical data...
          </div>
        ) : (
          <ElectricalSpecsTable
            partId={partId}
            specs={electricalData || []}
          />
        )}
      </div>
    </div>
  );
}
