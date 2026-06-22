import api from './api';
import { compressImage } from './compressImage';

// Compress the image in the browser (decision 2), then upload it to the backend via multer
// and return the absolute URL it was stored at (decision 1).
export async function uploadPhoto(file) {
  const dataUrl = await compressImage(file);
  const blob = await (await fetch(dataUrl)).blob();
  const form = new FormData();
  form.append('photo', blob, 'photo.jpg');
  // Let the browser set the multipart boundary (don't set Content-Type manually).
  const { data } = await api.post('/api/uploads/photo', form);
  return data.url;
}
