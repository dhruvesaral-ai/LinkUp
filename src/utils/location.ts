import Geolocation from '@react-native-community/geolocation';
import { Platform } from 'react-native';
import {
  checkMultiple,
  openSettings,
  PERMISSIONS,
  requestMultiple,
  RESULTS,
  type PermissionStatus,
} from 'react-native-permissions';

export type LocationCoords = {
  latitude: number;
  longitude: number;
};

export type LocationPermissionOutcome =
  | { status: 'granted' }
  | { status: 'denied' }
  | { status: 'blocked' };

function locationPermissions() {
  return Platform.OS === 'ios'
    ? [PERMISSIONS.IOS.LOCATION_WHEN_IN_USE]
    : [
        PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION,
        PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION,
      ];
}

function permissionOutcome(
  results: PermissionStatus[],
): LocationPermissionOutcome {
  if (
    results.some(
      result => result === RESULTS.GRANTED || result === RESULTS.LIMITED,
    )
  ) {
    return { status: 'granted' };
  }
  if (results.includes(RESULTS.BLOCKED)) {
    return { status: 'blocked' };
  }
  return { status: 'denied' };
}

export async function requestLocationWhenInUse(): Promise<LocationPermissionOutcome> {
  const permissions = locationPermissions();
  const current = await checkMultiple(permissions);
  const outcome = permissionOutcome(
    permissions.map(permission => current[permission]),
  );
  if (outcome.status === 'granted') return outcome;
  const requested = await requestMultiple(permissions);
  return permissionOutcome(
    permissions.map(permission => requested[permission]),
  );
}

export { openSettings as openLocationSettings };

function locationErrorCode(error: unknown) {
  return typeof error === 'object' && error !== null && 'code' in error
    ? error.code
    : undefined;
}

export function locationErrorMessage(error: unknown) {
  const code = locationErrorCode(error);
  if (code === 1) return 'Allow Vibelo to use your location in app settings.';
  if (code === 2)
    return 'Turn on your device’s Location Services and try again.';
  if (code === 3)
    return 'Getting your location took too long. Try again with Wi-Fi on or near a window.';
  return 'Could not read your location right now. Please try again.';
}

export async function getCurrentCoords(): Promise<LocationCoords> {
  Geolocation.setRNConfiguration({ skipPermissionRequests: true });
  try {
    return await readCoords(false, 8000);
  } catch (error) {
    const code = locationErrorCode(error);
    if (code !== 2 && code !== 3) throw error;
    if (Platform.OS === 'android') {
      const permission = PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
      const statuses = await checkMultiple([permission]);
      if (statuses[permission] !== RESULTS.GRANTED) throw error;
    }
    return readCoords(true, 12000);
  }
}

function readCoords(
  enableHighAccuracy: boolean,
  timeout: number,
): Promise<LocationCoords> {
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      position => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      error => reject(error),
      {
        enableHighAccuracy,
        timeout,
        maximumAge: 120000,
      },
    );
  });
}
