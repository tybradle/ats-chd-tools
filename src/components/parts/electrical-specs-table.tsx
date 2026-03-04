import { useState } from "react";
import { usePartsStore } from "@/stores/parts-store";
import {
  DenseTable,
  DenseTableHeader,
  DenseTableBody,
  DenseTableHead,
  DenseTableRow,
  DenseTableCell,
} from "@/components/ui/dense-table";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EditableCell } from "@/components/shared/editable-cell";
import { Trash2, Plus } from "lucide-react";
import type { PartElectrical } from "@/types/parts";
import { VOLTAGE_TYPES } from "@/types/parts";

interface ElectricalSpecsTableProps {
  partId: number;
  specs: PartElectrical[];
}

export function ElectricalSpecsTable({ partId, specs }: ElectricalSpecsTableProps) {
  const { upsertElectrical, deleteElectrical } = usePartsStore();
  const [newVoltageType, setNewVoltageType] = useState("");

  const existingTypes = new Set(specs.map((s) => s.voltage_type));
  const availableTypes = VOLTAGE_TYPES.filter((vt) => !existingTypes.has(vt));

  const handleFieldSave = (
    spec: PartElectrical,
    field: string,
    rawValue: string
  ) => {
    let parsedValue: number | null = null;
    if (rawValue.trim() !== "" && rawValue.trim() !== "-") {
      const n = parseFloat(rawValue);
      if (isNaN(n)) return;
      parsedValue = n;
    }

    // Utilization: display 0-100, store 0.0-1.0
    if (field === "utilization_default" && parsedValue !== null) {
      parsedValue = parsedValue / 100;
    }

    upsertElectrical({
      part_id: partId,
      voltage_type: spec.voltage_type,
      voltage: spec.voltage,
      phase: spec.phase,
      amperage: spec.amperage,
      wattage: spec.wattage,
      heat_dissipation_btu: spec.heat_dissipation_btu,
      max_temp_c: spec.max_temp_c,
      utilization_default: spec.utilization_default,
      sccr_rating: spec.sccr_rating,
      [field]: parsedValue,
    });
  };

  const handleAddVoltageType = () => {
    if (!newVoltageType) return;
    upsertElectrical({
      part_id: partId,
      voltage_type: newVoltageType,
    });
    setNewVoltageType("");
  };

  const formatUtil = (val: number | null) => {
    if (val == null) return "";
    return String(Math.round(val * 100));
  };

  const formatNum = (val: number | null) => {
    if (val == null) return "";
    return String(val);
  };

  if (specs.length === 0 && availableTypes.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-2">
        No voltage types available.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {specs.length === 0 ? (
        <p className="text-sm text-muted-foreground py-2">
          No electrical specifications. Add a voltage type to get started.
        </p>
      ) : (
        <DenseTable className="max-h-none">
          <DenseTableHeader>
            <DenseTableRow>
              <DenseTableHead className="text-xs">Voltage Type</DenseTableHead>
              <DenseTableHead className="text-xs">Amperage (A)</DenseTableHead>
              <DenseTableHead className="text-xs">Wattage (W)</DenseTableHead>
              <DenseTableHead className="text-xs">Heat Diss. (BTU)</DenseTableHead>
              <DenseTableHead className="text-xs">Max Temp (C)</DenseTableHead>
              <DenseTableHead className="text-xs">Util. (%)</DenseTableHead>
              <DenseTableHead className="text-xs">SCCR (kA)</DenseTableHead>
              <DenseTableHead className="text-xs w-10" />
            </DenseTableRow>
          </DenseTableHeader>
          <DenseTableBody>
            {specs.map((spec) => (
              <DenseTableRow key={spec.voltage_type}>
                <DenseTableCell className="text-xs font-mono font-medium">
                  {spec.voltage_type}
                </DenseTableCell>
                <DenseTableCell>
                  <EditableCell
                    type="number"
                    value={formatNum(spec.amperage)}
                    placeholder="--"
                    step={0.1}
                    min={0}
                    onSave={(v) => handleFieldSave(spec, "amperage", v)}
                  />
                </DenseTableCell>
                <DenseTableCell>
                  <EditableCell
                    type="number"
                    value={formatNum(spec.wattage)}
                    placeholder="--"
                    step={0.1}
                    min={0}
                    onSave={(v) => handleFieldSave(spec, "wattage", v)}
                  />
                </DenseTableCell>
                <DenseTableCell>
                  <EditableCell
                    type="number"
                    value={formatNum(spec.heat_dissipation_btu)}
                    placeholder="--"
                    step={0.1}
                    min={0}
                    onSave={(v) => handleFieldSave(spec, "heat_dissipation_btu", v)}
                  />
                </DenseTableCell>
                <DenseTableCell>
                  <EditableCell
                    type="number"
                    value={formatNum(spec.max_temp_c)}
                    placeholder="--"
                    step={1}
                    onSave={(v) => handleFieldSave(spec, "max_temp_c", v)}
                  />
                </DenseTableCell>
                <DenseTableCell>
                  <EditableCell
                    type="number"
                    value={formatUtil(spec.utilization_default)}
                    placeholder="--"
                    step={1}
                    min={0}
                    max={100}
                    onSave={(v) => handleFieldSave(spec, "utilization_default", v)}
                  />
                </DenseTableCell>
                <DenseTableCell>
                  <EditableCell
                    type="number"
                    value={formatNum(spec.sccr_rating)}
                    placeholder="--"
                    step={0.1}
                    min={0}
                    onSave={(v) => handleFieldSave(spec, "sccr_rating", v)}
                  />
                </DenseTableCell>
                <DenseTableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-destructive hover:text-destructive-foreground"
                    onClick={() => deleteElectrical(partId, spec.voltage_type)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </DenseTableCell>
              </DenseTableRow>
            ))}
          </DenseTableBody>
        </DenseTable>
      )}

      {availableTypes.length > 0 && (
        <div className="flex items-center gap-2">
          <Select value={newVoltageType} onValueChange={setNewVoltageType}>
            <SelectTrigger className="h-7 w-[160px] text-xs">
              <SelectValue placeholder="Select voltage type" />
            </SelectTrigger>
            <SelectContent>
              {availableTypes.map((vt) => (
                <SelectItem key={vt} value={vt} className="text-xs">
                  {vt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-xs"
            disabled={!newVoltageType}
            onClick={handleAddVoltageType}
          >
            <Plus className="h-3 w-3 mr-1" /> Add
          </Button>
        </div>
      )}
    </div>
  );
}
