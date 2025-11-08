import { storagePut } from "./storage";

/**
 * Module de gestion de l'upload de photos de profil
 */

interface UploadPhotoParams {
  userId: number;
  photoBase64: string;
  mimeType: string;
}

/**
 * Upload une photo de profil vers S3
 * @param params - Paramètres de l'upload
 * @returns URL de la photo uploadée
 */
export async function uploadProfilePhoto(params: UploadPhotoParams): Promise<string> {
  const { userId, photoBase64, mimeType } = params;
  
  // Convertir base64 en Buffer
  const buffer = Buffer.from(photoBase64, 'base64');
  
  // Générer un nom de fichier unique
  const timestamp = Date.now();
  const extension = mimeType.split('/')[1];
  const fileName = `profile-${userId}-${timestamp}.${extension}`;
  
  // Upload vers S3
  const { url } = await storagePut(
    `users/${userId}/${fileName}`,
    buffer,
    mimeType
  );
  
  return url;
}

/**
 * Valide le type MIME de l'image
 */
export function validateImageMimeType(mimeType: string): boolean {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
  return allowedTypes.includes(mimeType);
}

/**
 * Valide la taille de l'image (max 2MB)
 */
export function validateImageSize(base64: string): boolean {
  const sizeInBytes = (base64.length * 3) / 4;
  const maxSizeInBytes = 2 * 1024 * 1024; // 2MB
  return sizeInBytes <= maxSizeInBytes;
}
