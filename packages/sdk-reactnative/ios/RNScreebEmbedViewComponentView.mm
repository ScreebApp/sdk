#import <React/RCTViewComponentView.h>
#import <react/renderer/components/ScreebReactNativeSpec/ComponentDescriptors.h>
#import <react/renderer/components/ScreebReactNativeSpec/EventEmitters.h>
#import <react/renderer/components/ScreebReactNativeSpec/Props.h>

#import "ScreebReactNative-Swift.h"

using namespace facebook::react;

@interface RNScreebEmbedViewComponentView : RCTViewComponentView
@end

@implementation RNScreebEmbedViewComponentView {
  RNScreebEmbedHost *_host;
}

+ (ComponentDescriptorProvider)componentDescriptorProvider
{
  return concreteComponentDescriptorProvider<RNScreebEmbedViewComponentDescriptor>();
}

// A recycled view would keep the last reported height while its new owner starts at 0.
+ (BOOL)shouldBeRecycled
{
  return NO;
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps = std::make_shared<const RNScreebEmbedViewProps>();
    _props = defaultProps;
    _host = [RNScreebEmbedHost new];
    __weak RNScreebEmbedViewComponentView *weakSelf = self;
    _host.onHeightChange = ^(CGFloat height) {
      RNScreebEmbedViewComponentView *strongSelf = weakSelf;
      if (strongSelf && strongSelf->_eventEmitter) {
        std::static_pointer_cast<const RNScreebEmbedViewEventEmitter>(strongSelf->_eventEmitter)
            ->onHeightChange({.height = height});
      }
    };
    self.contentView = _host;
  }
  return self;
}

- (void)updateProps:(const Props::Shared &)props oldProps:(const Props::Shared &)oldProps
{
  const auto &newProps = *std::static_pointer_cast<const RNScreebEmbedViewProps>(props);
  _host.name = [NSString stringWithUTF8String:newProps.name.c_str()];
  [super updateProps:props oldProps:oldProps];
}

@end
