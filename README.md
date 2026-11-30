# Beyond Space-Time

**Play with the shapes that compute particle physics.**

*"Space-time is doomed."* In 2013 Nima Arkani-Hamed and Jaroslav Trnka described the **amplituhedron**, a geometric object whose canonical "volume" form gives particle scattering amplitudes in planar N=4 super Yang-Mills, with no Feynman diagrams and no space-time put in by hand. **Beyond Space-Time** is an interactive, scientifically honest field guide to that idea.

**Live app:** https://forrest-jones.github.io/beyond-spacetime/

![Beyond Space-Time cover](cover.png)

## What you can do

- **5-step story mode**: from particle collisions to Feynman diagrams, the Parke-Taylor surprise, BCFW recursion and the amplituhedron.
- **Positive geometry explorer**: drag the corners of a convex polygon (the simplest positive geometry). Triangulate it from any corner or from an outside reference point **Y**. Negative "spurious" triangles appear, yet the total never changes, the same way spurious poles cancel between BCFW terms. Live readouts show:
  - **positivity**: every ordered bracket ⟨i j k⟩ > 0, the polygon version of the positive Grassmannian;
  - the **canonical form Ω** at your cursor, computed through every triangulation and agreeing to machine precision.
- **Feynman diagrams vs. one shape**: slide from 4 to 10 gluons and watch the diagram count explode (4 → 10,525,900) while the BCFW term count stays small and the geometry stays one.
- **What's proven vs. what's open**, plus Donald Hoffman's "conscious agents" view, **clearly labeled as philosophical interpretation**.
- A searchable **glossary** and full **sources**.

## Screenshots

| Explorer | Feynman vs. geometry |
|---|---|
| ![Explorer](screenshots/explorer.png) | ![Counter](screenshots/feynman-vs-geometry.png) |
| **Story mode** | **Mobile** |
| ![Story](screenshots/story.png) | ![Mobile](screenshots/mobile-hero.png) |

## The math, in brief

Write each polygon corner as Z_i = (1, x_i, y_i). The canonical form of a triangle at a point Y is
⟨abc⟩² / (⟨Yab⟩⟨Ybc⟩⟨Yca⟩), where ⟨···⟩ is a 3×3 determinant. Summing it over *any* triangulation gives the same function, because the poles on internal edges cancel. For the amplituhedron, that canonical form is the scattering amplitude (Arkani-Hamed, Bai & Lam 2017).

## Run locally

No build step and no dependencies. Open `index.html`, or:

```bash
python3 -m http.server 8000
```

Plain HTML, CSS and JavaScript (Canvas 2D). It's keyboard accessible, honors `prefers-reduced-motion`, works on mobile, and has no tracking.

## Sources

1. N. Arkani-Hamed & J. Trnka, "The Amplituhedron," *JHEP* 10 (2014) 030. [arXiv:1312.2007](https://arxiv.org/abs/1312.2007)
2. N. Arkani-Hamed et al., *Grassmannian Geometry of Scattering Amplitudes*, Cambridge UP (2016). [arXiv:1212.5605](https://arxiv.org/abs/1212.5605)
3. N. Arkani-Hamed, Y. Bai, T. Lam, "Positive Geometries and Canonical Forms," *JHEP* 11 (2017) 039. [arXiv:1703.04541](https://arxiv.org/abs/1703.04541)
4. R. Britto, F. Cachazo, B. Feng, E. Witten, *PRL* 94 (2005) 181602. [hep-th/0501052](https://arxiv.org/abs/hep-th/0501052)
5. S. Parke & T. Taylor, "Amplitude for n-Gluon Scattering," *PRL* 56 (1986) 2459.
6. L. Dixon, "Calculating Scattering Amplitudes Efficiently" (diagram counts). [hep-ph/9601359](https://arxiv.org/abs/hep-ph/9601359)
7. N. Wolchover, "A Jewel at the Heart of Quantum Physics," *Quanta Magazine* (2013). [link](https://www.quantamagazine.org/physicists-discover-geometry-underlying-particle-physics-20130917/)
8. C. Prakash, K. Stephens, D. Hoffman, M. Singh, C. Fields, "Fitness Beats Truth in the Evolution of Perception," *Acta Biotheoretica* 69 (2021).
9. D. Hoffman, *The Case Against Reality* (2019).

*This is a learning tool: it's simplified for intuition and links to the primary papers for the real math. Hoffman's interpretation is presented as one debated view, not as established physics.*

## Author & license

Built by **Forrest Jones**. [MIT License](LICENSE).
