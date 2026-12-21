import { compareSync, decodeBase64, encodeBase64, hashSync } from 'bcryptjs';

export type Job = { text: string; cost: number } | { text: string; hash: string };
export type Result = { hash: string } | { match: boolean } | { error: 'invalid' | 'unsupported' | 'tooLong' | 'empty' | 'failed' };

// Only called inside the dedicated worker. Bound the cost embedded in an
// imported hash as well as the cost selected when generating a new one.
export function calculate(job: Job): Result {
  if (!job.text) {
    return { error: 'empty' };
  }
  if (new TextEncoder().encode(job.text).length > 72) {
    return { error: 'tooLong' };
  }

  if ('cost' in job) {
    if (!Number.isInteger(job.cost) || job.cost < 10 || job.cost > 14) {
      return { error: 'unsupported' };
    }
    return { hash: hashSync(job.text, job.cost) };
  }

  const hash = job.hash.trim();
  const fields = /^\$2[aby]\$(\d{2})\$([./A-Za-z0-9]{22})([./A-Za-z0-9]{31})$/.exec(hash);
  if (!fields || Number(fields[1]) < 4 || Number(fields[1]) > 31) {
    return { error: 'invalid' };
  }
  if (Number(fields[1]) > 14) {
    return { error: 'unsupported' };
  }
  const [, , salt, digest] = fields;
  if (encodeBase64(decodeBase64(salt, 16), 16) !== salt || encodeBase64(decodeBase64(digest, 23), 23) !== digest) {
    return { error: 'invalid' };
  }
  return { match: compareSync(job.text, hash) };
}
