import SwiftUI

@main
struct IronPathApp: App {
    @State private var session = WorkoutSessionViewModel()

    var body: some Scene {
        WindowGroup {
            RootTabView()
                .environment(session)
                .preferredColorScheme(.dark)
        }
    }
}
