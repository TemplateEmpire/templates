export function contentDispositionAttachment(filename: string): string {
  const safeName = filename.replace(/[/\\\r\n"]/g, '_').slice(0, 180) || 'download';
  return `attachment; filename="${safeName}"`;
}
