/** @internal */
import type { FC, ReactNode } from 'react';
import { lazy, useLayoutEffect, useState } from 'react';
import { GestureDetector } from 'react-native-gesture-handler';
import {
  useActionSheetGesture,
  useActionSheetHeaderMinHeight,
  useActionSheetInternalContext,
  useActionSheetOnDismiss,
} from '../../../hooks/overlay';
import type { ThemedIconButtonProps } from '../../../types/button';
import type { CustomThemedIconProps } from '../../../types/icon';
import type { ActionSheetHeaderProps } from '../../../types/overlay';
import type { ThemedTextProps } from '../../../types/text';
import {
  actionSheetHeaderIconSize,
  actionSheetHeaderPaddingKey,
} from '../../../utils/overlay/const';
import { isPlatformWeb } from '../../../utils/react/func';
import { BorderSize } from '../../../utils/theme/const';
import ThemedView from '../../view/ThemedView';

let ThemedText: FC<ThemedTextProps>;
let ThemedIconButton: FC<ThemedIconButtonProps>;
if (isPlatformWeb()) {
  ThemedText = lazy(() => import('../../text/ThemedText'));
  ThemedIconButton = lazy(() => import('../../button/ThemedIconButton'));
} else {
  ThemedText = require('../../text/ThemedText').default;
  ThemedIconButton = require('../../button/ThemedIconButton').default;
}

/**
 * @internal
 * Header component for action sheets with optional title and close button.
 * Supports gesture detection for drag-to-dismiss functionality.
 */
const ActionSheetHeader: FC<ActionSheetHeaderProps> = ({
  headerRef,
  headerShowDismissIcon = true,
  headerWrapProps,
  headerTextProps,
  headerIconButtonProps = {},
  headerChildren,
}) => {
  const { title, headerViewRef } = useActionSheetInternalContext();
  const gesture = useActionSheetGesture();
  const minHeight = useActionSheetHeaderMinHeight();
  const onDismiss = useActionSheetOnDismiss();
  const [headerTitle, setHeaderTitle] = useState(title);
  useLayoutEffect(() => {
    if (!headerRef) {
      return;
    }

    headerRef.current = {
      setTitle: setHeaderTitle,
    };
  }, [headerRef]);

  const onIconPress: ThemedIconButtonProps['onPress'] = () => {
    onDismiss();
  };
  const hasHeaderContent = !!headerTitle || headerShowDismissIcon;
  const {
    iconComponent,
    iconName,
    iconSize,
    iconColor,
    iconStyle,
    iconProps,
    ...tempHeaderIconButtonProps
  } = headerIconButtonProps;
  const dismissIconProps: CustomThemedIconProps = iconComponent
    ? { iconComponent }
    : {
        iconName: iconName ?? 'cross',
        iconSize: iconSize ?? actionSheetHeaderIconSize,
        iconColor,
        iconStyle,
        iconProps,
      };
  const headerContent: ReactNode = (
    <ThemedView
      ref={headerChildren ? undefined : headerViewRef}
      justifyContent={'center'}
      alignItems={'center'}
      minHeight={hasHeaderContent ? minHeight : undefined}
      padding={headerChildren ? undefined : actionSheetHeaderPaddingKey}
      borderBottomWidth={headerChildren ? undefined : BorderSize.S}
      borderColor={'border'}
      backgroundColor={'transparent'}
      {...(headerChildren ? undefined : headerWrapProps)}
    >
      {!!headerTitle || headerShowDismissIcon ? (
        <>
          {!!headerTitle && (
            <ThemedText variant={'textMBold'} {...headerTextProps}>
              {headerTitle}
            </ThemedText>
          )}
          {headerShowDismissIcon && (
            <ThemedIconButton
              onPress={onIconPress}
              position={'absolute'}
              left={0}
              {...tempHeaderIconButtonProps}
              {...dismissIconProps}
            />
          )}
        </>
      ) : (
        <ThemedView
          width={'10%'}
          height={BorderSize.XL}
          backgroundColor={'separator'}
        />
      )}
    </ThemedView>
  );

  return (
    <GestureDetector gesture={gesture}>
      {headerChildren ? (
        <ThemedView
          ref={headerViewRef}
          padding={actionSheetHeaderPaddingKey}
          borderBottomWidth={BorderSize.S}
          borderColor={'separator'}
          gap={actionSheetHeaderPaddingKey}
          {...headerWrapProps}
        >
          {headerContent}
          {headerChildren}
        </ThemedView>
      ) : (
        headerContent
      )}
    </GestureDetector>
  );
};

export default ActionSheetHeader;
