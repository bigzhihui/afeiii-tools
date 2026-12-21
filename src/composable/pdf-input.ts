import { inspectPdf } from '@/utils/pdf';

export function usePdfInput() {
  const file = shallowRef<{ name: string; size: number; bytes: ArrayBuffer; pageCount: number } | null>(null);
  const fileError = ref<'encrypted' | 'invalid' | null>(null);
  const opening = ref(false);
  const failed = ref(false);
  let version = 0;

  function clear() {
    version++;
    file.value = null;
    fileError.value = null;
    failed.value = false;
    opening.value = false;
  }

  async function open(selected: File) {
    clear();
    const id = version;
    opening.value = true;
    try {
      const bytes = await selected.arrayBuffer();
      const result = await inspectPdf(bytes);
      if (id === version) {
        if (result.ok) {
          file.value = { name: selected.name, size: selected.size, bytes, pageCount: result.pageCount };
        }
        else {
          fileError.value = result.reason;
        }
      }
    }
    catch {
      if (id === version) {
        fileError.value = 'invalid';
      }
    }
    finally {
      if (id === version) {
        opening.value = false;
      }
    }
  }

  onBeforeUnmount(clear);
  return { file, fileError, failed, opening, open, clear };
}
