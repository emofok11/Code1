"""Bake grounded idle, occupational gesture and stride cycles from the shipped cast."""
from math import tau, sin, cos
from pathlib import Path

import numpy as np
from PIL import Image
from bake_actor_motion import X, Y, ease, sample

DIST = Path(__file__).resolve().parents[1] / "dist"
BODY, SOLE = 192, 250


def painted_role(row, base, uniforms):
    if row < 9:
        x, y = row % 3 * 256, row // 3 * 256
        return base.crop((x, y, x + 256, y + 256))
    tile = Image.new("RGBA", (256, 256))
    y = (row - 9) * 256
    tile.paste(uniforms.crop((0, y, 192, y + 256)), (32, 0))
    return tile


def rig(art, row):
    alpha = art.getchannel("A").point(lambda a: 255 if a >= 64 else 0)
    x0, y0, x1, y1 = alpha.getbbox()
    # Leave the planted feet centred; bring faces and torsos onto the hero's scale.
    t = (Y - (SOLE - BODY)) / BODY
    y = np.interp(t, [-1, 0, .21, .56, 1, 2],
                  [y0 - BODY, y0, y0 + .24*(y1-y0), y0 + .59*(y1-y0), y1, y1 + BODY])
    width = .92 + .08 * ease(.22, .65, t)
    x = 128 + (X - 128) / width
    base = np.asarray(sample(np.asarray(art), X - x, Y - y))
    legs = ease(158, 242, Y)
    planted = 1 - ease(201, 242, Y)
    split = ease(114, 141, X)
    chest = ease(96, 130, Y) * (1 - ease(160, 210, Y))
    sleeve = ease(132, 164, X) * ease(101, 130, Y) * (1-ease(155, 192, Y))
    for action in range(3):
        for i in range(8):
            a = tau*i/8
            sway = sin(a)
            if action == 2:
                dx = sway*((2*split-1)*legs*9 + 1.9*planted) - 3*sway*sleeve
                lifted = (1-split)*max(0, sway) + split*max(0, -sway)
                dy = -6.2*lifted*legs - 1.15*sway*sway*planted
            else:
                gesture = 1-cos(a) if action == 1 else 0
                dx = planted*(1.25*sway + chest*gesture + 1.6*gesture*sleeve)
                dy = -1.7*chest*sway + planted*(.65*sway + 1.7*gesture*(1-legs) - 5*gesture*sleeve)
            tile = sample(base, dx, dy)
            if action == 2:
                bottom = tile.getchannel("A").point(lambda a: 255 if a >= 64 else 0).getbbox()[3]
                tile = sample(np.asarray(tile), 0, (SOLE-bottom)*ease(171, 231, Y))
            yield action*8+i, tile.crop((32, 0, 224, 256)).resize((144, 192), Image.Resampling.LANCZOS)


def bake():
    static = Image.open(DIST / "citizens.webp").convert("RGBA")
    uniforms = Image.open(DIST / "citizen-walk.webp").convert("RGBA")
    atlas = Image.new("RGBA", (24*144, 16*192))
    for row in range(16):
        for col, cell in rig(painted_role(row, static, uniforms), row):
            atlas.paste(cell, (144*col, 192*row))
    atlas.save(DIST / "resident-life.webp", quality=94, method=5)


if __name__ == "__main__":
    bake()
