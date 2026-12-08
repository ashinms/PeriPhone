import { useEffect, useState } from "react";
import { Activity, Clock3, Cpu, HardDrive, MemoryStick, MonitorUp, Music2, Pause, Play, SkipBack, SkipForward, Wifi } from "lucide-react";
import { isSpotifyConnected, login } from "./spotify";

type Mode = "dashboard" | "now-playing" | "clock";

const track = { title: "Midnight City", artist: "M83", album: "Hurry Up, We're Dreaming", art: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=900&q=80" };

function Stat({ icon: Icon, label, value }: { icon: typeof Cpu; label: string; value: string }) {
  return <div className="stat"><Icon size={16} /><span>{label}</span><strong>{value}</strong></div>;
}

export function App() {
  const [mode, setMode] = useState<Mode>("dashboard");
  const [playing, setPlaying] = useState(true);
  const [time, setTime] = useState(new Date());
  const [connected, setConnected] = useState(isSpotifyConnected());

  useEffect(() => { const timer = window.setInterval(() => setTime(new Date()), 1000); return () => window.clearInterval(timer); }, []);

  return <main className={`app mode-${mode}`}>
    <header className="topbar"><div className="brand"><Activity size={18} /> PERIPHONE</div><div className="connection"><Wifi size={14} /> PC CONNECTED</div><button className="spotify-login" onClick={() => login().catch(console.error)}>{connected ? "SPOTIFY CONNECTED" : "CONNECT SPOTIFY"}</button></header>
    {mode === "clock" ? <section className="clock-view"><span className="eyebrow">PERIPHONE // LOCAL TIME</span><time>{time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</time><span>{time.toLocaleDateString([], { weekday: "long", month: "short", day: "numeric" })}</span></section> : <>
      <section className="hero"><div className="art-wrap"><img src={track.art} alt="Album artwork" /></div><div className="track-info"><span className="eyebrow">NOW PLAYING</span><h1>{track.title}</h1><p>{track.artist} <span>·</span> {track.album}</p><div className="progress"><div className="progress-fill" /></div><div className="times"><span>2:14</span><span>4:03</span></div><div className="controls"><button aria-label="Previous"><SkipBack size={18} /></button><button className="play" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}>{playing ? <Pause size={22} /> : <Play size={22} />}</button><button aria-label="Next"><SkipForward size={18} /></button></div></div></section>
      <section className="stats"><Stat icon={Cpu} label="CPU" value="42%" /><Stat icon={MemoryStick} label="MEMORY" value="68%" /><Stat icon={MonitorUp} label="GPU" value="31%" /><Stat icon={HardDrive} label="DISK" value="24%" /><Stat icon={Wifi} label="NET" value="1.2 MB/s" /></section>
    </>}
    <footer><div className="clock"><Clock3 size={15} /> {time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div><div className="mode-switcher"><button className={mode === "dashboard" ? "active" : ""} onClick={() => setMode("dashboard")}>DASHBOARD</button><button className={mode === "now-playing" ? "active" : ""} onClick={() => setMode("now-playing")}>NOW PLAYING</button><button className={mode === "clock" ? "active" : ""} onClick={() => setMode("clock")}>CLOCK</button></div><span className="prototype"><Music2 size={14} /> MOCK DATA</span></footer>
  </main>;
}
