# Taste (Continuously Learned by [CommandCode][cmd])

[cmd]: https://commandcode.ai/

# landing-page
- Use CSS custom properties (e.g. `--landing-text`, `--landing-text-secondary`, `--landing-border`, `--landing-border-soft`) instead of hardcoded colors like `#fff`, `rgba(255,255,255,…)`, or `white` — hardcoded light colors break when the theme changes from dark to light. Confidence: 0.70

# react
- Never use `suppressHydrationWarning` to fix hydration mismatches — it silences the warning without resolving the root cause. Instead defer randomization/rendering to client-side with a mounted guard pattern. Confidence: 0.70

