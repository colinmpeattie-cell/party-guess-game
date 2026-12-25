import CoreML
import ExpoModulesCore
import Vision

public class PhotoCheckModule: Module {
  private var loaded: VNCoreMLModel?

  public func definition() -> ModuleDefinition {
    Name("PhotoCheck")

    // How sure the model is that the photo shows nudity, from 0 to 1.
    AsyncFunction("check") { (url: URL) -> Double in
      #if targetEnvironment(simulator)
      // The model can't run properly there.
      return 0
      #else
      let request = VNCoreMLRequest(model: try self.model())
      request.imageCropAndScaleOption = .centerCrop
      // Reads the file itself, so a photo saved sideways is turned the right way up.
      try VNImageRequestHandler(url: url, options: [:]).perform([request])
      guard let labels = request.results as? [VNClassificationObservation],
        let nudity = labels.first(where: { $0.identifier == "NSFW" }) else {
        throw PhotoCheckException("The model gave no answer")
      }
      return Double(nudity.confidence)
      #endif
    }
  }

  private func model() throws -> VNCoreMLModel {
    if let loaded { return loaded }
    let own = Bundle(for: PhotoCheckModule.self)
    let bundle = [own, Bundle.main]
      .compactMap { $0.url(forResource: "PhotoCheck", withExtension: "bundle") }
      .compactMap { Bundle(url: $0) }
      .first ?? own
    // Xcode normally compiles the model. If it was copied as it is, compile it here.
    let compiled: URL
    if let url = bundle.url(forResource: "NSFW", withExtension: "mlmodelc") {
      compiled = url
    } else if let url = bundle.url(forResource: "NSFW", withExtension: "mlmodel") {
      compiled = try MLModel.compileModel(at: url)
    } else {
      throw PhotoCheckException("The model is missing from the app")
    }
    let model = try VNCoreMLModel(for: MLModel(contentsOf: compiled))
    loaded = model
    return model
  }
}

final class PhotoCheckException: GenericException<String>, @unchecked Sendable {
  override var reason: String { param }
}
