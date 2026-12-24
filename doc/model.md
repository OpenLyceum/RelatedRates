# Model — Related Rates

Educator-facing description of what this simulation models. Architecture and design choices are in
[implementation-notes.md](./implementation-notes.md).

## Overview

Related Rates links the rates of change of two quantities connected by a functional or
geometric constraint. Moving one measurement (or advancing time at a constant input rate)
shows how the chain rule and implicit differentiation determine the linked rate.

- **Rule Lab** — compare five algebraic and trigonometric relations (\(y = u^2\),
  \(y = \sqrt{u}\), \(y = \sin u\), \(xy = 12\), \(x^2 + y^2 = 25\)) on a coordinate plot.
  The moving point carries horizontal (\(du/dt\) or \(dx/dt\)) and vertical (\(dy/dt\))
  velocity arrows.
- **Conical Tank** — water fills an inverted right circular cone of fixed proportions
  (\(r = h/2\)) at a constant volumetric rate \(dV/dt\), showing why \(dh/dt\) slows as the
  tank widens.
- **Sliding Ladder** — a 5 m ladder slides along a wall and floor with \(x^2 + y^2 = 25\text{ m}^2\),
  showing how \(|dy/dt|\) grows sharply as the ladder flattens (reaching about \(7\,|dx/dt|\)
  at \(x = 4.95\text{ m}\)).
- **Oil Slick** — a circular slick spreads at a constant area rate \(dA/dt\), showing why
  the radial growth rate \(dr/dt\) diminishes as the perimeter expands.

Every screen displays both rates live, provides a four-step derivation ("Next step" reveals
the relation, differentiated form, substituted current values, and numeric result), and asks
students to predict whether the magnitude of the linked rate grows, stays the same, or
shrinks as the measurement increases with the input rate held fixed. On the three physical
screens, a side graph plots \(|\text{output rate}|\) versus the measurement at the current
input rate, and velocity arrows show the distance covered in 3 s in the picture's own scale.

## Quantities, ranges, and defaults

| Scene / Relation | Measurement (default; range) | Input rate (default; range) | Linked output rate |
|---|---|---|---|
| Rule Lab: `chain` (\(y = u^2\)) | \(u\): \(2\); \([0.5, 4]\) | \(du/dt\): \(0.5\); \([-1, 1]\) | \(dy/dt = 2u\,(du/dt)\) |
| Rule Lab: `root` (\(y = \sqrt{u}\)) | \(u\): \(1\); \([0.25, 6]\) | \(du/dt\): \(0.5\); \([-1, 1]\) | \(dy/dt = \frac{1}{2\sqrt{u}}\,(du/dt)\) |
| Rule Lab: `sine` (\(y = \sin u\)) | \(u\): \(1\); \([0, 6]\) | \(du/dt\): \(0.5\); \([-1, 1]\) | \(dy/dt = (\cos u)\,(du/dt)\) |
| Rule Lab: `implicit` (\(xy = 12\)) | \(x\): \(3\); \([1, 6]\) | \(dx/dt\): \(0.5\); \([-1, 1]\) | \(dy/dt = -\frac{12}{x^2}\,(dx/dt)\) |
| Rule Lab: `circle` (\(x^2 + y^2 = 25\)) | \(x\): \(3\); \([0, 4.9]\) | \(dx/dt\): \(0.5\); \([-1, 1]\) | \(dy/dt = -\frac{x}{y}\,(dx/dt)\) |
| Conical Tank (\(H = 6\text{ m},\, r = h/2\)) | \(h\): \(2\text{ m}\); \([0.5, 6]\text{ m}\) | \(dV/dt\): \(0.75\text{ m}^3/\text{s}\); \([0, 5]\text{ m}^3/\text{s}\) | \(dh/dt = \frac{4}{\pi h^2}\,(dV/dt)\) (m/s) |
| Sliding Ladder (\(L = 5\text{ m}\)) | \(x\): \(3\text{ m}\); \([0.5, 4.95]\text{ m}\) | \(dx/dt\): \(0.5\text{ m/s}\); \([-1, 1]\text{ m/s}\) | \(dy/dt = -\frac{x}{y}\,(dx/dt)\) (m/s) |
| Oil Slick | \(r\): \(1\text{ m}\); \([0.5, 4]\text{ m}\) | \(dA/dt\): \(1\text{ m}^2/\text{s}\); \([0.05, 5]\text{ m}^2/\text{s}\) | \(dr/dt = \frac{1}{2\pi r}\,(dA/dt)\) (m/s) |

## Governing equations

### Constraint and differentiation

- **Conical Tank:** A cone of height \(H = 6\text{ m}\) and top radius \(R = 3\text{ m}\)
  satisfies \(r = h/2\) by similar triangles, giving
  \[V = \frac{1}{3}\pi r^2 h = \frac{\pi h^3}{12}, \qquad \frac{dV}{dt} = \frac{\pi h^2}{4}\frac{dh}{dt}, \qquad \frac{dh}{dt} = \frac{4}{\pi h^2}\frac{dV}{dt}.\]
- **Sliding Ladder (and Rule Lab circle):** With constant length \(L = 5\text{ m}\),
  \[x^2 + y^2 = 25, \qquad y = \sqrt{25 - x^2}, \qquad 2x\frac{dx}{dt} + 2y\frac{dy}{dt} = 0, \qquad \frac{dy}{dt} = -\frac{x}{y}\frac{dx}{dt}.\]
- **Oil Slick:** For a circular slick of area \(A = \pi r^2\),
  \[\frac{dA}{dt} = 2\pi r\frac{dr}{dt}, \qquad \frac{dr}{dt} = \frac{1}{2\pi r}\frac{dA}{dt}.\]
- **Rule Lab relations:** Each relation differentiates directly with respect to \(t\) via
  the chain rule or implicit differentiation (see the table above).

### Geometry-preserving time stepping

During playback (or a 0.2 s single step), the driven quantity advances exactly rather than
via Euler stepping on the dependent measurement:

- **Conical Tank** advances volume \(V(t + \Delta t) = V(t) + (dV/dt)\,\Delta t\) and
  recovers \(h = \sqrt[3]{12V/\pi}\).
- **Oil Slick** advances area \(A(t + \Delta t) = A(t) + (dA/dt)\,\Delta t\) and recovers
  \(r = \sqrt{A/\pi}\).
- **Rule Lab** and **Sliding Ladder** advance \(u\) or \(x\) linearly at the constant input
  rate.

When an advance reaches either end of the measurement range, the state clamps to that
boundary, elapsed time increases by the exact arrival time, and playback stops automatically.
**Play** and **Step** stay disabled there until the input rate is reversed (or set to zero) or the
measurement moves.

### Trend prediction

A prediction asks whether \(|\text{output rate}|\) grows (`larger`), stays the same
(`same`), or shrinks (`smaller`) as the measurement increases at the current fixed input
rate. The model evaluates the local slope of \(|\text{linkedRate}|\) with respect to the
measurement using a centered finite difference (step \(10^{-4}(\max - \min)\), clamped to
the domain) at the moment the student clicks a choice, so the verdict does not drift while
the animation plays. Manually editing the measurement or input rate (or switching relations
in Rule Lab) clears any stale prediction.

**Predict, then reveal:** the side `|output rate|` graph and the **Next step** derivation
remain hidden until the student makes this first trend prediction (`model.explored`). Once
unlocked they stay visible while the student drags or plays, closing again only when the
relation changes (or on Reset All).

## Simplifications and assumptions

- **No singular endpoints:** Domains exclude \(h = 0\), \(r = 0\), \(x = 0\) on \(xy = 12\),
  and \(x = 5\text{ m}\) on the ladder/circle (\(x \le 4.95\text{ m}\) on Sliding Ladder,
  \(x \le 4.9\) on Rule Lab's circle) so the linked rate stays finite throughout play.
- **Rigid, ideal geometry:** The ladder stays in contact with a perpendicular wall and floor
  without slipping off or lifting; the tank has uniform conical cross-section with no inflow
  splash; the oil slick remains a flat uniform circle with no thickness or viscosity effects.
- **Constant input rate per step:** Input rates are piecewise constant as set by the slider,
  and Rule Lab uses dimensionless quantities except for time \(t\) in seconds.
- **Capped velocity arrows:** Arrows represent 1 s of velocity on Rule Lab and 3 s on the
  physical scenes. When an arrow would leave the picture or pass a maximum length, every arrow
  in it is shortened by the same factor, so their ratio still shows the ratio of the rates, and
  a note says they are not to scale.

## References

- No external dataset. Chain-rule and implicit-differentiation related-rates problems as in a
  first calculus course, e.g. OpenStax *Calculus Volume 1*, section *Related Rates*.
