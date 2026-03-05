use serde::{Deserialize, Serialize};
use std::fs;
use std::process::Command;

const NETWORK_PATH: &str = r"\\atsna\ats\operations\cambridge\MECH DESIGN E&C\CHD_tools";

#[derive(Serialize, Deserialize, Debug)]
pub struct UpdateManifest {
    pub version: String,
    pub notes: String,
    pub msi_filename: String,
}

#[tauri::command]
pub async fn check_network_update() -> Result<Option<UpdateManifest>, String> {
    let manifest_path = format!(r"{}\update.json", NETWORK_PATH);
    
    // Check if network path is accessible
    if !std::path::Path::new(&manifest_path).exists() {
        return Ok(None);
    }

    let content = fs::read_to_string(&manifest_path)
        .map_err(|e| format!("Failed to read update manifest: {}", e))?;
    
    let manifest: UpdateManifest = serde_json::from_str(&content)
        .map_err(|e| format!("Failed to parse update manifest: {}", e))?;

    Ok(Some(manifest))
}

#[tauri::command]
pub async fn install_network_update(msi_filename: String) -> Result<(), String> {
    let source_path = format!(r"{}\{}", NETWORK_PATH, msi_filename);
    let temp_dir = std::env::temp_dir();
    let target_path = temp_dir.join(&msi_filename);

    // 1. Copy MSI from network to local Temp
    fs::copy(&source_path, &target_path)
        .map_err(|e| format!("Failed to copy installer from network: {}", e))?;

    // 2. Launch the MSI in passive mode (shows progress but no clicks required)
    // /passive = Automated installation
    // /norestart = Don't reboot Windows automatically
    Command::new("msiexec")
        .arg("/i")
        .arg(&target_path)
        .arg("/passive")
        .arg("/norestart")
        .spawn()
        .map_err(|e| format!("Failed to launch installer: {}", e))?;

    // 3. The frontend should handle exiting the app after this returns
    Ok(())
}
