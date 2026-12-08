import { useEffect, useState } from "react";
import { Activity, Clock3, Cpu, HardDrive, MemoryStick, MonitorUp, Music2, Pause, Play, SkipBack, SkipForward, Wifi } from "lucide-react";
import { currentPlayback, isSpotifyConnected, login, playbackAction, type SpotifyPlayback } from "./spotify";
import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { readHardwareTemperatures } from "./hardware";

type Mode = "dashboard" | "now-playing" | "clock";

const track = { title: "Midnight City", artist: "M83", album: "Hurry Up, We're Dreaming", art: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=80" };

function Stat({ icon: Icon, label, value }: { icon: typeof Cpu; label: string; value: string }) {
  return <div className="stat"><Icon size={16} /><span>{label}</span><strong>{value}</strong></div>;
}
type Stats = { cpu_usage: number; memory_usage: number; network_down: number; network_up: number; uptime: number; temperature?: number };

export function App() {
  const [mode, setMode] = useState<Mode>("dashboard");
  const [playing, setPlaying] = useState(true);
  const [liveTrack, setLiveTrack] = useState<SpotifyPlayback | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [hardwareTemps, setHardwareTemps] = useState<{ cpu?: number; gpu?: number }>({});
  const [time, setTime] = useState(new Date());
  const [connected, setConnected] = useState(isSpotifyConnected());

  useEffect(() => { const timer = window.setInterval(() => setTime(new Date()), 1000); return () => window.clearInterval(timer); }, []);
  useEffect(() => { const refresh = () => currentPlayback().then((value) => { setLiveTrack(value); if (value) setPlaying(value.playing); }).catch(() => undefined); refresh(); const timer = window.setInterval(refresh, 5000); return () => window.clearInterval(timer); }, [connected]);
  useEffect(() => { let previous: Stats | null = null; const refresh = () => invoke<Stats>("system_stats").then((value) => { if (previous) { const down = Math.max(0, value.network_down - previous.network_down) / 2; const up = Math.max(0, value.network_up - previous.network_up) / 2; setStats({ ...value, network_down: down, network_up: up }); } else { setStats({ ...value, network_down: 0, network_up: 0 }); } previous = value; }).catch(() => undefined); refresh(); const timer = window.setInterval(refresh, 2000); return () => window.clearInterval(timer); }, []);
  useEffect(() => { const refresh = () => readHardwareTemperatures().then(setHardwareTemps); refresh(); const timer = window.setInterval(refresh, 3000); return () => window.clearInterval(timer); }, []);
  const activeTrack = liveTrack || track;
  const control = async (action: "play" | "pause" | "next" | "previous") => { if (!connected) return; await playbackAction(action); const value = await currentPlayback(); setLiveTrack(value); if (value) setPlaying(value.playing); };
  const toggleFullscreen = async () => { const next = !fullscreen; const window = getCurrentWindow(); await window.setFullscreen(next); await window.setDecorations(!next); setFullscreen(next); };

  return <main className={`app mode-${mode}`}>
    <header className="topbar"><div className="brand"><Activity size={18} /> PERIPHONE</div><div className="header-actions"><div className="connection"><Wifi size={14} /> PC CONNECTED</div><button className="spotify-login" onClick={() => login().catch(console.error)}>{connected ? "SPOTIFY CONNECTED" : "CONNECT SPOTIFY"}</button><button className="fullscreen-button" onClick={toggleFullscreen}>{fullscreen ? "EXIT FULLSCREEN" : "FULLSCREEN"}</button></div></header>
    {mode === "clock" ? <section className="clock-view"><span className="eyebrow">PERIPHONE // LOCAL TIME</span><time>{time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time><span>{time.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" })}</span></section> : <>
      <section className="hero"><div className="art-wrap"><img src={activeTrack.art} alt="Album artwork" /></div><div className="track-info"><span className="eyebrow">{liveTrack ? "NOW PLAYING" : "SPOTIFY NOT PLAYING"}</span><h1>{activeTrack.title}</h1><p>{activeTrack.artist} <span>·</span> {activeTrack.album}</p><div className="progress"><div className="progress-fill" style={{ width: `${liveTrack?.duration ? (liveTrack.progress / liveTrack.duration) * 100 : 55}%` }} /></div><div className="times"><span>{liveTrack ? `${Math.floor(liveTrack.progress / 60000)}:${String(Math.floor(liveTrack.progress / 1000) % 60).padStart(2, "0")}` : "2:14"}</span><span>{liveTrack ? `${Math.floor(liveTrack.duration / 60000)}:${String(Math.floor(liveTrack.duration / 1000) % 60).padStart(2, "0")}` : "4:03"}</span></div><div className="controls"><button aria-label="Previous" onClick={() => control("previous")}><SkipBack size={18} /></button><button className="play" aria-label={playing ? "Pause" : "Play"} onClick={() => { setPlaying(!playing); control(playing ? "pause" : "play"); }}>{playing ? <Pause size={22} /> : <Play size={22} />}</button><button aria-label="Next" onClick={() => control("next")}><SkipForward size={18} /></button></div></div></section>
      <section className="stats"><Stat icon={Cpu} label="CPU" value={stats ? `${Math.round(stats.cpu_usage)}%` : "—"} /><Stat icon={MemoryStick} label="MEMORY" value={stats ? `${Math.round(stats.memory_usage)}%` : "—"} /><Stat icon={Activity} label="CPU TEMP" value={hardwareTemps.cpu !== undefined ? `${Math.round(hardwareTemps.cpu)}°C` : "N/A"} /><Stat icon={MonitorUp} label="GPU TEMP" value={hardwareTemps.gpu !== undefined ? `${Math.round(hardwareTemps.gpu)}°C` : "N/A"} /><Stat icon={Wifi} label="DOWN" value={stats ? `${(stats.network_down / 1024).toFixed(0)} KB/s` : "—"} /></section>
    </>}
    <footer><div className="clock"><Clock3 size={15} /> {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div><div className="mode-switcher"><button className={mode === "dashboard" ? "active" : ""} onClick={() => setMode("dashboard")}>DASHBOARD</button><button className={mode === "now-playing" ? "active" : ""} onClick={() => setMode("now-playing")}>NOW PLAYING</button><button className={mode === "clock" ? "active" : ""} onClick={() => setMode("clock")}>CLOCK</button></div><span className="prototype"><Music2 size={14} /> MOCK DATA</span></footer>
  </main>;
}
