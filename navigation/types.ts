import type { NavigatorScreenParams } from '@react-navigation/native';
import type { RidePost } from '../types';

export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  PostRide: undefined;
  Notifications: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  ResetPassword:
    | {
        token?: string;
        email?: string;
      }
    | undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Inbox: undefined;
  RideDetails: {
    rideId: string;
    ride?: RidePost;
  };
  Chat: {
    participantId: string;
    participantName: string;
    participantPhotoUri?: string;
    conversationId?: string;
    rideId?: string | null;
    bookingId?: string | null;
  };
};
