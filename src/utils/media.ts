import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';

export async function captureSelfie(): Promise<string | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) return null;
  const result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.2, allowsEditing: false });
  if (result.canceled || !result.assets[0]) return null;
  const asset = result.assets[0];
  const compressed = await manipulateAsync(asset.uri, [{ resize: { width: 720 } }], { compress: 0.2, format: SaveFormat.JPEG });
  const info = await FileSystem.getInfoAsync(compressed.uri, { size: true });
  if (!info.exists || !info.size || info.size > 200 * 1024) return null;
  return compressed.uri;
}

export async function copyPrivateMedia(uri: string, prefix: string): Promise<string> {
  const dir = `${FileSystem.documentDirectory}private-media/`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  const target = `${dir}${prefix}_${Date.now()}.jpg`;
  await FileSystem.copyAsync({ from: uri, to: target });
  return target;
}
