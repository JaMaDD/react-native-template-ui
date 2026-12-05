import { useEffect, type FC } from 'react';
import type { ViewStyle } from 'react-native';
import { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useAlertInternalContext } from '../../../hooks/overlay';
import { useShadowStyle } from '../../../hooks/style';
import type { AlertProps } from '../../../types/overlay';
import type { AnimationSharedValue } from '../../../types/reanimated';
import type {
  AnimatedThemedViewProps,
  PropsWithRequiredChildren,
} from '../../../types/view';
import { overlayMaxWidthPercent } from '../../../utils/overlay/const';
import { updateSharedValWithSpring } from '../../../utils/reanimated/func';
import { ShadowDirection } from '../../../utils/style/const';
import AnimatedThemedView from '../../view/AnimatedThemedView';
import ThemedModal from '../modal/ThemedModal';

/**
 * @internal
 * Wrapper component that manages alert modal presentation and scale animations.
 * Handles show/hide animations with spring physics for smooth appearance.
 */
const AlertWrap: FC<
  PropsWithRequiredChildren<
    Pick<
      AlertProps,
      | 'customShowAnimation'
      | 'wrapProps'
      | 'title'
      | 'description'
      | 'buttons'
      | 'animated'
      | 'dismissible'
      | 'visible'
    > & {
      showSharedVal: AnimationSharedValue;
    }
  >
> = ({
  customShowAnimation,
  wrapProps,
  title,
  description,
  buttons,
  animated,
  dismissible,
  visible,
  showSharedVal,
  children,
}) => {
  const { onDismiss } = useAlertInternalContext();
  const shadowStyle = useShadowStyle(ShadowDirection.All);
  const animatedStyle = useAnimatedStyle<ViewStyle>(
    () => ({
      transform: [{ scale: showSharedVal.get() }],
    }),
    [showSharedVal]
  );
  useEffect(() => {
    if (!visible) {
      return;
    }

    if (customShowAnimation) {
      customShowAnimation(showSharedVal, 1);
    } else if (animated) {
      updateSharedValWithSpring(showSharedVal as SharedValue<number>, 1, {
        stiffness: 1800,
        damping: 200,
        mass: 20,
      });
    } else {
      showSharedVal.set(1);
    }
  }, [
    customShowAnimation,
    title,
    description,
    buttons,
    visible,
    showSharedVal,
  ]);

  const modalOnDismiss = () => {
    onDismiss?.();
  };
  const style: AnimatedThemedViewProps['style'] = [
    shadowStyle,
    wrapProps?.style,
  ];

  return (
    <ThemedModal
      visible={visible}
      onDismiss={modalOnDismiss}
      dismissible={dismissible}
      animationType={animated ? 'fade' : 'none'}
    >
      <AnimatedThemedView
        width={overlayMaxWidthPercent}
        padding={'l'}
        gap={'m'}
        backgroundColor={'background'}
        animatedStyle={animatedStyle}
        {...wrapProps}
        style={style}
      >
        {children}
      </AnimatedThemedView>
    </ThemedModal>
  );
};

export default AlertWrap;
