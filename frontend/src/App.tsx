import { useEffect, useRef, useState, type ReactNode } from "react";

type IconName = "copy" | "download" | "mic" | "pause" | "play" | "stop" | "wave";

type RecordingSession = {
  id: string;
  text: string;
  duration: number;
};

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

const bars = [14, 22, 17, 35, 25, 44, 30, 19, 48, 34, 27, 53, 39, 23, 45, 56, 29, 41, 24, 49, 35, 19, 43, 28, 52, 36, 21, 47, 31, 17, 40, 26, 45, 21, 34, 15, 25, 38, 18, 30];

function formatDuration(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function App() {
  const [status, setStatus] = useState<"idle" | "recording" | "paused" | "processing">("idle");
  const [elapsed, setElapsed] = useState(0);
  const [copied, setCopied] = useState(false);
  const [playingLine, setPlayingLine] = useState<number | null>(null);
  const [sessions, setSessions] = useState<RecordingSession[]>([]);
  const [error, setError] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordingDurationRef = useRef(0);

  useEffect(() => {
    if (status !== "recording") return;
    const timer = window.setInterval(() => setElapsed((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  const displayTime = formatDuration(elapsed);
  const isRecording = status === "recording";
  const transcript = sessions.map((session, index) => ({
    speaker: `Session ${index + 1}`,
    time: formatDuration(session.duration),
    color: index % 2 === 0 ? "#ef9068" : "#68a493",
    text: session.text,
  }));
  const plainTranscript = sessions
    .map((session, index) => `Session ${index + 1}\n${session.text}`)
    .join("\n\n");

  async function uploadRecording(blob: Blob, duration: number) {
    setStatus("processing");
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", blob, "recording.webm");

      const apiBaseUrl = import.meta.env.VITE_API_URL?.replace(/\/$/, "") ?? "";
      const response = await fetch(`${apiBaseUrl}/v1/transcriptions`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null) as { detail?: string } | null;
        throw new Error(body?.detail || `Transcription failed (${response.status})`);
      }

      const body = await response.json() as { text?: string };
      if (!body.text) throw new Error("The backend returned an empty transcript.");
      const text = body.text;
      setSessions((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          text,
          duration,
        },
      ]);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Transcription failed.");
    } finally {
      setStatus("idle");
    }
  }

  async function startRecording() {
    setError("");

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError("Audio recording is not supported in this browser.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/webm",
        "audio/mp4",
        "audio/ogg",
      ].find((type) => MediaRecorder.isTypeSupported(type));

      const recorder = new MediaRecorder(
        stream,
        mimeType ? { mimeType } : undefined,
      );
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        recorderRef.current = null;
        chunksRef.current = [];
        void uploadRecording(blob, recordingDurationRef.current);
      };

      recorder.start();
      setElapsed(0);
      recordingDurationRef.current = 0;
      setStatus("recording");
    } catch (recordingError) {
      setError(recordingError instanceof Error ? recordingError.message : "Could not start recording.");
    }
  }

  function togglePause() {
    const recorder = recorderRef.current;
    if (!recorder) {
      void startRecording();
      return;
    }

    if (recorder.state === "recording") {
      recorder.pause();
      setStatus("paused");
    } else if (recorder.state === "paused") {
      recorder.resume();
      setStatus("recording");
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    recordingDurationRef.current = elapsed;
    recorder.stop();
    setStatus("processing");
  }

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

      <section className={`recording-panel ${isRecording ? "is-recording" : ""}`}>
        <div className="section-label"><span>01</span> Real-time recording</div>
        <div className="recording-main">
          <div className="recording-status">
            <div className="mic-orb"><Icon name="mic" size={23} /></div>
            <div>
              <strong>
                {status === "recording" && "Listening..."}
                {status === "paused" && "Recording paused"}
                {status === "processing" && "Transcribing..."}
                {status === "idle" && "Ready to record"}
              </strong>
              <span>
                {status === "idle" ? "Press the microphone to begin" : "Gemini Transcribe 1"}
              </span>
            </div>
          </div>

          <div className="waveform" aria-label="Live audio waveform">
            {bars.map((height, index) => (
              <span key={index} style={{ height: isRecording ? `${height}px` : "4px", animationDelay: `${index * -0.06}s` }} />
            ))}
          </div>

          <div className="record-controls">
            <div className="timer"><span />{displayTime}</div>
            <button className="pause-button" onClick={togglePause} aria-label={status === "paused" ? "Resume recording" : "Start or pause recording"}>
              <Icon name={status === "recording" ? "pause" : "mic"} size={19} />
            </button>
            <button className="stop-button" onClick={stopRecording} disabled={status === "idle" || status === "processing"} aria-label="Stop recording">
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
            <button onClick={() => void startRecording()} disabled={status !== "idle"}>
              <Icon name="mic" size={16} />New session
            </button>
            <button onClick={copyTranscript}><Icon name="copy" size={16} />{copied ? "Copied" : "Copy"}</button>
            <button className="export-button" onClick={exportTranscript}><Icon name="download" size={16} />Export</button>
          </div>
        </div>

        <div className="transcript-card">
          {error && <p role="alert">{error}</p>}
          {sessions.length === 0 && status !== "processing" && (
            <p className="empty-state">Your completed recording sessions will appear here.</p>
          )}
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
              {index === transcript.length - 1 && status === "recording" && <span className="cursor" />}
            </article>
          ))}
          {status === "processing" && <div className="thinking"><span /><span /><span /></div>}
        </div>
      </section>
    </main>
  );
}
