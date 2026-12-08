#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![system_stats])
        .run(tauri::generate_context!())
        .expect("error while running PeriPhone");
}

#[derive(serde::Serialize)]
struct SystemStats { cpu_usage: f32, memory_usage: f32, network_down: u64, network_up: u64, uptime: u64, temperature: Option<f32> }

#[tauri::command]
fn system_stats() -> SystemStats {
    use sysinfo::{Networks, System};
    let mut system = System::new_all();
    system.refresh_cpu_usage();
    system.refresh_memory();
    let networks = Networks::new_with_refreshed_list();
    let network_down = networks.iter().map(|(_, data)| data.received()).sum();
    let network_up = networks.iter().map(|(_, data)| data.transmitted()).sum();
    let components = sysinfo::Components::new_with_refreshed_list();
    let temperature = components.iter().filter_map(|component| component.temperature()).find(|value| *value > 1.0);
    SystemStats { cpu_usage: system.global_cpu_usage(), memory_usage: system.used_memory() as f32 / system.total_memory().max(1) as f32 * 100.0, network_down, network_up, uptime: System::uptime(), temperature }
}
