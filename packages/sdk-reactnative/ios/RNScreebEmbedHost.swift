import Screeb
import UIKit

/// Holds the native slot and reports its content height, which Yoga does not read.
@objc(RNScreebEmbedHost)
public final class RNScreebEmbedHost: UIView {
  @objc public var onHeightChange: ((CGFloat) -> Void)?
  private var slot: ScreebEmbedView?
  private var reportedHeight: CGFloat = 0

  @objc public var name: String = "" {
    didSet {
      guard name != oldValue else { return }
      if let slot {
        slot.name = name
        return
      }
      let slot = ScreebEmbedView(name: name)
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
      self.slot = slot
    }
  }

  // The slot invalidates its intrinsic height when its widget resizes, which lays this view out again.
  public override func layoutSubviews() {
    super.layoutSubviews()
    guard let slot else { return }
    let height = max(slot.intrinsicContentSize.height, 0)
    guard height != reportedHeight else { return }
    reportedHeight = height
    onHeightChange?(height)
  }
}
