"""Digitize the Quantum Casimir pressure exclusion region from Fig. 1b of
Fischer, Kaeding & Pitschmann, arXiv:2405.14638.

Usage:
    python casimir_digitize.py path/to/Chameleonn=1.pdf

The figure is the n=1 panel: x = log10(M_c/m_pl), y = log10(Lambda/eV).
The pink region is the Quantum Casimir pressure exclusion region.
"""
import sys
import fitz


def main(pdf_path):
    doc = fitz.open(pdf_path)
    page = doc[0]
    drawings = page.get_drawings()

    # Major x ticks: black vertical marks at the bottom axis, taller than minor ticks.
    xt = []
    yt = []
    pink = None
    for d in drawings:
        r = d["rect"]
        col = d.get("color") or ()
        fill = d.get("fill") or ()
        if col == (0.0, 0.0, 0.0):
            # x tick: thin, vertical, at bottom
            if r.width < 1.5 and 2.5 < r.height < 5 and r.y0 > 215:
                xt.append(r.x0)
            # y tick: thin, horizontal, at left
            if r.height < 1.5 and 2.5 < r.width < 5 and r.x0 < 50:
                yt.append(r.y0)
        if fill and abs(fill[0] - 0.835) < 0.01 and abs(fill[1] - 0.6) < 0.01:
            pink = d

    xt = sorted(set(round(x, 2) for x in xt))
    yt = sorted(set(round(y, 2) for y in yt))
    if len(xt) != 6 or len(yt) != 4:
        raise SystemExit(f"unexpected tick counts: xt={xt}, yt={yt}")

    # x ticks: -25, -20, -15, -10, -5, 0; y ticks: 5, 0, -5, -10 (top to bottom).
    x0 = xt[0]
    xscale = (xt[-1] - xt[0]) / 25.0
    ytop = yt[0]       # y=45.35 -> +5
    ybot = yt[-1]      # y=222.69 -> -10
    yscale = (ybot - ytop) / 15.0

    # Collect polygon vertices from the pink path.
    pts = []
    for it in pink["items"]:
        for p in it[1:]:
            if hasattr(p, "x"):
                pts.append((p.x, p.y))

    def boundary_at(xdata):
        xpdf = x0 + (xdata - (-25.0)) * xscale
        ys = []
        n = len(pts)
        for i in range(n):
            x1, y1 = pts[i]
            x2, y2 = pts[(i + 1) % n]
            if (x1 - xpdf) * (x2 - xpdf) <= 0 and abs(x2 - x1) > 1e-9:
                t = (xpdf - x1) / (x2 - x1)
                ys.append(y1 + t * (y2 - y1))
        if not ys:
            return None
        ypdf = min(ys)  # top boundary (PDF y grows downward)
        return -10.0 + (ybot - ypdf) / yscale

    print(f"x major ticks (pt): {xt}")
    print(f"y major ticks (pt): {yt}")
    print(f"x scale: {xscale:.4f} pt/unit, y scale: {yscale:.4f} pt/unit")
    print(f"pink polygon: {[(round(a,2), round(b,2)) for a,b in pts]}")
    print("log10(M_c/m_pl)  log10(Lambda/eV) top of pink")
    for xd in [-15, -10, -5, -2, -1, 0, 1, 2]:
        b = boundary_at(xd)
        print(f"{xd:>6}          {b if b is None else round(b, 3)}")
    b = boundary_at(-1)
    print(f"\nAt M_c/m_pl = 0.1 (log10 = -1): top = {b:.3f}, i.e. Lambda ~ {10**b:.2e} eV")
    print(f"Our point log10(Lambda/eV) = -6: inside = {b > -6}")


if __name__ == "__main__":
    main(sys.argv[1])
