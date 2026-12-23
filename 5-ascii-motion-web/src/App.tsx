import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  CheckCircle2,
  FileVideo2,
  Heart,
  LoaderCircle,
  LockKeyhole,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  convertVideoToAscii,
  inspectVideoFile,
  MAX_DURATION_SECONDS,
  MAX_FILE_BYTES,
  type ConversionOptions,
  type VideoMetadata,
} from './engine/video-processor';

type ProcessingState = 'idle' | 'processing' | 'done' | 'error';

const DEFAULT_OPTIONS: ConversionOptions = {
  columns: 140,
  fps: 12,
  colourIntensity: 140,
  colour: true,
  preserveAudio: true,
  quality: 'balanced',
};

function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remaining = Math.floor(seconds % 60);
  return `${minutes}:${String(remaining).padStart(2, '0')}`;
}

function formatBytes(bytes: number): string {
  return bytes >= 1024 * 1024
    ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function App() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<VideoMetadata | null>(null);
  const [inputUrl, setInputUrl] = useState('');
  const [outputUrl, setOutputUrl] = useState('');
  const [outputName, setOutputName] = useState('lumiere-ascii.mp4');
  const [options, setOptions] = useState<ConversionOptions>(DEFAULT_OPTIONS);
  const [processingState, setProcessingState] = useState<ProcessingState>('idle');
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('Ready when you are');
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    return () => {
      if (inputUrl) URL.revokeObjectURL(inputUrl);
    };
  }, [inputUrl]);

  useEffect(() => {
    return () => {
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
  }, [outputUrl]);

  const updateOption = <K extends keyof ConversionOptions>(key: K, value: ConversionOptions[K]) => {
    setOptions((current) => ({ ...current, [key]: value }));
  };

  const resetOutput = () => {
    setOutputUrl('');
    setProcessingState('idle');
    setProgress(0);
    setProgressLabel('Ready when you are');
    setError('');
  };

  const chooseFile = async (nextFile?: File) => {
    if (!nextFile) return;
    resetOutput();
    setMetadata(null);
    setFile(null);
    setInputUrl('');

    try {
      const details = await inspectVideoFile(nextFile);
      setFile(nextFile);
      setMetadata(details);
      setInputUrl(URL.createObjectURL(nextFile));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'We could not read that video.');
      setProcessingState('error');
    }
  };

  const handleConvert = async () => {
    if (!file) return;
    setError('');
    setProcessingState('processing');
    setProgress(1);
    setProgressLabel('Getting everything ready');

    try {
      const output = await convertVideoToAscii(file, options, (nextProgress, label) => {
        setProgress(nextProgress);
        setProgressLabel(label);
      });
      const nextUrl = URL.createObjectURL(output);
      setOutputUrl(nextUrl);
      setOutputName(`${file.name.replace(/\.[^/.]+$/, '') || 'video'}_lumiere_ascii.mp4`);
      setProcessingState('done');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong while converting the video.');
      setProcessingState('error');
    }
  };

  const clearAll = () => {
    if (inputUrl) URL.revokeObjectURL(inputUrl);
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setInputUrl('');
    setOutputUrl('');
    setFile(null);
    setMetadata(null);
    setProcessingState('idle');
    setProgress(0);
    setProgressLabel('Ready when you are');
    setError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragActive(false);
    void chooseFile(event.dataTransfer.files?.[0]);
  };

  const isProcessing = processingState === 'processing';

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Curated Lumière home">
          <span className="brand-mark"><Heart size={15} strokeWidth={1.8} /></span>
          <span>curated <strong>lumière</strong></span>
        </a>
        <span className="tool-label">CREATIVE TOOLS <span> / </span> ASCII MOTION</span>
        <div className="privacy-chip"><LockKeyhole size={13} /> Private by design</div>
      </header>

      <section className="intro">
        <div className="eyebrow"><Sparkles size={13} /> A LITTLE PIXEL MAGIC</div>
        <h1>Make your moments<br /><em>move differently.</em></h1>
        <p className="intro-copy">
          Turn a video into colourful ASCII art, frame by frame. A little nostalgic,
          a little unexpected, and entirely yours.
        </p>
      </section>

      <section className="workspace" aria-label="ASCII video converter">
        <div className="workspace-main">
          <div className="section-heading">
            <div>
              <span className="step-label">01 — YOUR VIDEO</span>
              <h2>Start with a moment</h2>
            </div>
            {file && !isProcessing && (
              <button className="text-button" onClick={clearAll}><RefreshCw size={14} /> Start over</button>
            )}
          </div>

          {!file ? (
            <div
              className={`dropzone ${dragActive ? 'dropzone-active' : ''}`}
              onDragOver={(event) => { event.preventDefault(); setDragActive(true); }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
            >
              <div className="upload-icon"><UploadCloud size={25} strokeWidth={1.5} /></div>
              <h3>Drop your video here</h3>
              <p>or choose a file from your device</p>
              <button className="button button-dark" onClick={() => fileInputRef.current?.click()}>
                <FileVideo2 size={16} /> Choose a video
              </button>
              <input
                ref={fileInputRef}
                className="visually-hidden"
                type="file"
                accept="video/mp4,video/webm,video/quicktime,video/x-m4v"
                onChange={(event) => void chooseFile(event.target.files?.[0])}
              />
              <div className="upload-limits">MP4, WebM or MOV · Up to 50 MB · 30 seconds</div>
            </div>
          ) : (
            <div className="selected-file">
              <div className="selected-preview">
                {inputUrl && <video src={inputUrl} muted playsInline preload="metadata" />}
                <div className="preview-overlay"><FileVideo2 size={19} /></div>
              </div>
              <div className="selected-details">
                <strong title={file.name}>{file.name}</strong>
                <span>{formatBytes(file.size)} · {metadata ? formatDuration(metadata.duration) : 'Video'} · {metadata ? `${metadata.width} × ${metadata.height}` : ''}</span>
                <span className="ready-label"><CheckCircle2 size={13} /> Ready to transform</span>
              </div>
              {!isProcessing && <button className="icon-button" onClick={clearAll} aria-label="Remove video"><X size={17} /></button>}
            </div>
          )}

          <div className="section-heading settings-heading">
            <div>
              <span className="step-label">02 — THE LOOK</span>
              <h2>Shape your output</h2>
            </div>
            <SlidersHorizontal size={18} className="subtle-icon" />
          </div>

          <div className="settings-card">
            <div className="setting-row">
              <div className="setting-copy">
                <strong>Character density</strong>
                <span>More characters create finer detail.</span>
              </div>
              <div className="range-control">
                <output>{options.columns} columns</output>
                <input
                  type="range"
                  min="100"
                  max="180"
                  step="10"
                  value={options.columns}
                  disabled={isProcessing}
                  onChange={(event) => updateOption('columns', Number(event.target.value))}
                  aria-label="Character density"
                />
              </div>
            </div>
            <div className="setting-divider" />
            <div className="setting-row">
              <div className="setting-copy">
                <strong>Colour treatment</strong>
                <span>Keep the colourful Lumière look or go monochrome.</span>
              </div>
              <div className="segmented-control">
                <button className={options.colour ? 'selected' : ''} disabled={isProcessing} onClick={() => updateOption('colour', true)}>Colour</button>
                <button className={!options.colour ? 'selected' : ''} disabled={isProcessing} onClick={() => updateOption('colour', false)}>Mono</button>
              </div>
            </div>
            {options.colour && (
              <>
                <div className="setting-divider" />
                <div className="setting-row">
                  <div className="setting-copy">
                    <strong>Colour intensity</strong>
                    <span>Give highlights a little more life.</span>
                  </div>
                  <div className="range-control">
                    <output>{options.colourIntensity}%</output>
                    <input
                      type="range"
                      min="100"
                      max="160"
                      step="5"
                      value={options.colourIntensity}
                      disabled={isProcessing}
                      onChange={(event) => updateOption('colourIntensity', Number(event.target.value))}
                      aria-label="Colour intensity"
                    />
                  </div>
                </div>
              </>
            )}
            <div className="setting-divider" />
            <div className="setting-row">
              <div className="setting-copy">
                <strong>Frame rate</strong>
                <span>Smoother motion uses more processing.</span>
              </div>
              <select value={options.fps} disabled={isProcessing} onChange={(event) => updateOption('fps', Number(event.target.value))} aria-label="Frame rate">
                <option value="8">8 FPS · Light</option>
                <option value="12">12 FPS · Balanced</option>
                <option value="15">15 FPS · Smooth</option>
              </select>
            </div>
            <div className="setting-divider" />
            <div className="setting-row">
              <div className="setting-copy">
                <strong>Output quality</strong>
                <span>Higher quality creates larger files.</span>
              </div>
              <select value={options.quality} disabled={isProcessing} onChange={(event) => updateOption('quality', event.target.value as ConversionOptions['quality'])} aria-label="Output quality">
                <option value="balanced">Balanced</option>
                <option value="high">High</option>
              </select>
            </div>
            <div className="setting-divider" />
            <label className="setting-row audio-row">
              <div className="setting-copy">
                <strong>Keep original audio</strong>
                <span>Include the soundtrack in your MP4.</span>
              </div>
              <input
                className="toggle"
                type="checkbox"
                checked={options.preserveAudio}
                disabled={isProcessing}
                onChange={(event) => updateOption('preserveAudio', event.target.checked)}
              />
            </label>
          </div>

          <div className="privacy-note">
            <LockKeyhole size={15} />
            <span><strong>Your video stays on this device.</strong> Processing happens inside your browser. The video is not uploaded to Curated Lumière.</span>
          </div>

          {error && (
            <div className="error-message" role="alert">
              <span>{error}</span>
              {processingState === 'error' && <button onClick={() => setProcessingState(file ? 'idle' : 'error')}>Dismiss</button>}
            </div>
          )}

          {file && (
            <button className="button button-primary convert-button" disabled={isProcessing || processingState === 'done'} onClick={() => void handleConvert()}>
              {isProcessing ? <><LoaderCircle className="spin" size={17} /> Creating your ASCII video…</> : <><Sparkles size={16} /> Create ASCII video</>}
            </button>
          )}

          {isProcessing && (
            <div className="progress-panel" aria-live="polite">
              <div className="progress-label"><span>{progressLabel}</span><strong>{progress}%</strong></div>
              <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
              <p>Keep this tab open while your browser works on the video.</p>
            </div>
          )}
        </div>

        <aside className="workspace-side">
          <div className="side-card preview-card">
            <span className="step-label">03 — YOUR CREATION</span>
            <h2>The finished feeling</h2>
            {outputUrl ? (
              <div className="output-preview">
                <video src={outputUrl} controls playsInline />
                <div className="output-success"><CheckCircle2 size={15} /> Your ASCII video is ready</div>
                <a className="button button-dark download-button" href={outputUrl} download={outputName}>
                  <ArrowDownToLine size={17} /> Download MP4
                </a>
                <button className="text-button preview-again" onClick={clearAll}><RefreshCw size={14} /> Make another</button>
              </div>
            ) : (
              <div className="empty-preview">
                <div className="ascii-art" aria-hidden="true">
                  <span> .:-=+*cs#%@</span>
                  <span>:-=+*cs#%@%#</span>
                  <span>=+*cs#%@%#*+</span>
                  <span>+*cs#%@%#*+=-</span>
                  <span>*cs#%@%#*+=-:.</span>
                  <span>cs#%@%#*+=-:. </span>
                </div>
                <div className="preview-placeholder-icon"><Sparkles size={21} /></div>
                <p>Your transformed video<br />will appear here.</p>
              </div>
            )}
            {!outputUrl && (
              <div className="output-hint">
                <span className="hint-dot" />
                <span>Ready for a little magic</span>
              </div>
            )}
          </div>
          <div className="side-card note-card">
            <div className="note-icon"><Heart size={16} /></div>
            <div>
              <strong>Made for little moments.</strong>
              <p>A familiar video, reimagined one character at a time.</p>
            </div>
          </div>
          <div className="engine-note">
            <span className="engine-indicator" /> Local browser processing <span>·</span> FFmpeg.wasm
          </div>
        </aside>
      </section>

      <footer className="footer">
        <span>CURATED LUMIÈRE</span>
        <span>Little moments. Beautifully remembered.</span>
      </footer>

      <div className="mobile-file-note">
        <span>Initial limits: {formatBytes(MAX_FILE_BYTES)} · {MAX_DURATION_SECONDS}s maximum</span>
      </div>
    </main>
  );
}

export default App;
