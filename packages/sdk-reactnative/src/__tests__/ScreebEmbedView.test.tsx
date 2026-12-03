import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { StyleSheet } from 'react-native';
import { ScreebEmbedView } from '../index';

jest.mock('../NativeScreebReactNative', () => ({}));

const render = (element: React.ReactElement) => {
  let renderer: ReactTestRenderer | undefined;
  act(() => {
    renderer = create(element);
  });
  return renderer!;
};

const nativeSlot = (renderer: ReactTestRenderer) =>
  renderer.root.find((node) => (node.type as unknown) === 'RNScreebEmbedView');

describe('ScreebEmbedView', () => {
  it('passes the slot name to the native view and starts collapsed', () => {
    const slot = nativeSlot(
      render(<ScreebEmbedView name="home-banner" testID="slot" />)
    );

    expect(slot.props.name).toBe('home-banner');
    expect(slot.props.testID).toBe('slot');
    expect(StyleSheet.flatten(slot.props.style).height).toBe(0);
  });

  it('takes the height the native slot reports', () => {
    const renderer = render(
      <ScreebEmbedView name="home-banner" style={{ marginTop: 8 }} />
    );

    act(() => {
      nativeSlot(renderer).props.onHeightChange({
        nativeEvent: { height: 212.5 },
      });
    });

    expect(StyleSheet.flatten(nativeSlot(renderer).props.style)).toEqual({
      height: 212.5,
      marginTop: 8,
    });
  });

  it('lets the host style set the height, for fit-to-parent widgets', () => {
    const slot = nativeSlot(
      render(<ScreebEmbedView name="hero" style={{ height: 300 }} />)
    );

    expect(StyleSheet.flatten(slot.props.style).height).toBe(300);
  });
});
