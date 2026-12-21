import type { Ref } from 'vue';

export function useMediaRecorder(stream: Ref<MediaStream | undefined>, onVideo: (blob: Blob) => void, onError: () => void) {
  const isRecordingSupported = typeof MediaRecorder !== 'undefined' && !!MediaRecorder.isTypeSupported?.('video/webm');
  const recordingState = ref<'stopped' | 'starting' | 'recording' | 'paused' | 'saving'>('stopped');
  let recorder: MediaRecorder | undefined;

  function startRecording() {
    if (!stream.value || recorder || !isRecordingSupported) {
      return;
    }
    try {
      const current = new MediaRecorder(stream.value, { mimeType: 'video/webm' });
      const chunks: Blob[] = [];
      let failed = false;
      current.ondataavailable = ({ data }) => {
        if (data.size) {
          chunks.push(data);
          // Pausing before the first encoded chunk can leave Chromium with a header-only WebM.
          if (recordingState.value === 'starting') {
            recordingState.value = 'recording';
          }
        }
      };
      current.onerror = () => {
        failed = true;
      };
      current.onstop = () => {
        recorder = undefined;
        recordingState.value = 'stopped';
        if (failed || !chunks.length) {
          onError();
          return;
        }
        onVideo(new Blob(chunks, { type: 'video/webm' }));
      };
      current.start(250);
      recorder = current;
      recordingState.value = 'starting';
    }
    catch {
      onError();
    }
  }

  function pauseRecording() {
    if (recordingState.value === 'recording' && recorder?.state === 'recording') {
      recorder.pause();
      recordingState.value = 'paused';
    }
  }

  function resumeRecording() {
    if (recorder?.state === 'paused') {
      recorder.resume();
      recordingState.value = 'recording';
    }
  }

  function stopRecording() {
    if (recorder && recorder.state !== 'inactive') {
      recordingState.value = 'saving';
      recorder.stop();
    }
  }

  return { isRecordingSupported, recordingState, startRecording, pauseRecording, resumeRecording, stopRecording };
}
