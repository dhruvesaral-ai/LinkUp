import { PermissionsAndroid, Platform } from 'react-native';

type ImagePickerModule = typeof import('react-native-image-picker');

async function launchPicker(source: 'camera' | 'gallery'): Promise<string | undefined> {
  if (source === 'camera' && Platform.OS === 'android') {
    const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
    if (result !== PermissionsAndroid.RESULTS.GRANTED) {
      throw new Error('Allow camera access in Settings or choose a photo from your gallery.');
    }
  }

  const picker: ImagePickerModule = await import('react-native-image-picker');

  const launch =
    source === 'camera' ? picker.launchCamera : picker.launchImageLibrary;

  return new Promise((resolve, reject) => {
    launch(
      {
        mediaType: 'photo',
        assetRepresentationMode: 'compatible',
        quality: 0.8,
        maxWidth: 1200,
        maxHeight: 1200,
      },
      response => {
        if (response.didCancel) {
          resolve(undefined);
          return;
        }
        if (response.errorCode) {
          const message = response.errorCode === 'permission'
            ? 'Allow photo access in Settings and try again.'
            : source === 'camera' ? 'Could not open the camera.' : 'Could not open the photo gallery.';
          reject(new Error(message));
          return;
        }
        resolve(response.assets?.[0]?.uri);
      },
    );
  });
}

export function pickProfilePhoto(): Promise<string | undefined> {
  return launchPicker('gallery');
}

export function takeProfilePhoto(): Promise<string | undefined> {
  return launchPicker('camera');
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const parsed = new Date(`${value}T12:00:00`);
  return !Number.isNaN(parsed.getTime());
}

export function formatDisplayDate(iso: string): string {
  if (!isIsoDate(iso)) {
    return '';
  }
  return new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function maxTeenBirthDate(): Date {
  const max = new Date();
  max.setFullYear(max.getFullYear() - 18);
  return max;
}
