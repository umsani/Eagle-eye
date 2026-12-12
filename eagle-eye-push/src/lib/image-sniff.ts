// The file's real type is read from its first bytes. The browser-supplied type and file name are never trusted.
export function sniffImage(bytes: Uint8Array): { ext: string; mime: string } | null {
  const at = (i: number, ...v: number[]) => v.every((n, k) => bytes[i + k] === n);
  if (at(0, 0xff, 0xd8, 0xff)) return { ext: "jpg", mime: "image/jpeg" };
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { ext: "png", mime: "image/png" };
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return { ext: "webp", mime: "image/webp" };
  if (at(4, 0x66, 0x74, 0x79, 0x70) && at(8, 0x61, 0x76, 0x69, 0x66)) return { ext: "avif", mime: "image/avif" };
  return null;
}

