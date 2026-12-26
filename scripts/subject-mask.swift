// Cuts the person out of a photo with Apple's Vision framework (macOS 14+), like "Copy Subject" in Photos.
// Usage: swift scripts/subject-mask.swift <photo> <mask.png>   (white = person, black = background)
import CoreImage
import Foundation
import Vision

let args = CommandLine.arguments
guard args.count == 3 else { print("usage: swift scripts/subject-mask.swift <photo> <mask.png>"); exit(2) }
let request = VNGenerateForegroundInstanceMaskRequest()
let handler = VNImageRequestHandler(url: URL(fileURLWithPath: args[1]))
try handler.perform([request])
guard let result = request.results?.first else { print("no person found in the photo"); exit(1) }
let mask = try result.generateScaledMaskForImage(forInstances: result.allInstances, from: handler)
try CIContext().writePNGRepresentation(
  of: CIImage(cvPixelBuffer: mask), to: URL(fileURLWithPath: args[2]),
  format: .L8, colorSpace: CGColorSpaceCreateDeviceGray())
print("wrote \(args[2])")
