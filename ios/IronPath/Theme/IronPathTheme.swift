import SwiftUI

/// Apple Fitness-inspired tokens that still sit on system materials
/// so Light/Dark (and future appearance changes) stay HIG-compliant.
enum IronPathTheme {
    static let accent = Color(red: 0.30, green: 0.95, blue: 0.52)   // Fitness green
    static let ember = Color(red: 1.00, green: 0.58, blue: 0.20)    // Vibrant orange
    static let cyan = Color(red: 0.22, green: 0.78, blue: 0.98)     // Deep cyan
    static let ringTrack = Color.white.opacity(0.12)

    static let springSnappy = Animation.spring(response: 0.38, dampingFraction: 0.72)
    static let springBouncy = Animation.spring(response: 0.46, dampingFraction: 0.62)
    static let springSoft = Animation.spring(response: 0.55, dampingFraction: 0.86)

    static func categoryColor(_ category: ExerciseCategory) -> Color {
        switch category {
        case .pull: return cyan
        case .push: return ember
        case .legs: return Color.purple.opacity(0.9)
        case .grip: return accent
        case .cardio: return Color.pink
        }
    }
}

struct GlassCard<Content: View>: View {
    var padding: CGFloat = 16
    var material: Material = .ultraThinMaterial
    @ViewBuilder var content: () -> Content

    var body: some View {
        content()
            .padding(padding)
            .frame(maxWidth: .infinity, alignment: .leading)
            .background(material, in: RoundedRectangle(cornerRadius: 24, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: 24, style: .continuous)
                    .strokeBorder(Color.white.opacity(0.12), lineWidth: 1)
            )
            .shadow(color: .black.opacity(0.28), radius: 18, y: 10)
    }
}

struct MeshBackground: View {
    var body: some View {
        ZStack {
            Color(.systemBackground)
            RadialGradient(
                colors: [IronPathTheme.ember.opacity(0.28), .clear],
                center: .topTrailing,
                startRadius: 10,
                endRadius: 340
            )
            RadialGradient(
                colors: [IronPathTheme.accent.opacity(0.18), .clear],
                center: .bottomLeading,
                startRadius: 20,
                endRadius: 380
            )
        }
        .ignoresSafeArea()
    }
}

struct CaptionLabel: ViewModifier {
    func body(content: Content) -> some View {
        content
            .font(.caption.weight(.semibold))
            .foregroundStyle(.secondary)
            .textCase(.uppercase)
            .tracking(1.1)
    }
}

extension View {
    func ironCaption() -> some View {
        modifier(CaptionLabel())
    }
}
