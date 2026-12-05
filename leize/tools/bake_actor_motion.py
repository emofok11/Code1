"""Bake fixed-origin animation cells from the game's paintings (Pillow and NumPy).

hero-rest.png — built-in ImageGen, using dist/unit-player.png as the reference.
以参考图中的黑发束马尾、铜青色法器和金纹青披风修士为同一角色，绘制一张透明背景的全身游戏像素精灵。面向右侧的侧前三分之四站姿，平静收势，把符铳低垂指向右下方，肩膀放松，双靴分开着地，披风向左侧微扬。保留参考图的五官、发饰、白色内袍、背剑、头身比例、像素笔触和暗色勾边。一张完整角色立绘，不含文字、地面、投影或其他角色。
"""
from pathlib import Path
import math

import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
Y, X = np.mgrid[:256, :256].astype(float)


def ease(start, end, value):
    t = np.clip((value - start) / (end - start), 0, 1)
    return t * t * (3 - 2 * t)


def cell(sheet, col, row):
    return sheet.crop((256 * col, 256 * row, 256 * col + 256, 256 * row + 256))


def sample(painting, dx, dy):
    # One continuous inverse map of the whole painting. Cloth spanning both legs
    # stays connected, and the transparent space between boots moves with them.
    u = np.rint(X - dx).astype(int)
    v = np.rint(Y - dy).astype(int)
    valid = (u >= 0) & (u < 256) & (v >= 0) & (v < 256)
    pixels = np.zeros_like(painting)
    pixels[valid] = painting[v[valid], u[valid]]
    return Image.fromarray(pixels)


def turn(x, y, pivot, angle):
    px, py = pivot
    c, s = np.cos(angle), np.sin(angle)
    return px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c


def stride_frame(painting, angle):
    # Inverse skinning, in the original painting's pixel space. The head,
    # sword hilt and shoulders rotate together around the hips as a rigid piece.
    swing = math.sin(angle)
    # Leave scratch space below the feet before resolving ground contact.
    y = Y + 12
    upper_x, upper_y = turn(X, y, (130, 161), -.048)
    right = ease(115, 138, X)
    leg = ease(157, 207, y) * (1 - ease(157, 177, X))
    hip_angle = (.23 * swing) * (1 - 2 * right)
    hip_x, hip_y = turn(upper_x, upper_y, (130, 165), hip_angle)
    knee_x = 104 + right * 48
    recovery = math.sin(angle - .82)
    lifted = (1 - right) * max(0, recovery) + right * max(0, -recovery)
    calf_x, calf_y = turn(hip_x, hip_y + lifted * 8, (knee_x, 209), -.37 * lifted)
    shin = ease(198, 222, hip_y)
    u = upper_x * (1 - leg) + leg * ((1 - shin) * hip_x + shin * calf_x)
    v = upper_y * (1 - leg) + leg * ((1 - shin) * hip_y + shin * calf_y)
    # The trailing hem and scarf follow the stride, clear of the fixed face.
    hem = (1 - ease(66, 113, X)) * ease(111, 154, y)
    pose = sample(painting, X - u - hem * (3 + 3 * swing), Y - v - hem * (3 - 3 * swing))
    _, crown, _, sole = pose.getchannel("A").point(lambda a: 255 if a >= 96 else 0).getbbox()
    # Plant the supporting boot while keeping the head and rib cage on their
    # own rigid track. Only the bent knees absorb the changing contact height.
    knees = ease(173, 226, Y)
    head_shift = 59 + round(math.sin(angle) ** 2) - crown
    return sample(np.asarray(pose), 0, head_shift * (1 - knees) + (252 - sole) * knees)


def rest_painting():
    image = Image.open(ROOT / "art" / "hero-rest.png").convert("RGBA")
    bounds = image.getchannel("A").point(lambda a: 255 if a >= 32 else 0).getbbox()
    art = image.crop(bounds)
    # One authored height and ground origin for all locomotion frames.
    height = 193
    scale = height / art.height
    art = art.resize((round(art.width * scale), height), Image.Resampling.LANCZOS)
    # The midpoint of the painted soles is right of the silhouette's centre.
    foot_x = round((606 - bounds[0]) * scale)
    out = Image.new("RGBA", (256, 256))
    out.paste(art, (128 - foot_x, 252 - height))
    return out


def bake_idle():
    source = np.asarray(rest_painting())
    atlas = Image.new("RGBA", (2048, 1280))
    for stance in range(2):
        planted = 1 - ease(198, 232, Y)
        chest = ease(105, 132, Y) * (1 - ease(150, 215, Y))
        cloak = (1 - ease(63, 122, X)) * ease(104, 163, Y) * planted
        hand = ease(133, 194, X) * ease(110, 135, Y) * planted
        for i in range(16):
            angle = math.tau * i / 16
            breath, sway = math.sin(angle), math.sin(angle - .6)
            dx = planted * 1.35 * sway + cloak * 5.2 * breath + hand * .85 * breath
            dy = -2.5 * chest * breath + cloak * 4.3 * math.sin(angle - .9) - hand * 2.1 * breath
            if stance:
                # Lift the lowered talisman gun around its grip for combat idle.
                u, v = turn(X, Y, (139, 149), .27)
                weapon = ease(138, 159, X) * ease(126, 150, Y)
                dx += (X - u) * weapon
                dy += (Y - v) * weapon
            pose = sample(source, dx, dy)
            atlas.paste(pose, (i % 8 * 256, (stance * 2 + i // 8) * 256))
    for i in range(8):
        atlas.paste(stride_frame(source, math.tau * i / 8), (i * 256, 1024))
    atlas.save(DIST / "hero-idle.webp", lossless=True, method=5)


def uniform_color(art, frame, hue):
    if hue is None:
        return art
    hsv = np.array(art.convert("RGB").convert("HSV"))
    h, s, v = hsv[:, :, 0], hsv[:, :, 1], hsv[:, :, 2]
    # Clothing colours from the individual source portraits. Keep faces, hands,
    # leather, tools and the dark ink lines in their original palette.
    band = {1: (179, 231), 2: (8, 29), 3: (43, 90), 4: (112, 154)}[frame]
    cloth = (h >= band[0]) & (h <= band[1]) & (s > 42) & (v > 48) & (Y > 83)
    if frame == 2:
        cloth &= ((X > 107) & (X < 166) & (Y < 161)) | (Y > 166)
    hsv[:, :, 0][cloth] = (h[cloth].astype(int) + hue) % 256
    rgb = Image.frombytes("HSV", art.size, hsv.tobytes()).convert("RGBA")
    rgb.putalpha(art.getchannel("A"))
    return rgb


def bake_residents():
    sheet = Image.open(ROOT / "art" / "residents.png").convert("RGBA")
    residents = Image.new("RGBA", (768, 512))
    heights = [190, 192, 198, 181, 187, 175]
    tile_w, tile_h = sheet.width // 3, sheet.height // 2
    for frame, height in enumerate(heights):
        col, row = frame % 3, frame // 3
        tile = sheet.crop((col * tile_w, row * tile_h, (col + 1) * tile_w, (row + 1) * tile_h))
        alpha = tile.getchannel("A").point(lambda a: 255 if a >= 48 else 0)
        tile = tile.crop(alpha.getbbox())
        tile = tile.resize((round(tile.width * height / tile.height), height), Image.Resampling.LANCZOS)
        soles = np.where(np.array(tile.getchannel("A"))[-7:] > 96)[1]
        heel = (int(soles.min()) + int(soles.max())) // 2
        residents.paste(tile, (256 * col + 128 - heel, 256 * row + 250 - height))
    residents.save(DIST / "citizens.webp", lossless=True, method=5)
    # Courier, medicine carrier, meter reader, commuter, ferryman, herb porter, tea keeper.
    roles = [(5, None), (2, 109), (4, 62), (1, -46), (2, -9), (3, -17), (3, 69)]
    atlas = Image.new("RGBA", (8 * 192, len(roles) * 256))
    for row, (frame, hue) in enumerate(roles):
        art = uniform_color(cell(residents, frame % 3, frame // 3), frame, hue)
        source = np.asarray(art)
        legs = ease(158, 239, Y)
        # A wider blend through a long skirt keeps the hem moving as one piece.
        spread = 20 if frame in (1, 3) else 11
        mid = {1: 131, 2: 124, 3: 123, 4: 121, 5: 122}[frame]
        right = ease(mid - spread, mid + spread, X)
        for i in range(8):
            stride = math.sin(math.tau * i / 8)
            dx = stride * ((2 * right - 1) * legs * 6.5 + (1 - legs) * 1.2)
            lift = (1 - right) * max(0, stride) + right * max(0, -stride)
            dy = -5 * legs * lift - (1 - legs) * stride ** 2
            step = sample(source, dx, dy).crop((32, 0, 224, 256))
            sole = step.getchannel("A").point(lambda a: 255 if a > 100 else 0).getbbox()[3]
            aligned = Image.new("RGBA", step.size)
            aligned.paste(step, (0, 250 - sole))
            atlas.paste(aligned, (192 * i, row * 256))
    atlas.save(DIST / "citizen-walk.webp", lossless=True, method=5)


if __name__ == "__main__":
    bake_idle()
    bake_residents()
