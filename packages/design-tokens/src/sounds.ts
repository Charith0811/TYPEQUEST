export type SoundProfile = 'off' | 'mechanical' | 'soft' | 'beep';

export interface SoundConfig {
  profile: SoundProfile;
  volume: number; // 0.0 to 1.0
}
