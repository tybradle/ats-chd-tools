import { useMemo } from 'react';
import { useLoadCalcProjectStore } from '@/stores/load-calc-project-store';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Zap, Thermometer, Box } from 'lucide-react';

export function EnclosureSummary() {
  const { currentLocation, voltageTables } = useLoadCalcProjectStore();

  const summary = useMemo(() => {
    if (!currentLocation) return null;

    // In a real implementation, we would want results from the DB or calculated in the store
    // for ALL tables in this location. For now, we'll sum what's in the store if it's available.
    // NOTE: This will only show totals for tables that have been "Calculated" in the current session
    // unless we fetch results for all tables in the location.
    
    // Future improvement: Store should manage project-wide results aggregation.
    return {
      name: currentLocation.name,
      tableCount: voltageTables.length,
    };
  }, [currentLocation, voltageTables]);

  if (!summary) return null;

  return (
    <div className="flex items-center gap-4 bg-muted/30 px-4 py-2 rounded-lg border border-border/50">
      <div className="flex items-center gap-2 pr-4 border-r border-border">
        <Box className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm font-semibold truncate max-w-[150px]">
          {summary.name}
        </span>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex flex-col">
          <span className="text-[10px] uppercase text-muted-foreground font-bold leading-tight">Tables</span>
          <span className="text-sm font-mono">{summary.tableCount}</span>
        </div>

        {/* 
          Placeholder for Aggregated Totals. 
          To do this correctly, we need a query that sums load_calc_results 
          for all voltage_tables where location_id = currentLocation.id
        */}
        <div className="flex flex-col opacity-50 italic">
          <span className="text-[10px] uppercase text-muted-foreground font-bold leading-tight">Total Load</span>
          <span className="text-xs text-muted-foreground truncate">Select table to view</span>
        </div>
      </div>
      
      <div className="ml-auto flex items-center gap-2">
        <Badge variant="secondary" className="bg-blue-500/10 text-blue-600 border-blue-200 text-[10px] uppercase tracking-wider">
          Enclosure View
        </Badge>
      </div>
    </div>
  );
}
