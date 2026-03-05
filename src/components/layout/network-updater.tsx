import { useEffect, useState } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { getVersion } from '@tauri-apps/api/app';
import { getCurrentWindow } from '@tauri-apps/api/window';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, AlertCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface UpdateManifest {
  version: string;
  notes: string;
  msi_filename: string;
}

export function NetworkUpdater() {
  const [update, setUpdate] = useState<UpdateManifest | null>(null);
  const [isOpen, setOpen] = useState(false);
  const [isInstalling, setInstalling] = useState(false);

  useEffect(() => {
    // Check for updates on startup
    const checkUpdate = async () => {
      try {
        const manifest = await invoke<UpdateManifest | null>('check_network_update');
        if (manifest) {
          const currentVersion = await getVersion();
          
          // Basic semver check (you can make this more robust if needed)
          if (manifest.version !== currentVersion) {
            setUpdate(manifest);
            setOpen(true);
          }
        }
      } catch (error) {
        console.warn('Network update check failed (likely no VPN/Network):', error);
      }
    };

    // Small delay to let the app finish loading
    const timer = setTimeout(checkUpdate, 3000);
    return () => clearTimeout(timer);
  }, []);

  const handleInstall = async () => {
    if (!update) return;
    setInstalling(true);
    
    try {
      toast.info('Downloading update from network...', { duration: 5000 });
      await invoke('install_network_update', { msiFilename: update.msi_filename });
      
      toast.success('Update ready! Restarting application...');
      
      // Wait a moment for the installer to launch then close app
      setTimeout(async () => {
        await getCurrentWindow().close();
      }, 2000);
    } catch (error) {
      console.error('Update installation failed:', error);
      toast.error('Failed to install update');
      setInstalling(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={isInstalling ? undefined : setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RefreshCw className="h-5 w-5 text-primary animate-spin-slow" />
            Software Update Available
          </DialogTitle>
          <DialogDescription>
            A new version of ATS CHD Tools is available on the network drive.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">New Version:</span>
            <span className="font-mono font-bold bg-primary/10 text-primary px-2 py-0.5 rounded">
              v{update?.version}
            </span>
          </div>
          
          <div className="bg-muted p-3 rounded-md text-sm">
            <div className="font-medium mb-1 flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5" />
              Release Notes
            </div>
            <p className="text-muted-foreground italic">
              {update?.notes || 'General improvements and bug fixes.'}
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isInstalling}>
            Later
          </Button>
          <Button onClick={handleInstall} disabled={isInstalling}>
            {isInstalling ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Update Now
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
