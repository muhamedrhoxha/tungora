export type NfcResult = 'done' | 'none' | 'off' | 'fail' | 'cancelled';
export const writeTag = async (_url: string, _hint: string): Promise<NfcResult> => 'none';
export const stopTag = () => {};
