#
# To learn more about a Podspec see http://guides.cocoapods.org/syntax/podspec.html.
# Run `pod lib lint plugin_screeb.podspec` to validate before publishing.
#
Pod::Spec.new do |s|
  s.name             = 'plugin_screeb'
  s.version          = '5.0.0'
  s.summary          = 'Screeb - Continuous Product Discovery Without the Time Sink'
  s.description      = 'Screeb - Continuous Product Discovery Without the Time Sink'
  s.homepage         = 'https://screeb.app'
  s.license          = { :file => '../LICENSE' }
  s.author           = { 'Samuel Berthe' => 'samuel@screeb.app',
                         'Clement Chaban' => 'clement.chaban@screeb.app',
                         'Alexis Rouillard' => 'alexis@screeb.app'}
  s.source           = { :path => '.' }
  s.source_files = 'plugin_screeb/Sources/plugin_screeb/**/*.swift'
  s.dependency 'Flutter'
  s.platform = :ios, '15.0'

  # Flutter.framework does not contain a i386 slice.
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES', 'EXCLUDED_ARCHS[sdk=iphonesimulator*]' => 'i386' }
  s.swift_version = '5.0'

  if ENV['SCREEB_USE_LOCAL_SDK'] == 'true'
    s.dependency 'Screeb'
  else
    # CocoaPods trunk takes no new versions: the iOS SDK ships with Swift Package Manager only.
    raise 'plugin_screeb pulls the Screeb iOS SDK with Swift Package Manager: run `flutter config --enable-swift-package-manager` (Flutter 3.24 or later), then build again.'
  end
end
