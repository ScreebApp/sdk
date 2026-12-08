import Flutter
import Screeb
import UIKit

final class ScreebEmbedViewFactory: NSObject, FlutterPlatformViewFactory {
  static let viewType = "plugin_screeb/embed"
  private let messenger: FlutterBinaryMessenger

  init(messenger: FlutterBinaryMessenger) {
    self.messenger = messenger
  }

  func create(withFrame frame: CGRect, viewIdentifier viewId: Int64, arguments args: Any?) -> FlutterPlatformView {
    ScreebEmbedPlatformView(
      name: args as? String ?? "",
      channel: FlutterMethodChannel(name: "plugin_screeb/embed_\(viewId)", binaryMessenger: messenger)
    )
  }

  func createArgsCodec() -> FlutterMessageCodec & NSObjectProtocol {
    FlutterStandardMessageCodec.sharedInstance()
  }
}

/// Holds the native slot and sends its content height to Dart, which sizes the widget.
private final class ScreebEmbedPlatformView: UIView, FlutterPlatformView {
  private let slot: ScreebEmbedView
  private let channel: FlutterMethodChannel
  private var reportedHeight: CGFloat = -1

  init(name: String, channel: FlutterMethodChannel) {
    slot = ScreebEmbedView(name: name)
    self.channel = channel
    super.init(frame: .zero)
    slot.translatesAutoresizingMaskIntoConstraints = false
    addSubview(slot)
    // The slot's required intrinsic height wins; with fit-to-parent it has none and fills this view.
    let bottom = slot.bottomAnchor.constraint(equalTo: bottomAnchor)
    bottom.priority = .defaultLow
    NSLayoutConstraint.activate([
      slot.topAnchor.constraint(equalTo: topAnchor),
      slot.leadingAnchor.constraint(equalTo: leadingAnchor),
      slot.trailingAnchor.constraint(equalTo: trailingAnchor),
      bottom,
    ])
  }

  required init?(coder: NSCoder) {
    fatalError("init(coder:) is not supported")
  }

  func view() -> UIView { self }

  // The slot invalidates its intrinsic height when its widget resizes, which lays this view out again.
  override func layoutSubviews() {
    super.layoutSubviews()
    let height = max(slot.intrinsicContentSize.height, 0)
    guard height != reportedHeight else { return }
    reportedHeight = height
    channel.invokeMethod("height", arguments: Double(height))
  }
}
