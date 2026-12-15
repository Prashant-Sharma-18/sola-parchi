// Custom Sola Parchi GATT Service & Room Code Characteristic UUIDs
export const SOLA_BLE_SERVICE_UUID = '0000501a-0000-1000-8000-00805f9b34fb';
export const SOLA_BLE_ROOM_CHAR_UUID = '0000501b-0000-1000-8000-00805f9b34fb';

export interface BluetoothScanResult {
  deviceName: string;
  roomCode: string | null;
}

interface BleNavigator extends Navigator {
  bluetooth?: {
    getAvailability?: () => Promise<boolean>;
    requestDevice: (options: {
      filters?: Array<{ services?: string[]; namePrefix?: string }>;
      optionalServices?: string[];
      acceptAllDevices?: boolean;
    }) => Promise<{
      name?: string;
      gatt?: {
        connect: () => Promise<{
          getPrimaryService: (uuid: string) => Promise<{
            getCharacteristic: (uuid: string) => Promise<{
              readValue: () => Promise<DataView>;
            }>;
          }>;
          disconnect: () => void;
        }>;
      };
    }>;
  };
}

export function isWebBluetoothSupported(): boolean {
  if (typeof navigator === 'undefined') return false;
  return Boolean((navigator as BleNavigator).bluetooth);
}

export async function scanForSolaRoom(): Promise<BluetoothScanResult> {
  const nav = navigator as BleNavigator;
  if (!nav.bluetooth) {
    throw new Error('Web Bluetooth is not supported on this browser. Use Nearby QR / Hotspot instead.');
  }

  const device = await nav.bluetooth.requestDevice({
    acceptAllDevices: true,
    optionalServices: [SOLA_BLE_SERVICE_UUID],
  });

  const deviceName = device.name || 'Nearby Device';

  // 1. Check if the advertised device name already contains a SOLA-XXXX code
  const nameMatch = deviceName.toUpperCase().match(/SOLA-?[A-Z0-9]{4}/);
  if (nameMatch) {
    const raw = nameMatch[0].replace('-', '');
    return {
      deviceName,
      roomCode: `SOLA-${raw.slice(4)}`,
    };
  }

  // 2. Otherwise try reading the Sola Parchi GATT room characteristic
  if (device.gatt) {
    try {
      const server = await device.gatt.connect();
      const service = await server.getPrimaryService(SOLA_BLE_SERVICE_UUID);
      const char = await service.getCharacteristic(SOLA_BLE_ROOM_CHAR_UUID);
      const value = await char.readValue();
      const decoded = new TextDecoder().decode(value).trim().toUpperCase();
      server.disconnect();
      if (decoded) {
        return { deviceName, roomCode: decoded };
      }
    } catch {
      // Device does not expose Sola Parchi GATT service
    }
  }

  return { deviceName, roomCode: null };
}
