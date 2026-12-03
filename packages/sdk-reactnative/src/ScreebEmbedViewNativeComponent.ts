import {
  codegenNativeComponent,
  type CodegenTypes,
  type ViewProps,
} from 'react-native';

export interface NativeProps extends ViewProps {
  name: string;
  onHeightChange?: CodegenTypes.DirectEventHandler<
    Readonly<{ height: CodegenTypes.Double }>
  >;
}

export default codegenNativeComponent<NativeProps>('RNScreebEmbedView');
