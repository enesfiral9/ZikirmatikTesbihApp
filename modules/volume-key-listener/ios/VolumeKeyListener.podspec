require 'json'

package = JSON.parse(File.read(File.join(__dir__, '..', 'package.json')))

Pod::Spec.new do |s|
  s.name           = 'VolumeKeyListener'
  s.version        = package['version']
  s.summary        = 'Hardware volume key listener for Zikirmatik'
  s.description    = 'Intercepts hardware volume button presses for counting dhikr.'
  s.license        = 'MIT'
  s.author         = 'ensfiral'
  s.homepage       = 'https://github.com/enesfiral9/ZikirmatikTesbihApp'
  s.platforms      = {
    :ios => '16.4'
  }
  s.swift_version  = '5.9'
  s.source         = { :path => '.' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.source_files = "**/*.{h,m,swift}"
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }
end

