export class UnsupportedDroppedFileError extends Error {
  constructor() {
    super('Unsupported dropped file');
    this.name = 'UnsupportedDroppedFileError';
  }
}

export async function readDroppedMarkdownFile(files: FileList | null) {
  const file = files?.[0];
  if (!file) {
    return null;
  }

  if (!file.name.toLowerCase().endsWith('.md')) {
    throw new UnsupportedDroppedFileError();
  }

  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
