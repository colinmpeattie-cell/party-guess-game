Pod::Spec.new do |s|
  s.name           = 'PhotoCheck'
  s.version        = '1.0.0'
  s.summary        = 'Checks on the phone whether a photo shows nudity'
  s.description    = 'Runs the NSFWDetector model by LOVOO (BSD license, see NSFW-LICENSE.txt) with Vision. Nothing leaves the phone.'
  s.license        = { :type => 'BSD-3-Clause', :file => 'NSFW-LICENSE.txt' }
  s.author         = '4cast'
  s.homepage       = 'https://github.com/lovoo/NSFWDetector'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'

  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES'
  }

  s.source_files = '*.swift'
  s.resource_bundles = { 'PhotoCheck' => ['NSFW.mlmodel'] }
end
