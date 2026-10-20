fn main() {
    println!("cargo:rerun-if-env-changed=MINIMALAYERLING_UPDATE_ENDPOINT");
    println!("cargo:rerun-if-env-changed=MINIMALAYERLING_UPDATER_PUBKEY");
    tauri_build::build()
}
