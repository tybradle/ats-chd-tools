import { useMemo } from 'react';
import type { PreviewLineItem } from '@/stores/load-calc-import-store';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Box } from 'lucide-react';

interface EnclosurePivotSummaryProps {
  items: PreviewLineItem[];
}

export function EnclosurePivotSummary({ items }: EnclosurePivotSummaryProps) {
  const groups = useMemo(() => {
    const map = new Map<string, { matched: number; manual: number; total: number }>();
    
    for (const item of items) {
      const loc = item.mountingLocation || 'Unassigned';
      const existing = map.get(loc) || { matched: 0, manual: 0, total: 0 };
      
      if (item.source === 'matched') existing.matched++;
      else existing.manual++;
      
      existing.total++;
      map.set(loc, existing);
    }
    
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [items]);

  if (items.length === 0) return null;

  return (
    <div className="border rounded-md overflow-hidden">
      <div className="bg-muted/50 px-3 py-2 border-b flex items-center gap-2">
        <Box className="h-4 w-4 text-muted-foreground" />
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Import Pivot Summary (by Enclosure)</span>
      </div>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-8 text-[10px]">Mounting Location</TableHead>
            <TableHead className="h-8 text-[10px] text-right">Matched</TableHead>
            <TableHead className="h-8 text-[10px] text-right">Manual</TableHead>
            <TableHead className="h-8 text-[10px] text-right">Total Items</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {groups.map(([loc, stats]) => (
            <TableRow key={loc} className="h-8 py-0">
              <TableCell className="py-1 text-xs font-medium">{loc}</TableCell>
              <TableCell className="py-1 text-xs text-right text-green-600">{stats.matched}</TableCell>
              <TableCell className="py-1 text-xs text-right text-blue-600">{stats.manual}</TableCell>
              <TableCell className="py-1 text-xs text-right font-mono font-bold">{stats.total}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
