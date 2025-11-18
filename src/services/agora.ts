import {
  createAgoraRtcEngine,
  IRtcEngine,
  ChannelProfileType,
  ClientRoleType,
} from 'react-native-agora';
import Constants from 'expo-constants';

const APP_ID = Constants.expoConfig?.extra?.AGORA_APP_ID || '';

class AgoraService {
  private engine: IRtcEngine | null = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      this.engine = createAgoraRtcEngine();
      await this.engine.initialize({
        appId: APP_ID,
        channelProfile: ChannelProfileType.ChannelProfileCommunication,
      });

      await this.engine.enableVideo();
      await this.engine.enableAudio();

      this.isInitialized = true;
      console.log('Agora engine initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Agora engine:', error);
      throw error;
    }
  }

  async joinChannel(
    token: string | null,
    channelName: string,
    uid: number = 0
  ): Promise<void> {
    if (!this.engine) {
      throw new Error('Agora engine not initialized');
    }

    try {
      await this.engine.joinChannel(token || '', channelName, uid, {
        clientRoleType: ClientRoleType.ClientRoleBroadcaster,
      });
      console.log('Joined channel:', channelName);
    } catch (error) {
      console.error('Failed to join channel:', error);
      throw error;
    }
  }

  async leaveChannel(): Promise<void> {
    if (!this.engine) {
      return;
    }

    try {
      await this.engine.leaveChannel();
      console.log('Left channel');
    } catch (error) {
      console.error('Failed to leave channel:', error);
      throw error;
    }
  }

  async switchCamera(): Promise<void> {
    if (!this.engine) {
      return;
    }

    try {
      await this.engine.switchCamera();
    } catch (error) {
      console.error('Failed to switch camera:', error);
    }
  }

  async muteLocalAudio(muted: boolean): Promise<void> {
    if (!this.engine) {
      return;
    }

    try {
      await this.engine.muteLocalAudioStream(muted);
    } catch (error) {
      console.error('Failed to mute audio:', error);
    }
  }

  async muteLocalVideo(muted: boolean): Promise<void> {
    if (!this.engine) {
      return;
    }

    try {
      await this.engine.muteLocalVideoStream(muted);
    } catch (error) {
      console.error('Failed to mute video:', error);
    }
  }

  getEngine(): IRtcEngine | null {
    return this.engine;
  }

  async destroy(): Promise<void> {
    if (this.engine) {
      await this.engine.leaveChannel();
      this.engine.release();
      this.engine = null;
      this.isInitialized = false;
      console.log('Agora engine destroyed');
    }
  }
}

export const agoraService = new AgoraService();

