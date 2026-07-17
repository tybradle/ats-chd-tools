import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useBOMStore } from '@/stores/bom-store';
import { toast } from 'sonner';
import { History, RotateCcw, Loader2 } from 'lucide-react';
import type { BOMItemSnapshot } from '@/types/bom';

interface HistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatRelativeTime(dateStr: string): string {
  // SQLite CURRENT_TIMESTAMP is UTC without a timezone suffix - normalize before parsing
  const date = new Date(dateStr.includes('Z') ? dateStr : `${dateStr.replace(' ', 'T')}Z`);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.round(diffMs / 60000);

  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin} minute${diffMin === 1 ? '' : 's'} ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr} hour${diffHr === 1 ? '' : 's'} ago`;
  const diffDay = Math.round(diffHr / 24);
  if (diffDay < 7) return `${diffDay} day${diffDay === 1 ? '' : 's'} ago`;
  return date.toLocaleDateString();
}

export function HistoryDialog({ open, onOpenChange }: HistoryDialogProps) {
  const { currentLocationId, snapshots, snapshotsLoading, loading, loadSnapshots, restoreSnapshot } = useBOMStore();
  const [restoreTarget, setRestoreTarget] = useState<BOMItemSnapshot | null>(null);

  useEffect(() => {
    if (open && currentLocationId) {
      loadSnapshots(currentLocationId);
    }
  }, [open, currentLocationId, loadSnapshots]);

  const handleConfirmRestore = async () => {
    if (!restoreTarget) return;
    try {
      await restoreSnapshot(restoreTarget.id);
      toast.success(`Restored ${restoreTarget.item_count} items from ${formatRelativeTime(restoreTarget.created_at)}`);
      setRestoreTarget(null);
    } catch (error) {
      console.error('Restore error:', error);
      toast.error('Restore failed');
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="w-5 h-5" />
              Location History
            </DialogTitle>
            <DialogDescription>
              Snapshots are saved automatically before an import, replace, or restore in this location.
            </DialogDescription>
          </DialogHeader>

          {snapshotsLoading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading history...
            </div>
          ) : snapshots.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No history yet for this location. History is created automatically the next time you import or restore items.
            </p>
          ) : (
            <ScrollArea className="max-h-96">
              <div className="space-y-2 pr-3">
                {snapshots.map((snapshot) => (
                  <div
                    key={snapshot.id}
                    className="flex items-center justify-between gap-3 rounded-md border p-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{snapshot.label}</div>
                      <div className="text-xs text-muted-foreground">
                        {snapshot.item_count} item{snapshot.item_count === 1 ? '' : 's'} &middot; {formatRelativeTime(snapshot.created_at)}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={loading}
                      onClick={() => setRestoreTarget(snapshot)}
                    >
                      <RotateCcw className="w-3.5 h-3.5 mr-2" />
                      Restore
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!restoreTarget} onOpenChange={(open) => !open && setRestoreTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restore Snapshot</AlertDialogTitle>
            <AlertDialogDescription>
              Restore the snapshot from {restoreTarget ? formatRelativeTime(restoreTarget.created_at) : ''} ({restoreTarget?.item_count} items)?
              This will replace the current items in this location. The current items will first be saved
              as a new history entry, so this can also be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmRestore} disabled={loading}>
              Restore
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
