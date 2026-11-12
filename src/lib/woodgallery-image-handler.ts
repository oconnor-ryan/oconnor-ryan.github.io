import { WOOD_GALLERY_IMAGES } from "@/lib/wood-gallery-list";



export function getImageMetaData() {
  return WOOD_GALLERY_IMAGES;
}

export function getImageUrls() {
  return WOOD_GALLERY_IMAGES.map(i => i.img_url)
}