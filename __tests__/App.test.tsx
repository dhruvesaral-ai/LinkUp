/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';

jest.mock('../src/navigation/RootNavigator', () => {
  const ReactMock = require('react');
  const { Text } = require('react-native');
  return {
    RootNavigator: () => ReactMock.createElement(Text, null, 'Vibelo'),
  };
});

import App from '../App';

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});