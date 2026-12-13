import { useEffect, useState, type ReactNode } from "react";

type IconName =
  | "archive"
  | "calendar"
  | "chevron"
  | "clock"
  | "copy"
  | "download"
  | "home"
  | "logo"
  | "mic"
  | "more"
  | "pause"
  | "play"
  | "plus"
  | "search"
  | "settings"
  | "sparkles"
  | "stop";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    archive: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 8h18M9 12h6" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M8 3v4m8-4v4M3 10h18" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    copy: <><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
    download: <><path d="M12 3v12m-4-4 4 4 4-4" /><path d="M5 20h14" /></>,
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
    logo: <><path d="M6 8v8M10 5v14M14 3v18M18 7v10" /></>,
    mic: <><rect x="8" y="3" width="8" height="13" rx="4" /><path d="M5 12a7 7 0 0 0 14 0M12 19v3" /></>,
    more: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
    pause: <><path d="M9 5v14M15 5v14" /></>,
    play: <path d="m9 6 9 6-9 6Z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6v.2h-4V21a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1L4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H2.8v-4H3a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9L4.2 7 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3v-.2h4V3a1.7 1.7 0 0 0 1 1.6 1.7 1.7 0 0 0 1.9-.3l.1-.1L19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.6 1h.2v4H21a1.7 1.7 0 0 0-1.6 1Z" /></>,
    sparkles: <><path d="m12 3 1.2 3.8L17 8l-3.8 1.2L12 13l-1.2-3.8L7 8l3.8-1.2L12 3Z" /><path d="m18 14 .7 2.3L21 17l-2.3.7L18 20l-.7-2.3L15 17l2.3-.7L18 14ZM5 12l.7 2.3L8 15l-2.3.7L5 18l-.7-2.3L2 15l2.3-.7L5 12Z" /></>,
    stop: <rect x="7" y="7" width="10" height="10" rx="1" />,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const history = [
  { title: "Product design sync", date: "Today, 10:02 AM", time: "24:18", color: "#f0b99c" },
  { title: "Interview with Marina", date: "Yesterday, 3:30 PM", time: "42:07", color: "#a8c7bb" },
  { title: "Weekly stand-up", date: "Mon, 9:15 AM", time: "18:42", color: "#d9b9cb" },
];

const transcript = [
  { speaker: "Maya", time: "00:12", color: "#ef9068", text: "I think the key is making the experience feel less like a utility and more like a quiet companion in the room." },
  { speaker: "Jon", time: "00:21", color: "#68a493", text: "Exactly. It should disappear while you’re speaking, but be incredibly useful the moment you need to look back." },
  { speaker: "Maya", time: "00:31", color: "#ef9068", text: "And perhaps we can surface the important moments naturally — not interrupting, just gently marking them as the conversation unfolds." },
];

const bars = [12, 21, 16, 33, 25, 42, 31, 18, 46, 34, 28, 51, 38, 23, 43, 55, 29, 39, 24, 47, 34, 19, 42, 27, 52, 36, 21, 46, 31, 17, 39, 26, 44, 20, 34, 14];

export default function App() {
  const [recording, setRecording] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(42);
  const [copied, setCopied] = useState(false);
  const [activeNav, setActiveNav] = useState("Home");

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  const displayTime = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  function copyTranscript() {
    navigator.clipboard?.writeText(transcript.map((line) => `${line.speaker}: ${line.text}`).join("\n"));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div>
          <div className="brand"><span className="brand-mark"><Icon name="logo" size={22} /></span><span>Voxly</span></div>
          <nav className="nav-list" aria-label="Main navigation">
            {[
              ["Home", "home"],
              ["My recordings", "archive"],
              ["Calendar", "calendar"],
            ].map(([label, icon]) => (
              <button key={label} className={`nav-item ${activeNav === label ? "active" : ""}`} onClick={() => setActiveNav(label)}>
                <Icon name={icon as IconName} size={18} /> {label}
              </button>
            ))}
          </nav>
          <div className="history-heading"><span>RECENT</span><button aria-label="Add recording"><Icon name="plus" size={16} /></button></div>
          <div className="history-list">
            {history.map((item, index) => (
              <button className="history-item" key={item.title}>
                <span className="history-dot" style={{ background: item.color }} />
                <span><strong>{item.title}</strong><small>{item.date}</small></span>
                {index === 0 && <Icon name="chevron" size={15} />}
              </button>
            ))}
          </div>
        </div>
        <div className="sidebar-bottom">
          <button className="nav-item"><Icon name="settings" size={18} /> Settings</button>
          <div className="profile"><div className="avatar">AM</div><div><strong>Alex Morgan</strong><small>alex@studio.co</small></div><button aria-label="Profile options"><Icon name="more" size={18} /></button></div>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark"><Icon name="logo" size={20} /></span>Voxly</div>
          <div className="top-actions">
            <button className="search-button"><Icon name="search" size={17} /><span>Search conversations</span><kbd>⌘ K</kbd></button>
            <button className="new-recording" onClick={() => setRecording(true)}><Icon name="plus" size={17} /> New recording</button>
          </div>
        </header>

        <div className="content">
          <div className="title-row">
            <div><div className="eyebrow"><span className="live-dot" /> LIVE TRANSCRIPTION</div><h1>Product design sync</h1><p>Tuesday, May 21 · 10:02 AM</p></div>
            <button className="more-button" aria-label="More options"><Icon name="more" /></button>
          </div>

          <section className={`recorder ${recording ? "is-recording" : ""}`}>
            <div className="recording-meta">
              <div className="mic-orb"><Icon name="mic" size={21} /></div>
              <div><strong>{recording ? "Listening..." : "Recording paused"}</strong><span>{recording ? "English (US) · 2 speakers" : "Tap resume to continue"}</span></div>
            </div>
            <div className="waveform" aria-label="Live audio waveform">
              {bars.map((height, index) => <span key={index} style={{ height: recording ? `${height}px` : "5px", animationDelay: `${index * -0.06}s` }} />)}
            </div>
            <div className="record-controls">
              <span className="timer"><span />{displayTime}</span>
              <button className="pause-button" onClick={() => setRecording(!recording)} aria-label={recording ? "Pause recording" : "Resume recording"}><Icon name={recording ? "pause" : "mic"} size={18} /></button>
              <button className="stop-button" onClick={() => { setRecording(false); setElapsed(0); }} aria-label="Stop recording"><Icon name="stop" size={17} /></button>
            </div>
          </section>

          <div className="transcript-toolbar">
            <div className="tabs"><button className="selected">Transcript</button><button>Highlights <span>3</span></button></div>
            <div className="document-actions">
              <button onClick={copyTranscript}><Icon name="copy" size={16} /> {copied ? "Copied" : "Copy"}</button>
              <button><Icon name="download" size={16} /> Export</button>
            </div>
          </div>

          <section className="transcript-card">
            {transcript.map((line, index) => (
              <article className="transcript-line" key={`${line.speaker}-${line.time}`}>
                <div className="speaker">
                  <span className="speaker-avatar" style={{ background: line.color }}>{line.speaker[0]}</span>
                  <div><strong>{line.speaker}</strong><button onClick={() => { setPlaying(!playing); }}><Icon name={playing && index === 0 ? "pause" : "play"} size={11} />{line.time}</button></div>
                </div>
                <p>{line.text}</p>
                {index === 2 && <span className="cursor" />}
              </article>
            ))}
            <div className="thinking"><span /><span /><span /></div>
          </section>

          <aside className="insight-card">
            <div className="insight-icon"><Icon name="sparkles" size={18} /></div>
            <div><span>LIVE INSIGHT</span><strong>“Quiet companion” is emerging as a central product principle.</strong></div>
            <button>Save highlight</button>
          </aside>
        </div>
      </section>
    </main>
  );
}
