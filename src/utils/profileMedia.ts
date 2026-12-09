type ImagePickerModule = typeof import('react-native-image-picker');

async function launchPicker(source: 'camera' | 'gallery'): Promise<string | undefined> {
  let picker: ImagePickerModule;
  try {
    picker = await import('react-native-image-picker');
  } catch {
    return undefined;
  }

  const launch =
    source === 'camera' ? picker.launchCamera : picker.launchImageLibrary;

  return new Promise(resolve => {
    launch(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1200,
        maxHeight: 1200,
      },
      response => {
        if (response.didCancel || response.errorCode) {
          resolve(undefined);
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
