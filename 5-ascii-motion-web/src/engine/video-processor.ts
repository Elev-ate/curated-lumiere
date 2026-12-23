import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';

export const MAX_FILE_BYTES = 50 * 1024 * 1024;
export const MAX_DURATION_SECONDS = 30;

export type VideoMetadata = {
  duration: number;
  width: number;
  height: number;
};

export type ConversionOptions = {
  columns: number;
  fps: number;
  colourIntensity: number;
  colour: boolean;
  preserveAudio: boolean;
  quality: 'balanced' | 'high';
};

export type ConversionUpdate = (progress: number, label: string) => void;

const CHARS = ' .:-=+*cs#%@';
const CELL_WIDTH = 6;
const CELL_HEIGHT = 10;
const CORE_BASE_URL = 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm';

let ffmpegInstance: FFmpeg | null = null;
let ffmpegLoadPromise: Promise<void> | null = null;

function waitForMediaEvent(
  media: HTMLMediaElement,
  successEvent: 'loadedmetadata' | 'loadeddata' | 'seeked',
): Promise<void> {
  return new Promise((resolve, reject) => {
    const onSuccess = () => {
      cleanup();
      resolve();
    };
    const onError = () => {
      cleanup();
      reject(new Error('This video could not be decoded by your browser. Try an MP4 encoded with H.264.'));
    };
    const cleanup = () => {
      media.removeEventListener(successEvent, onSuccess);
      media.removeEventListener('error', onError);
    };
    media.addEventListener(successEvent, onSuccess, { once: true });
    media.addEventListener('error', onError, { once: true });
  });
}

export async function inspectVideoFile(file: File): Promise<VideoMetadata> {
  if (file.size > MAX_FILE_BYTES) {
    throw new Error('This first version supports videos up to 50 MB.');
  }
  if (file.size === 0) {
    throw new Error('That file is empty. Please choose another video.');
  }

  const video = document.createElement('video');
  const objectUrl = URL.createObjectURL(file);
  video.preload = 'metadata';
  video.muted = true;
  video.src = objectUrl;

  try {
    const metadataReady = waitForMediaEvent(video, 'loadedmetadata');
    video.load();
    await metadataReady;

    if (!Number.isFinite(video.duration) || video.duration <= 0 || !video.videoWidth || !video.videoHeight) {
      throw new Error('The selected file does not contain a readable video stream.');
    }
    if (video.duration > MAX_DURATION_SECONDS) {
      throw new Error('This first version supports videos up to 30 seconds. Trim the clip and try again.');
    }

    return {
      duration: video.duration,
      width: video.videoWidth,
      height: video.videoHeight,
    };
  } finally {
    video.pause();
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}

async function getFFmpeg(): Promise<FFmpeg> {
  const instance = ffmpegInstance ?? new FFmpeg();
  ffmpegInstance = instance;

  if (!ffmpegLoadPromise) {
    ffmpegLoadPromise = (async () => {
      await instance.load({
        coreURL: await toBlobURL(`${CORE_BASE_URL}/ffmpeg-core.js`, 'text/javascript'),
        wasmURL: await toBlobURL(`${CORE_BASE_URL}/ffmpeg-core.wasm`, 'application/wasm'),
      });
    })().catch((error) => {
      ffmpegLoadPromise = null;
      throw error;
    });
  }

  await ffmpegLoadPromise;
  return instance;
}

function clamp(value: number, min = 0, max = 255): number {
  return Math.min(max, Math.max(min, value));
}

function boostColour(
  red: number,
  green: number,
  blue: number,
  intensity: number,
): [number, number, number] {
  const saturation = intensity / 100;
  const brightness = 1 + ((intensity - 100) * 0.0075);
  const offset = (intensity - 100) * 0.75;
  const grey = (red * 0.299) + (green * 0.587) + (blue * 0.114);

  return [
    clamp((grey + ((red - grey) * saturation)) * brightness + offset),
    clamp((grey + ((green - grey) * saturation)) * brightness + offset),
    clamp((grey + ((blue - grey) * saturation)) * brightness + offset),
  ];
}

function drawAsciiFrame(
  video: HTMLVideoElement,
  sampleCanvas: HTMLCanvasElement,
  outputCanvas: HTMLCanvasElement,
  options: ConversionOptions,
): void {
  const columns = options.columns;
  const rows = Math.max(
    1,
    Math.round(columns * video.videoHeight / video.videoWidth * CELL_WIDTH / CELL_HEIGHT),
  );

  sampleCanvas.width = columns;
  sampleCanvas.height = rows;
  outputCanvas.width = columns * CELL_WIDTH;
  outputCanvas.height = rows * CELL_HEIGHT;

  const sampleContext = sampleCanvas.getContext('2d', { willReadFrequently: true });
  const outputContext = outputCanvas.getContext('2d');
  if (!sampleContext || !outputContext) {
    throw new Error('Your browser could not initialise the canvas renderer.');
  }

  sampleContext.drawImage(video, 0, 0, columns, rows);
  const pixels = sampleContext.getImageData(0, 0, columns, rows).data;

  outputContext.fillStyle = '#080808';
  outputContext.fillRect(0, 0, outputCanvas.width, outputCanvas.height);
  outputContext.font = 'bold 10px Menlo, Monaco, Consolas, monospace';
  outputContext.textBaseline = 'top';

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const pixelIndex = ((row * columns) + column) * 4;
      const sourceRed = pixels[pixelIndex];
      const sourceGreen = pixels[pixelIndex + 1];
      const sourceBlue = pixels[pixelIndex + 2];
      const brightness = (sourceRed * 0.299) + (sourceGreen * 0.587) + (sourceBlue * 0.114);
      const charIndex = Math.min(CHARS.length - 1, Math.floor((brightness / 256) * CHARS.length));
      const character = CHARS[charIndex];
      const [red, green, blue] = options.colour
        ? boostColour(sourceRed, sourceGreen, sourceBlue, options.colourIntensity)
        : [245, 241, 235];

      const x = column * CELL_WIDTH;
      const y = row * CELL_HEIGHT;

      if (options.colour) {
        outputContext.fillStyle = `rgb(${Math.round(red * 0.3)}, ${Math.round(green * 0.3)}, ${Math.round(blue * 0.3)})`;
      } else {
        outputContext.fillStyle = '#101010';
      }
      outputContext.fillRect(x, y, CELL_WIDTH, CELL_HEIGHT);
      if (character !== ' ') {
        outputContext.fillStyle = options.colour
          ? `rgb(${Math.round(red)}, ${Math.round(green)}, ${Math.round(blue)})`
          : '#f5f1eb';
        outputContext.fillText(character, x, y - 1);
      }
    }
  }
}

function seekTo(video: HTMLVideoElement, time: number): Promise<void> {
  const seeked = waitForMediaEvent(video, 'seeked');
  video.currentTime = time;
  return seeked;
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('The browser could not render an output frame.'));
    }, 'image/jpeg', quality);
  });
}

export async function convertVideoToAscii(
  file: File,
  options: ConversionOptions,
  onUpdate: ConversionUpdate,
): Promise<Blob> {
  const metadata = await inspectVideoFile(file);
  const video = document.createElement('video');
  const objectUrl = URL.createObjectURL(file);
  video.preload = 'auto';
  video.muted = true;
  video.playsInline = true;
  video.src = objectUrl;

  let ffmpeg: FFmpeg | null = null;
  let jobDirectory = '';

  try {
    onUpdate(2, 'Preparing your video');
    const metadataReady = waitForMediaEvent(video, 'loadedmetadata');
    video.load();
    await metadataReady;
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      const dataReady = waitForMediaEvent(video, 'loadeddata');
      await dataReady;
    }

    ffmpeg = await getFFmpeg();
    onUpdate(8, 'Loading the video engine');

    const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'mp4';
    const inputPath = `input.${extension}`;
    jobDirectory = `job-${Date.now()}`;
    await ffmpeg.createDir(jobDirectory);
    await ffmpeg.writeFile(`${jobDirectory}/${inputPath}`, new Uint8Array(await file.arrayBuffer()));

    const sampleCanvas = document.createElement('canvas');
    const outputCanvas = document.createElement('canvas');
    const frameCount = Math.max(1, Math.ceil(Math.min(metadata.duration, MAX_DURATION_SECONDS) * options.fps));
    const jpegQuality = options.quality === 'high' ? 0.9 : 0.78;

    for (let index = 0; index < frameCount; index += 1) {
      const time = index / options.fps;
      if (index > 0) {
        await seekTo(video, time);
      }
      drawAsciiFrame(video, sampleCanvas, outputCanvas, options);
      const frameBlob = await canvasToBlob(outputCanvas, jpegQuality);
      await ffmpeg.writeFile(
        `${jobDirectory}/frame-${String(index + 1).padStart(6, '0')}.jpg`,
        new Uint8Array(await frameBlob.arrayBuffer()),
      );
      const progress = 10 + Math.round(((index + 1) / frameCount) * 68);
      onUpdate(progress, `Rendering ASCII frames · ${index + 1} of ${frameCount}`);
    }

    onUpdate(80, 'Encoding the MP4');
    const outputPath = `${jobDirectory}/lumiere-ascii.mp4`;
    const args = [
      '-hide_banner',
      '-loglevel', 'error',
      '-framerate', String(options.fps),
      '-i', `${jobDirectory}/frame-%06d.jpg`,
      '-i', `${jobDirectory}/${inputPath}`,
      '-map', '0:v:0',
    ];

    if (options.preserveAudio) {
      args.push('-map', '1:a:0?');
    } else {
      args.push('-an');
    }

    args.push(
      '-c:v', 'libx264',
      '-preset', 'ultrafast',
      '-crf', options.quality === 'high' ? '21' : '24',
      '-pix_fmt', 'yuv420p',
      '-t', String(metadata.duration),
    );

    if (options.preserveAudio) {
      args.push('-c:a', 'aac', '-b:a', '128k');
    }
    args.push('-movflags', '+faststart', outputPath);

    const progressHandler = ({ progress }: { progress: number }) => {
      if (Number.isFinite(progress)) {
        onUpdate(80 + Math.round(Math.max(0, Math.min(1, progress)) * 18), 'Encoding the MP4');
      }
    };
    ffmpeg.on('progress', progressHandler);
    try {
      await ffmpeg.exec(args);
    } finally {
      ffmpeg.off('progress', progressHandler);
    }

    const encoded = await ffmpeg.readFile(outputPath);
    if (typeof encoded === 'string') {
      throw new Error('The video encoder returned an invalid output.');
    }
    const bytes = new Uint8Array(encoded.byteLength);
    bytes.set(encoded);
    onUpdate(100, 'Your ASCII video is ready');
    return new Blob([bytes.buffer], { type: 'video/mp4' });
  } finally {
    if (ffmpeg && jobDirectory) {
      try {
        await ffmpeg.deleteDir(jobDirectory);
      } catch {
        // The worker may already have cleaned up after an encoding failure.
      }
    }
    video.pause();
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}
