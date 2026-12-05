"""Bake three platform performances using the walking cast's original ink and foot anchors."""
from pathlib import Path

import numpy as np
from PIL import Image


DIST = Path(__file__).resolve().parents[1] / "dist"
Y, X = np.mgrid[0:256, 0:192].astype(float)


def ease(start, end, x):
    t = np.clip((x - start) / (end - start), 0, 1)
    return t * t * (3 - 2 * t)


def pose(pixels, role, phase):
    # Rotations are inverse-mapped over the continuous silhouette. No art is
    # split at elbows, neck or hem, and the soles below the ankle never move.
    beat = np.sin(phase)
    lift = ease(-.62, .74, np.sin(phase - .9))
    hips = 1 - ease(170, 236, Y)
    upper = 1 - ease(113, 153, Y)
    lean = (.027 * beat + (.035 if role == 0 else -.024) * lift) * hips
    u = 100 + (X - 100) * np.cos(lean) - (Y - 181) * np.sin(lean)
    v = 181 + (X - 100) * np.sin(lean) + (Y - 181) * np.cos(lean)
    head_angle = [ .135, -.095, .10 ][role] * lift * upper
    dx, dy = u - 100, v - 116
    u, v = 100 + dx * np.cos(head_angle) - dy * np.sin(head_angle), 116 + dx * np.sin(head_angle) + dy * np.cos(head_angle)
    hand_x, hand_y = [(119,144),(132,139),(119,159)][role]
    arm = np.exp(-((X-hand_x)/29)**4-((Y-hand_y)/30)**4)
    u += arm * lift * [3,-4,5][role]
    v += arm * lift * [13,10,11][role]
    cloth = np.exp(-((X-51)/26)**2-((Y-167)/49)**2)
    u += cloth * np.sin(phase+.6) * [5.5,1.6,4.5][role]
    v += cloth * beat * 2 + hips * .9 * beat
    ix, iy = np.rint(u).astype(int), np.rint(v).astype(int)
    valid = (ix>=0)&(ix<192)&(iy>=0)&(iy<256)
    result = np.zeros_like(pixels)
    result[valid] = pixels[iy[valid], ix[valid]]
    return Image.fromarray(result)


def bake():
    walk = Image.open(DIST / "citizen-walk.webp").convert("RGBA")
    sheet = Image.new("RGBA", (1536,1536))
    for role, walk_row in enumerate([3,1,0]):
        base = np.asarray(walk.crop((0,walk_row*256,192,(walk_row+1)*256)))
        for i in range(16):
            frame = pose(base, role, 2*np.pi*i/16)
            sheet.paste(frame, (192*(i%8), 256*(role*2+i//8)))
    sheet.save(DIST / "station-passengers.webp", lossless=True, method=6)


if __name__ == "__main__":
    bake()
