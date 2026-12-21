<script setup lang="ts">
import { useMediaRecorder } from './useMediaRecorder';

interface Media { type: 'image' | 'video'; value: string; createdAt: Date }
const devices = navigator.mediaDevices;
const isSupported = !!devices?.getUserMedia;
const cameras = ref<MediaDeviceInfo[]>([]);
const microphones = ref<MediaDeviceInfo[]>([]);
const currentCamera = ref('');
const currentMicrophone = ref('');
const permissionGranted = ref(false);
const busy = ref(false);
const error = ref('');
const ready = ref(false);
const video = ref<HTMLVideoElement>();
const stream = shallowRef<MediaStream>();
const medias = ref<Media[]>([]);
let disposed = false;

function saveMedia(type: Media['type'], blob: Blob | null) {
  if (disposed) {
    return;
  }
  if (!blob) {
    error.value = 'captureFailed';
    return;
  }
  medias.value.unshift({ type, value: URL.createObjectURL(blob), createdAt: new Date() });
}

const {
  isRecordingSupported, startRecording, stopRecording, pauseRecording, recordingState, resumeRecording,
} = useMediaRecorder(stream, blob => saveMedia('video', blob), () => { error.value = 'captureFailed'; });

function stop() {
  stopRecording();
  stream.value?.getTracks().forEach(track => track.stop());
  stream.value = undefined;
  ready.value = false;
}

async function refreshDevices() {
  const list = await devices.enumerateDevices?.().catch(() => []) ?? [];
  cameras.value = list.filter(d => d.kind === 'videoinput' && d.deviceId);
  microphones.value = list.filter(d => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default');
  if (!cameras.value.some(d => d.deviceId === currentCamera.value)) {
    currentCamera.value = '';
  }
  if (!microphones.value.some(d => d.deviceId === currentMicrophone.value)) {
    currentMicrophone.value = '';
  }
}

async function openCamera(preview: boolean) {
  if (busy.value || stream.value) {
    return;
  }
  busy.value = true;
  error.value = '';
  let source: MediaStream | undefined;
  try {
    const mic = currentMicrophone.value;
    source = await devices.getUserMedia({
      video: currentCamera.value ? { deviceId: { exact: currentCamera.value } } : true,
      audio: mic && mic !== 'default' ? { deviceId: { exact: mic } } : !!mic,
    });
    await refreshDevices();
    if (disposed) {
      return;
    }
    permissionGranted.value = true;
    if (preview) {
      stream.value = source;
      for (const track of source.getTracks()) {
        track.onended = () => {
          if (stream.value === source) {
            stop();
            error.value = 'unavailable';
          }
        };
      }
    }
  }
  catch (e) {
    error.value = e instanceof DOMException && e.name === 'NotAllowedError' ? 'permissionBlocked' : 'unavailable';
    if (preview) {
      await refreshDevices();
    }
  }
  finally {
    if (source !== stream.value) {
      source?.getTracks().forEach(track => track.stop());
    }
    busy.value = false;
  }
}

function takeScreenshot() {
  const frame = video.value;
  if (frame?.videoWidth && frame.videoHeight && ready.value) {
    const canvas = document.createElement('canvas');
    canvas.width = frame.videoWidth;
    canvas.height = frame.videoHeight;
    canvas.getContext('2d')?.drawImage(frame, 0, 0);
    canvas.toBlob(blob => saveMedia('image', blob), 'image/png');
  }
}

function removeMedia(index: number) {
  URL.revokeObjectURL(medias.value[index].value);
  medias.value.splice(index, 1);
}

onBeforeUnmount(() => {
  disposed = true;
  stop();
  medias.value.forEach(media => URL.revokeObjectURL(media.value));
});

function downloadMedia({ type, value, createdAt }: Media) {
  const link = document.createElement('a');
  link.href = value;
  link.download = `${type}-${createdAt.getTime()}.${type === 'image' ? 'png' : 'webm'}`;
  link.click();
}
</script>

<template>
  <div min-w-0 w-full>
    <c-alert v-if="error" role="alert" mb-3>
      {{ $t(`tools.camera-recorder.${error}`) }}
    </c-alert>
    <c-card v-if="!isSupported">
      {{ $t('tools.camera-recorder.notSupported') }}
    </c-card>
    <c-card v-else-if="!permissionGranted" text-center>
      {{ $t('tools.camera-recorder.permissionNeeded') }}
      <div mt-4 flex justify-center>
        <c-button :disabled="busy" :aria-disabled="busy" data-test-id="grant" @click="openCamera(false)">
          {{ $t('tools.camera-recorder.grantPermission') }}
        </c-button>
      </div>
    </c-card>
    <c-card v-else>
      <div v-if="!stream" flex flex-col gap-3>
        <label>
          {{ $t('tools.camera-recorder.videoLabel') }}
          <select v-model="currentCamera" :disabled="busy" w-full>
            <option value="">{{ $t('tools.camera-recorder.defaultCamera') }}</option>
            <option v-for="(d, i) in cameras" :key="d.deviceId" :value="d.deviceId">{{ d.label || i + 1 }}</option>
          </select>
        </label>
        <label>
          {{ $t('tools.camera-recorder.audioLabel') }}
          <select v-model="currentMicrophone" :disabled="busy" data-test-id="audio" w-full>
            <option value="">{{ $t('tools.camera-recorder.silent') }}</option>
            <option value="default">{{ $t('tools.camera-recorder.defaultMic') }}</option>
            <option v-for="(d, i) in microphones" :key="d.deviceId" :value="d.deviceId">{{ d.label || i + 1 }}</option>
          </select>
        </label>
        <c-button :disabled="busy" :aria-disabled="busy" type="primary" data-test-id="open" @click="openCamera(true)">
          {{ $t('tools.camera-recorder.startWebcam') }}
        </c-button>
      </div>

      <div v-else>
        <video ref="video" :srcObject.prop="stream" autoplay muted playsinline max-h-full w-full @loadeddata="ready = true" />
        <div flex flex-wrap items-center justify-center gap-2>
          <c-button data-test-id="photo" :aria-disabled="!ready" :disabled="!ready" @click="takeScreenshot">
            <span mr-2> <icon-mdi-camera /></span>
            {{ $t('tools.camera-recorder.takeScreenshot') }}
          </c-button>

          <div v-if="isRecordingSupported" flex flex-wrap justify-center gap-2>
            <c-button v-if="recordingState === 'stopped'" :disabled="!ready" :aria-disabled="!ready" data-test-id="record" @click="error = ''; startRecording()">
              <span mr-2> <icon-mdi-video /></span>
              {{ $t('tools.camera-recorder.startRecording') }}
            </c-button>

            <c-button v-if="recordingState === 'recording'" @click="pauseRecording">
              <span mr-2> <icon-mdi-pause /></span>
              {{ $t('tools.camera-recorder.pauseRecording') }}
            </c-button>

            <c-button v-if="recordingState === 'paused'" @click="resumeRecording">
              <span mr-2> <icon-mdi-play /></span>
              {{ $t('tools.camera-recorder.resumeRecording') }}
            </c-button>

            <c-button v-if="recordingState !== 'stopped'" data-test-id="stop" :aria-disabled="recordingState === 'saving'" :disabled="recordingState === 'saving'" type="error" @click="stopRecording">
              <span mr-2> <icon-mdi-record /></span>
              {{ $t('tools.camera-recorder.stopRecording') }}
            </c-button>
          </div>
          <div v-else italic op-60>
            {{ $t('tools.camera-recorder.recordingNotSupported') }}
          </div>
          <c-button data-test-id="close" @click="stop">
            {{ $t('tools.camera-recorder.close') }}
          </c-button>
        </div>
      </div>
    </c-card>

    <div grid grid-cols-1 mt-5 gap-2 sm:grid-cols-2>
      <c-card v-for="({ type, value, createdAt }, index) in medias" :key="value" min-w-0>
        <img v-if="type === 'image'" :src="value" max-h-full w-full :alt="$t('tools.camera-recorder.alt')">

        <video v-else :src="value" preload="auto" playsinline controls max-h-full w-full @error="error = 'playbackFailed'" />

        <div flex flex-wrap items-center justify-between>
          <div font-bold>
            {{ type === 'image' ? $t('tools.camera-recorder.screenshot') : $t('tools.camera-recorder.video') }}
          </div>

          <div flex gap-2>
            <c-button :aria-label="$t('tools.camera-recorder.download')" data-test-id="download" @click="downloadMedia({ type, value, createdAt })">
              <icon-mdi-download />
            </c-button>

            <c-button :aria-label="$t('tools.camera-recorder.remove')" data-test-id="remove" @click="removeMedia(index)">
              <icon-mdi-delete-outline />
            </c-button>
          </div>
        </div>
      </c-card>
    </div>
  </div>
</template>

<style scoped>
select {
  background: transparent;
  color: inherit;
  border: 1px solid #8888;
  padding: 8px;
  border-radius: 6px;
}
option {
  color: CanvasText;
  background: Canvas;
}
</style>
