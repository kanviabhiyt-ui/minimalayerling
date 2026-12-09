#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::{sync::Mutex, time::Duration};

use serde::Serialize;
use tauri::{AppHandle, State, Url};
use tauri_plugin_updater::{Update, UpdaterExt};

const DEFAULT_UPDATE_ENDPOINT: &str =
    "https://github.com/kanviabhiyt-ui/minimalayerling/releases/latest/download/latest.json";
const DEFAULT_UPDATER_PUBKEY: &str = include_str!("../updater.pubkey");

struct PendingUpdate(Mutex<Option<Update>>);

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct DesktopUpdateStatus {
    configured: bool,
    current_version: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct DesktopUpdateInfo {
    version: String,
    current_version: String,
    body: Option<String>,
    date: Option<String>,
}

fn updater_settings() -> Option<(&'static str, &'static str)> {
    let endpoint = option_env!("MINIMALAYERLING_UPDATE_ENDPOINT")
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .unwrap_or(DEFAULT_UPDATE_ENDPOINT);
    let public_key = option_env!("MINIMALAYERLING_UPDATER_PUBKEY")
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .unwrap_or_else(|| DEFAULT_UPDATER_PUBKEY.trim());
    Some((endpoint, public_key))
}

#[tauri::command]
fn desktop_update_status() -> DesktopUpdateStatus {
    DesktopUpdateStatus {
        configured: updater_settings().is_some(),
        current_version: env!("CARGO_PKG_VERSION").to_owned(),
    }
}

#[tauri::command]
async fn check_for_desktop_update(
    app: AppHandle,
    pending_update: State<'_, PendingUpdate>,
) -> Result<Option<DesktopUpdateInfo>, String> {
    let Some((endpoint, public_key)) = updater_settings() else {
        return Ok(None);
    };
    let endpoint = endpoint.parse::<Url>().map_err(|error| error.to_string())?;

    let update = app
        .updater_builder()
        .endpoints(vec![endpoint])
        .map_err(|error| error.to_string())?
        .pubkey(public_key)
        .timeout(Duration::from_secs(30))
        .build()
        .map_err(|error| error.to_string())?
        .check()
        .await
        .map_err(|error| error.to_string())?;

    let metadata = update.as_ref().map(|available| DesktopUpdateInfo {
        version: available.version.clone(),
        current_version: available.current_version.clone(),
        body: available.body.clone(),
        date: available.date.map(|date| date.to_string()),
    });

    *pending_update.0.lock().map_err(|_| "The updater is busy. Please try again.")? = update;
    Ok(metadata)
}

#[tauri::command]
async fn install_desktop_update(
    _app: AppHandle,
    pending_update: State<'_, PendingUpdate>,
) -> Result<(), String> {
    let update = pending_update
        .0
        .lock()
        .map_err(|_| "The updater is busy. Please try again.")?
        .take()
        .ok_or("Check for an update before installing it.")?;

    update
        .download_and_install(|_, _| {}, || {})
        .await
        .map_err(|error| error.to_string())?;

    #[cfg(not(target_os = "windows"))]
    _app.restart();

    Ok(())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .manage(PendingUpdate(Mutex::new(None)))
        .invoke_handler(tauri::generate_handler![
            desktop_update_status,
            check_for_desktop_update,
            install_desktop_update
        ])
        .run(tauri::generate_context!())
        .expect("failed to run minimalayerling");
}
