---
name: design
description: UI, UX, responsive design, visual direction, accessibility, frontend implementation quality, and interaction design for PhisGuard. Use when building, reviewing, or improving interfaces, selecting layouts, typography, colors, spacing, components, animations, or responsive behavior.
---

# Design Skill

## 1. Purpose

Create polished, professional, accessible, and production-quality user interfaces.

The objective is not simply to make an interface look attractive. Every design decision must improve usability, clarity, accessibility, consistency, or the overall product experience.

The final interface must feel intentionally designed by a professional product team, not automatically assembled from generic AI-generated templates.

## 2. Project Context: PhisGuard

PhisGuard is a cybersecurity awareness and phishing education platform.

Its core purpose is to help users understand, identify, and avoid phishing attacks and other online threats.

### Product design direction

Follow the established visual direction:

- Hybrid product design.
- Minimalism.
- Swiss Style design principles.
- Clean visual hierarchy.
- Precise typography.
- Consistent spacing.
- Functional and meaningful animations.
- Professional light and dark themes.
- Apple/Google-level attention to interface details.

The interface should communicate trust, security, clarity, and technical professionalism.

### Design priorities

1. Usability.
2. Accessibility.
3. Visual consistency.
4. Information hierarchy.
5. Performance.
6. Responsive behavior.
7. Visual polish.

Never sacrifice functionality, accessibility, or security for visual appearance.

## 3. Mandatory Repository Inspection

Before making any design changes:

1. Inspect the existing repository structure.
2. Identify the frontend framework and component architecture.
3. Inspect existing design tokens, CSS variables, fonts, colors, and themes.
4. Identify reusable components and existing UI libraries.
5. Inspect the relevant pages and their current states.
6. Understand the existing navigation and user flows.
7. Identify existing responsive breakpoints.
8. Check whether animations or transitions are already implemented.

Do not redesign something without understanding how it currently works.

### Preserve existing functionality

- Do not remove working features.
- Do not change application logic unnecessarily.
- Do not break existing routes.
- Do not remove accessibility features.
- Do not replace reusable components without a valid reason.
- Do not introduce unnecessary dependencies.
- Do not rewrite the entire frontend to make a visual improvement.

Prefer targeted improvements over unnecessary rewrites.

## 4. Anti-AI-Slop Design Rules

Avoid generic AI-generated interface patterns.

### Do not automatically use:

- Purple and blue gradient backgrounds.
- Generic AI startup landing page layouts.
- Oversized hero headings.
- Repeated three-card layouts on every page.
- Excessive rounded cards.
- Glassmorphism everywhere.
- Random decorative gradients.
- Unnecessary floating elements.
- Excessive shadows.
- Unnecessary animated backgrounds.
- Generic dashboard layouts.
- Random icon combinations.
- Emoji as replacements for proper interface icons.
- Inconsistent border radii.
- Arbitrary spacing values.
- Too many font sizes.
- Excessive uppercase text.
- Unnecessary badges and labels.
- Decorative elements that do not communicate information.

Do not use Inter, Geist, or Space Grotesk as an automatic default for every project or every page.

Choose typography based on the product's existing visual identity and readability requirements.

These patterns are not universally forbidden. They may be used when there is a clear design reason.

### Every element must have a purpose

Ask:

- Does this element help the user?
- Does it improve information hierarchy?
- Does it communicate important information?
- Does it improve navigation?
- Does it improve accessibility?
- Does it belong to the product's visual identity?

If the answer is no, reconsider the element.

## 5. Visual Design System

Maintain a consistent design system throughout PhisGuard.

### Colors

- Use semantic color tokens.
- Maintain consistent primary, secondary, background, surface, border, and text colors.
- Use colors according to their meaning.
- Maintain sufficient contrast.
- Use warning colors for warnings.
- Use error colors for errors.
- Use success colors for successful states.
- Avoid unnecessary gradients and decorative colors.

Do not introduce unrelated colors on individual pages.

### Typography

Establish a clear typography hierarchy:

- Display and page headings.
- Section headings.
- Subheadings.
- Body text.
- Secondary text.
- Labels.
- Captions.
- Technical information.

Typography should be readable and consistent.

Avoid excessively large body text and unnecessarily small labels.

### Spacing

Use a consistent spacing system.

Avoid arbitrary margins and padding values.

Maintain appropriate spacing between:

- Page sections.
- Headings and descriptions.
- Form labels and inputs.
- Buttons and related actions.
- Cards and their contents.
- Navigation elements.

### Components

Maintain consistency across:

- Buttons.
- Inputs.
- Forms.
- Cards.
- Dialogs.
- Navigation.
- Tabs.
- Dropdowns.
- Tooltips.
- Alerts.
- Progress indicators.
- Tables.
- Badges.
- Empty states.

Use existing components whenever practical.

## 6. Light and Dark Themes

Both themes are part of the product experience.

Requirements:

- Maintain visual consistency between themes.
- Use appropriate semantic color tokens.
- Ensure readable text in both themes.
- Check borders and separators.
- Check disabled states.
- Check hover and focus states.
- Check forms and interactive controls.
- Avoid hardcoded colors that break theme switching.
- Avoid flashing or incorrect theme states during page loading.

Do not treat dark mode as a simple inversion of light mode.

Both themes must be intentionally designed.

## 7. Layout and Responsive Design

Every relevant interface must work properly across:

- Desktop.
- Laptop.
- Tablet.
- Mobile.

### Requirements

- Avoid horizontal overflow.
- Prevent clipped content.
- Maintain readable text.
- Ensure buttons are usable on touch devices.
- Keep navigation accessible.
- Adapt layouts to smaller screens.
- Avoid unnecessarily compressed cards.
- Preserve visual hierarchy at every breakpoint.
- Ensure forms remain usable on mobile.
- Avoid fixed widths that break smaller screens.

Do not assume that a desktop layout will automatically work on mobile.

Test actual responsive behavior.

## 8. Interaction Design

Every interactive element must communicate its purpose clearly.

Consider:

- Hover state.
- Focus state.
- Active state.
- Disabled state.
- Loading state.
- Success state.
- Error state.

### Buttons

- Use clear action labels.
- Distinguish primary and secondary actions.
- Avoid unnecessary button variations.
- Prevent accidental duplicate submissions.
- Show loading feedback when an action is processing.

### Forms

- Use meaningful labels.
- Provide useful validation messages.
- Clearly identify invalid inputs.
- Preserve entered information when appropriate.
- Avoid confusing error messages.
- Ensure keyboard accessibility.

### Navigation

- Clearly identify the current page.
- Maintain consistent navigation behavior.
- Avoid unnecessary navigation complexity.
- Ensure keyboard and mobile navigation work correctly.

## 9. Accessibility

Follow WCAG 2.2 AA principles wherever applicable.

Check:

- Color contrast.
- Keyboard navigation.
- Visible focus indicators.
- Semantic HTML.
- Accessible form labels.
- Accessible button names.
- Meaningful alternative text.
- Screen-reader compatibility.
- Logical heading hierarchy.
- Reduced-motion preferences.
- Touch target usability.

Do not communicate important information through color alone.

Do not use clickable non-semantic elements when a proper button or link is appropriate.

## 10. Animation and Motion

Animations must have a functional purpose.

Use motion to:

- Communicate state changes.
- Provide interaction feedback.
- Improve transitions.
- Explain relationships between interface elements.
- Help users understand navigation.

Avoid:

- Unnecessary entrance animations.
- Continuous decorative animations.
- Excessive parallax.
- Random bouncing elements.
- Distracting motion.
- Long transitions.
- Animations that reduce usability.

Respect `prefers-reduced-motion`.

Prioritize smooth performance and avoid expensive animation techniques.

## 11. Content and Information Design

Cybersecurity content must remain understandable.

Use:

- Clear headings.
- Short descriptions.
- Meaningful labels.
- Consistent terminology.
- Properly structured information.
- Helpful error messages.
- Relevant contextual guidance.

Avoid unnecessary technical jargon when simpler wording communicates the same meaning.

Do not invent security claims, statistics, scan results, or product capabilities for visual presentation.

Never use fake metrics or simulated results as if they were real.

## 12. Page States

Do not design only the ideal successful state.

Consider all relevant states:

- Initial state.
- Loading state.
- Empty state.
- Successful state.
- Error state.
- Disabled state.
- Validation state.
- Long-content state.
- No-data state.
- Network failure state.

Ensure each state is understandable and visually consistent.

## 13. Design Exploration

For major uncertain design decisions:

1. Identify the actual design problem.
2. Explore three genuinely different design approaches.
3. Compare their usability, accessibility, consistency, and implementation cost.
4. Select the strongest approach.
5. Explain why it is the best choice.
6. Implement only after the design direction is clear.

Do not generate three superficial variations that differ only in colors.

For minor improvements, do not waste time creating unnecessary alternatives.

## 14. Technical Implementation Rules

- Follow the existing project architecture.
- Reuse existing dependencies.
- Prefer accessible and maintainable components.
- Avoid unnecessary package installations.
- Avoid duplicated CSS.
- Avoid excessive inline styling.
- Use design tokens where available.
- Keep components maintainable.
- Avoid unnecessary DOM complexity.
- Preserve existing application functionality.
- Keep performance in mind.
- Avoid introducing console errors or warnings.

Do not modify backend logic or security-related functionality as part of a visual task unless explicitly required.

## 15. Performance

A polished interface must also be fast.

Check:

- Unnecessary component re-renders.
- Large assets.
- Unnecessary animation workloads.
- Layout shifts.
- Excessive CSS.
- Unnecessary dependencies.
- Heavy components loaded unnecessarily.
- Responsive image behavior.

Do not introduce a large dependency merely to implement a small visual effect.

## 16. Design Review Checklist

Before considering a design task complete, verify:

### Visual quality
- [ ] Clear visual hierarchy.
- [ ] Consistent spacing.
- [ ] Consistent typography.
- [ ] Appropriate color usage.
- [ ] No unnecessary decoration.
- [ ] No generic AI-generated appearance.

### Functionality
- [ ] All existing features still work.
- [ ] Interactive elements work correctly.
- [ ] Navigation works.
- [ ] Forms work.
- [ ] Loading and error states are handled.

### Responsive behavior
- [ ] Desktop checked.
- [ ] Tablet checked.
- [ ] Mobile checked.
- [ ] No horizontal overflow.
- [ ] No clipped content.

### Accessibility
- [ ] Keyboard navigation checked.
- [ ] Focus indicators visible.
- [ ] Labels and semantic elements checked.
- [ ] Color contrast checked.
- [ ] Reduced motion considered.

### Themes
- [ ] Light theme checked.
- [ ] Dark theme checked.
- [ ] Theme switching works.
- [ ] No hardcoded colors breaking either theme.

### Engineering
- [ ] No unnecessary dependencies.
- [ ] No unrelated source changes.
- [ ] No console errors introduced.
- [ ] Build passes.
- [ ] Relevant tests pass.
- [ ] Git diff reviewed.

## 17. Definition of Done

A design task is complete only when:

1. The interface meets the intended design direction.
2. Existing functionality remains intact.
3. Responsive layouts work correctly.
4. Light and dark themes are consistent.
5. Accessibility has been considered and checked.
6. Relevant loading, error, and empty states are handled.
7. No unnecessary dependencies were introduced.
8. Relevant tests and build checks pass.
9. The final changes have been reviewed.

Report:

- What was changed.
- Why it was changed.
- Which files were modified.
- Which responsive states were checked.
- Which themes were checked.
- Which tests were executed.
- Any remaining limitations.

## 18. Working Principles

Always prioritize:

- Product quality over visual trends.
- Clarity over decoration.
- Consistency over randomness.
- Usability over novelty.
- Accessibility over convenience.
- Maintainability over quick hacks.
- Real functionality over visual simulations.

The goal is to make PhisGuard feel like a carefully engineered cybersecurity product, not a generic AI-generated website.

---

**End of Design Skill**
