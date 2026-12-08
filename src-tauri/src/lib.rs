#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![system_stats])
        .run(tauri::generate_context!())
        .expect("error while running PeriPhone");
}

#[derive(serde::Serialize)]
struct SystemStats { cpu_usage: f32, memory_usage: f32, disk_usage: f32, network_down: u64, temperature: Option<f32> }

#[tauri::command]
fn system_stats() -> SystemStats {
    use sysinfo::{Disks, Networks, System};
    let mut system = System::new_all();
    system.refresh_cpu_usage();
    system.refresh_memory();
    let disks = Disks::new_with_refreshed_list();
    let disk_total: u64 = disks.iter().map(|disk| disk.total_space()).sum();
    let disk_available: u64 = disks.iter().map(|disk| disk.available_space()).sum();
    let networks = Networks::new_with_refreshed_list();
    let network_down = networks.iter().map(|(_, data)| data.received()).sum();
    let components = sysinfo::Components::new_with_refreshed_list();
    let temperature = components.iter().filter_map(|component| component.temperature()).next();
    SystemStats { cpu_usage: system.global_cpu_usage(), memory_usage: system.used_memory() as f32 / system.total_memory().max(1) as f32 * 100.0, disk_usage: if disk_total == 0 { 0.0 } else { (disk_total - disk_available) as f32 / disk_total as f32 * 100.0 }, network_down, temperature }
}
