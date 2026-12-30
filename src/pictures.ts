import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { AppError } from './strings';

/** Makes a new, smaller JPEG. That also drops hidden data such as the place where the photo was taken. */
async function shrink(a: ImagePicker.ImagePickerAsset, longest: number, square: boolean, compress: number): Promise<string> {
  try {
    const job = ImageManipulator.manipulate(a.uri);
    if (square) { const side = Math.min(a.width, a.height); job.crop({ originX: Math.floor((a.width - side) / 2), originY: Math.floor((a.height - side) / 2), width: side, height: side }); }
    const big = Math.max(square ? Math.min(a.width, a.height) : Math.max(a.width, a.height));
    if (big > longest) job.resize(a.width >= a.height ? { width: longest } : { height: longest });
    const { base64 } = await (await job.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress, base64: true });
    if (!base64) throw new Error();
    return base64.replace(/^data:[^,]*,/, '').replace(/\s/g, '');
  } catch { throw new AppError('picture'); }
}

async function pick(camera: boolean, square: boolean) {
  if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) throw new AppError('permission');
  const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1, exif: false, ...(square && { allowsEditing: true, aspect: [1, 1] }) };
  const r = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
  return r.canceled ? null : r.assets[0]!;
}
/** A picture to read a card from, or null when the person changed their mind. */
export const paperCard = async (camera: boolean) => { const a = await pick(camera, false); return a && shrink(a, 1600, false, 0.75); };
export const portrait = async () => { const a = await pick(false, true); return a && shrink(a, 416, true, 0.82); };
