"""Render the game's Mandarin dialogue on CPU with Kokoro v1.1-zh / sherpa-onnx.

Usage: python bake_dialogue.py MODEL_DIRECTORY [--lines dialogue-pages.json]
The optional input consists of [speaker, displayed page] pairs. Without it,
the current voice index is the script. The game needs only the resulting MP3 bank.
"""
import argparse
from concurrent.futures import ProcessPoolExecutor
from io import BytesIO
import json
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

import imageio_ffmpeg
import numpy as np
import sherpa_onnx


DIST = Path(__file__).resolve().parents[1] / "dist"
# Cast against the dialogue portraits and the working outfits. IDs refer to the
# Mandarin v1.1-zh cast. Rate and breath gap are directed separately.
#                  voice    rate    sentence break (seconds)
CAST = {
    "netkeeper":    (57,    .91,    .28),  # 岑婆，年迈，叮嘱里留一点迟疑
    "boatman":      (67,   1.02,    .17),  # 陆栖，壮年，短促又爽朗
    "hillmaster":   (101,   .95,    .30),  # 迟砚，老练，等弟子听明白了再往下讲
    "officer":      (22,   1.02,    .20),  # 岑照，成熟女声，问案咬字清楚
    "merchant":     (34,   1.06,    .19),  # 绛九，干练的女掌柜
    "engineer":     (63,   1.01,    .21),  # 罗栓，中年，压低声音交代要紧事
    "doctor":       (93,    .92,    .26),  # 青荇，白须老药师
    "hydro":        (30,   1.01,    .22),  # 白泠，年轻女水文员
    "courier":      (65,   1.09,    .15),  # 小满，少年信使，语尾轻
    "porter":       (58,   1.04,    .18),  # 脚夫，成年男声
    "clerk":        (24,   1.05,    .17),  # 抄表员，年轻女声
    "commuter":     (45,   1.01,    .22),  # 候车女乘客，话音平缓
    "nightFitter":  (71,    .97,    .21),  # 换班钳工，资深男工
    "waybillRunner":(77,   1.08,    .16),  # 送单男学徒，年轻、急切
    "ferryKeeper":  (81,    .98,    .24),  # 渡头缆工，成年男声
    "herbPorter":   (79,    .94,    .24),  # 阿簇，年长的验草师
    "teaMistress":  (17,    .93,    .29),  # 陆婆，温和的长者
}

# A long-held thought, a warning, or a joke needs a different delivery from the
# next sentence. Keys are captions; punctuation here affects only the performance.
READINGS = {
    "你爹说沉网比空锅沉。": ("你爹说，沉网，比空锅沉。", .91, .38),
    "你爹跑水时用过它。": ("你爹跑水时，用过它。", .94, .34),
    "听，浮子碰在船帮上了。": ("听。浮子碰在船帮上了。", .94, .33),
    "赶在涨潮前回来，我给你留门。": ("赶在涨潮前回来。我给你留门。", .96, .24),
    "上船先踩中间那块板。": ("上船，先踩中间那块板。", .98, .17),
    "七条船，只有六支桨。": ("七条船。只有，六支桨。", .94, .24),
    "先闭眼。": ("先闭眼。", .90, .54),
    "上山那口气还欠着呢。": ("上山那口气，还欠着呢。", .96, .36),
    "掐开闻闻。": ("掐开，闻闻。", .99, .30),
    "七个名字，七次签收。": ("七个名字，七次签收。", .91, .30),
    "谢谢你没把它当成一张废纸。": ("谢谢你，没把它当成一张废纸。", .94, .23),
}


def initialize(model_dir, threads):
    global engine, encoder
    root = Path(model_dir)
    model = sherpa_onnx.OfflineTtsKokoroModelConfig(
        model=str(root / "model.int8.onnx"), voices=str(root / "voices.bin"),
        tokens=str(root / "tokens.txt"), lexicon=str(root / "lexicon-zh.txt"),
        data_dir=str(root / "espeak-ng-data"), dict_dir=str(root / "dict"), lang="zh",
    )
    engine = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(
        model=sherpa_onnx.OfflineTtsModelConfig(kokoro=model, num_threads=threads)))
    encoder = imageio_ffmpeg.get_ffmpeg_exe()


def render(row):
    who, line = row
    sid, pace, gap = CAST[who]
    pieces = []
    rate = engine.sample_rate
    for sentence in re.findall(r"[^。！？；]+[。！？；]?", line):
        spoken, speed, pause = READINGS.get(sentence, (sentence, 1, gap))
        audio = np.asarray(engine.generate(spoken, sid=sid, speed=pace * speed).samples, np.float32)
        voiced = np.flatnonzero(np.abs(audio) > .005)
        if len(voiced) < 100:
            raise ValueError(f"No speech for {who}: {sentence}")
        # Keep quiet consonants at both ends, then give each speaker room to breathe.
        audio = audio[max(0, voiced[0] - int(.035 * rate)):voiced[-1] + int(.060 * rate)]
        fade = min(120, len(audio) // 2)
        audio[:fade] *= np.linspace(0, 1, fade)
        audio[-fade:] *= np.linspace(1, 0, fade)
        pieces.extend((audio, np.zeros(round(rate * pause), dtype=np.float32)))
    samples = np.concatenate(pieces[:-1])
    active = samples[np.abs(samples) > .026]
    if not len(active):
        raise ValueError(f"Silent page for {who}")
    gain = min(.87 / max(np.max(np.abs(samples)), .001),
               .154 / np.sqrt(np.mean(active ** 2)))
    result = subprocess.run(
        [encoder, "-v", "error", "-f", "f32le", "-ac", "1", "-ar", str(rate), "-i", "pipe:0",
         "-c:a", "libmp3lame", "-b:a", "64k", "-write_xing", "0", "-f", "mp3", "pipe:1"],
        input=(samples * gain).astype("<f4").tobytes(), stdout=subprocess.PIPE, check=True,
    )
    return who, line, result.stdout


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    parser.add_argument("--lines", type=Path)
    parser.add_argument("--workers", type=int, default=3)
    args = parser.parse_args()
    index_file = DIST / "voice-clips.js"
    if args.lines:
        rows = json.loads(args.lines.read_text(encoding="utf-8-sig"))
    else:
        source = index_file.read_text(encoding="utf-8").strip().removeprefix("const voiceClips=").removesuffix(";")
        rows = [(who, line) for who, lines in json.loads(source).items() for line in lines]
    if {who for who, _ in rows} != set(CAST):
        raise ValueError("Dialogue pages and cast disagree")
    bank = BytesIO()
    index = {}
    with ProcessPoolExecutor(max_workers=args.workers, initializer=initialize,
                             initargs=(args.model, 3)) as pool:
        for n, (who, line, clip) in enumerate(pool.map(render, rows), 1):
            index.setdefault(who, {})[line] = [bank.tell(), len(clip)]
            bank.write(clip)
            if n % 10 == 0:
                print(f"Voiced {n}/{len(rows)}", flush=True)
    with TemporaryDirectory(dir=DIST.parent) as temp:
        root = Path(temp)
        (root / "dialogue.bank").write_bytes(bank.getvalue())
        (root / "voice-clips.js").write_text("const voiceClips=" + json.dumps(
            index, ensure_ascii=False, separators=(",", ":")) + ";", encoding="utf-8")
        for name in ("dialogue.bank", "voice-clips.js"):
            (root / name).replace(DIST / name)
    print(f"{len(rows)} pages, {len(index)} speakers, {bank.tell()} bytes")


if __name__ == "__main__":
    main()
