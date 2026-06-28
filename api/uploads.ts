import { apiClient } from './client';
import type { UploadedAsset } from '../types';
import { Platform } from 'react-native';

type UploadEnvelope = {
  asset: UploadedAsset;
};

const remoteUrlPattern = /^https?:\/\//i;

export const isRemoteUrl = (url?: string | null) => Boolean(url && remoteUrlPattern.test(url));

export const uploadsApi = {
  uploadFile: async (payload: {
    uri: string;
    name?: string;
    mimeType?: string;
    purpose?: 'avatar' | 'chat' | 'misc';
  }): Promise<UploadedAsset> => {
    const formData = new FormData();
    formData.append('purpose', payload.purpose ?? 'misc');

    const fileName = payload.name ?? `upload-${Date.now()}`;

    if (Platform.OS === 'web') {
      const response = await fetch(payload.uri);
      if (!response.ok) {
        throw new Error('Unable to read the selected file.');
      }

      const blob = await response.blob();
      const file = new File([blob], fileName, {
        type: payload.mimeType ?? blob.type ?? 'image/jpeg',
      });
      formData.append('file', file);
    } else {
      formData.append('file', {
        uri: payload.uri,
        name: fileName,
        type: payload.mimeType ?? 'image/jpeg',
      } as unknown as Blob);
    }

    const { data } = await apiClient.post<UploadEnvelope>('/uploads', formData, {
      timeout: 30000,
    });

    return data.asset;
  },
};
