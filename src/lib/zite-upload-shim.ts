import { useState } from 'react';

/*
 * Stand-in for the Zite hosted-uploader hook (`zitejs/upload`). App Loka's
 * admin area uses it to upload images to Zite's file service, which this
 * deployment does not have. Every caller already catches the error and tells
 * the admin to paste an image URL instead.
 */
export function useUpload() {
  const [isUploading] = useState(false);

  const upload = async (_file: File): Promise<{ url: string }> => {
    throw new Error('Uploads are unavailable in this deployment — paste an image URL instead.');
  };

  return { upload, isUploading };
}
