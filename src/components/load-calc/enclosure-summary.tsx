import { useMemo } from 'react';
import { useLoadCalcProjectStore } from '@/stores/load-calc-project-store';
import { Box } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function EnclosureSummary() {
  const { currentLocation, voltageTables } = useLoadCalcProjectStore();

  const summary = useMemo(() => {
    if (!currentLocation) return null;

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
