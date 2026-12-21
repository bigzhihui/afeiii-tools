import { type Job, calculate } from './bcrypt.service';

globalThis.onmessage = ({ data }: MessageEvent<Job>) => {
  try {
    globalThis.postMessage(calculate(data));
  }
  catch {
    globalThis.postMessage({ error: 'failed' });
  }
};
