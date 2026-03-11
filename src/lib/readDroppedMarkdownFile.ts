export async function readDroppedMarkdownFile(files: FileList | null) {
  const file = files?.[0];
  if (!file) {
    return null;
  }

  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('Failed to read file'));
    reader.readAsText(file);
  });
}
