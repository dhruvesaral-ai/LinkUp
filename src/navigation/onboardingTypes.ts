export type OnboardingStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  CreatorLogin: undefined;
  CreatorMedia: undefined;
  Location: undefined;
  Gender: undefined;
  DateOfBirth: undefined;
  Name: undefined;
  ProfilePicture: undefined;
  Languages: undefined;
  Complete: undefined;
};

export const onboardingSteps = [
  'Location', 'Gender', 'DateOfBirth', 'Name', 'ProfilePicture', 'Languages', 'Complete',
] as const satisfies readonly (keyof OnboardingStackParamList)[];

export type OnboardingStep = typeof onboardingSteps[number];
