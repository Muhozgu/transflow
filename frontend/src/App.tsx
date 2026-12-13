import { useEffect, useState, type ReactNode } from "react";

type IconName = "copy" | "download" | "mic" | "pause" | "play" | "stop" | "wave";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    copy: <><rect x="8" y="8" width="11" height="11" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" /></>,
    download: <><path d="M12 3v12m-4-4 4 4 4-4" /><path d="M5 20h14" /></>,
    mic: <><rect x="8" y="3" width="8" height="13" rx="4" /><path d="M5 12a7 7 0 0 0 14 0M12 19v3" /></>,
    pause: <><path d="M9 5v14M15 5v14" /></>,
    play: <path d="m9 6 9 6-9 6Z" />,
    stop: <rect x="7" y="7" width="10" height="10" rx="1" />,
    wave: <><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4" /></>,
  };

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

const transcript = [
  { speaker: "Maya", time: "00:12", color: "#ef9068", text: "I think the key is making the experience feel less like a utility and more like a quiet companion in the room." },
  { speaker: "Jon", time: "00:21", color: "#68a493", text: "Exactly. It should disappear while you’re speaking, but be incredibly useful the moment you need to look back." },
  { speaker: "Maya", time: "00:31", color: "#ef9068", text: "And perhaps we can surface the important moments naturally — not interrupting, just gently marking them as the conversation unfolds." },
];

const bars = [14, 22, 17, 35, 25, 44, 30, 19, 48, 34, 27, 53, 39, 23, 45, 56, 29, 41, 24, 49, 35, 19, 43, 28, 52, 36, 21, 47, 31, 17, 40, 26, 45, 21, 34, 15, 25, 38, 18, 30];

export default function App() {
  const [recording, setRecording] = useState(true);
  const [elapsed, setElapsed] = useState(42);
  const [copied, setCopied] = useState(false);
  const [playingLine, setPlayingLine] = useState<number | null>(null);

  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [recording]);

  const displayTime = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;
  const plainTranscript = transcript.map((line) => `${line.speaker} (${line.time})\n${line.text}`).join("\n\n");

  function copyTranscript() {
    navigator.clipboard?.writeText(plainTranscript);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  function exportTranscript() {
    const blob = new Blob([plainTranscript], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "product-design-sync-transcript.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="page">
      <header className="intro">
        <div className="brand-mark"><Icon name="wave" size={22} /></div>
        <div>
          <span className="eyebrow">LIVE SESSION</span>
          <h1>Product design sync</h1>
          <p>Tuesday, May 21 · 10:02 AM</p>
        </div>
      </header>

      <section className={`recording-panel ${recording ? "is-recording" : ""}`}>
        <div className="section-label"><span>01</span> Real-time recording</div>
        <div className="recording-main">
          <div className="recording-status">
            <div className="mic-orb"><Icon name="mic" size={23} /></div>
            <div>
              <strong>{recording ? "Listening..." : "Recording paused"}</strong>
              <span>{recording ? "English (US) · 2 speakers" : "Resume when you’re ready"}</span>
            </div>
          </div>

          <div className="waveform" aria-label="Live audio waveform">
            {bars.map((height, index) => (
              <span key={index} style={{ height: recording ? `${height}px` : "4px", animationDelay: `${index * -0.06}s` }} />
            ))}
          </div>

          <div className="record-controls">
            <div className="timer"><span />{displayTime}</div>
            <button className="pause-button" onClick={() => setRecording(!recording)} aria-label={recording ? "Pause recording" : "Resume recording"}>
              <Icon name={recording ? "pause" : "mic"} size={19} />
            </button>
            <button className="stop-button" onClick={() => { setRecording(false); setElapsed(0); }} aria-label="Stop recording">
              <Icon name="stop" size={17} />
            </button>
          </div>
        </div>
      </section>

      <section className="transcript-section">
        <div className="transcript-heading">
          <div>
            <div className="section-label"><span>02</span> Transcript</div>
            <p>Words appear here as the conversation unfolds.</p>
          </div>
          <div className="document-actions">
            <button onClick={copyTranscript}><Icon name="copy" size={16} />{copied ? "Copied" : "Copy"}</button>
            <button className="export-button" onClick={exportTranscript}><Icon name="download" size={16} />Export</button>
          </div>
        </div>

        <div className="transcript-card">
          {transcript.map((line, index) => (
            <article className="transcript-line" key={`${line.speaker}-${line.time}`}>
              <div className="speaker">
                <span className="speaker-avatar" style={{ background: line.color }}>{line.speaker[0]}</span>
                <div>
                  <strong>{line.speaker}</strong>
                  <button onClick={() => setPlayingLine(playingLine === index ? null : index)}>
                    <Icon name={playingLine === index ? "pause" : "play"} size={11} />{line.time}
                  </button>
                </div>
              </div>
              <p>{line.text}</p>
              {index === transcript.length - 1 && recording && <span className="cursor" />}
            </article>
          ))}
          {recording && <div className="thinking"><span /><span /><span /></div>}
        </div>
      </section>
    </main>
  );
}
