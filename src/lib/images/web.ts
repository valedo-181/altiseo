/**
 * Image prête pour le site du client : un JPEG léger. WhatsApp n'affiche pas l'aperçu d'un lien si son image
 * dépasse 600 Ko, et les PNG générés font plus de 1 Mo. En cas d'échec, l'image d'origine part telle quelle.
 */
import sharp from "sharp";

export type WebImage = { bytes: Uint8Array; contentType: "image/jpeg" | "image/png" | "image/webp" };

const LIGHT = 500 * 1024;

export async function toWebImage(image: WebImage): Promise<WebImage> {
  if (image.bytes.length <= LIGHT) return image;
  try {
    for (const quality of [82, 65]) {
      const out = await sharp(image.bytes).rotate().resize({ width: 1600, withoutEnlargement: true }).flatten({ background: "#ffffff" }).jpeg({ quality, progressive: true }).toBuffer();
      if (out.length <= LIGHT || quality === 65) return out.length < image.bytes.length ? { bytes: new Uint8Array(out), contentType: "image/jpeg" } : image;
    }
  } catch (e) {
    console.error("image.web", e instanceof Error ? e.message : e);
  }
  return image;
}
