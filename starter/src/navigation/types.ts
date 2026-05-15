import { NavigatorScreenParams } from '@react-navigation/native';

export type HomeStackParamList = {
  ProjectList: undefined;
  ProjectDetail: { projectId: string };
};

export type RootTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  SavedTab: undefined;
};
