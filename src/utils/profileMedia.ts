type ImagePickerModule = typeof import('react-native-image-picker');

export async function pickProfilePhoto(): Promise<string | undefined> {
  let picker: ImagePickerModule;
  try {
    picker = await import('react-native-image-picker');
  } catch {
    return undefined;
  }

  return new Promise(resolve => {
    picker.launchImageLibrary(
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
        const uri = response.assets?.[0]?.uri;
        resolve(uri);
      },
    );
  });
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
  max.setFullYear(max.getFullYear() - 13);
  return max;
}
