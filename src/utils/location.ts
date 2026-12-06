import Geolocation from '@react-native-community/geolocation';
import { Platform } from 'react-native';
import {
  check,
  openSettings,
  PERMISSIONS,
  request,
  RESULTS,
  type Permission,
} from 'react-native-permissions';

export type LocationCoords = {
  latitude: number;
  longitude: number;
};

export type LocationPermissionOutcome =
  | { status: 'granted' }
  | { status: 'denied' }
  | { status: 'blocked' };

function whenInUsePermission(): Permission {
  return Platform.OS === 'ios'
    ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
    : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
}

export async function checkLocationWhenInUse(): Promise<LocationPermissionOutcome> {
  const result = await check(whenInUsePermission());
  if (result === RESULTS.GRANTED || result === RESULTS.LIMITED) {
    return { status: 'granted' };
  }
  if (result === RESULTS.BLOCKED) {
    return { status: 'blocked' };
  }
  return { status: 'denied' };
}

export async function requestLocationWhenInUse(): Promise<LocationPermissionOutcome> {
  const result = await request(whenInUsePermission());
  if (result === RESULTS.GRANTED || result === RESULTS.LIMITED) {
    return { status: 'granted' };
  }
  if (result === RESULTS.BLOCKED) {
    return { status: 'blocked' };
  }
  return { status: 'denied' };
}

export { openSettings as openLocationSettings };

export function getCurrentCoords(): Promise<LocationCoords> {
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
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 120000,
      },
    );
  });
}