import argparse
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFont


ROOT = Path(__file__).resolve().parents[1]
RUNTIME = ROOT / ".runtime" / "release"
MASTER = ROOT / "没到账-第02集-最后一把修订版.mp4"
COVER = ROOT / "没到账-第02集-红色封面.jpg"
PICTURE = ROOT / "没到账-第02集-碎屏钩子版.mp4"
RELEASE = ROOT / "没到账-第02集-叹气加量版.mp4"
FONT = ROOT / "assets" / "fonts" / "NotoSansSC.ttf"
WIDTH, HEIGHT, FPS = 1080, 1920, 30
COVER_FRAMES = 120
HOOK_FRAMES = 36
IMPACT_FRAME = 3
WATERMARK_POSITION = (36, 1800)
BLACK_TAIL_FRAME = round(487.2 * FPS)


def font(size, weight):
    value = ImageFont.truetype(str(FONT), size)
    value.set_variation_by_axes([weight])
    return value


def make_cover():
    y, x = np.ogrid[:HEIGHT, :WIDTH]
    glow = np.exp(-(((x - 540) / 550) ** 2 + ((y - 700) / 645) ** 2) * 1.75)
    pixels = np.stack((7 + 18 * glow, 5 + 2 * glow, 7 + 4 * glow), axis=-1).astype(np.uint8)
    cover = Image.fromarray(pixels)
    draw = ImageDraw.Draw(cover)
    red = "#ec5056"
    draw.line([(540, 495), (603, 600), (477, 600), (540, 495)], fill=red, width=9, joint="curve")
    draw.rounded_rectangle((535, 531, 545, 568), radius=5, fill=red)
    draw.ellipse((534, 579, 546, 591), fill=red)
    draw.text((540, 683), "十赌十骗，十赌十输。", font=font(77, 780), fill=red, anchor="mm")
    draw.multiline_text(
        (540, 850), "本视频含有网络赌博相关情节。\n部分内容可能引起不适，请酌情观看。",
        font=font(39, 500), fill="#f2e8eb", anchor="mm", align="center", spacing=24,
    )
    draw.text((540, 1032), "禁止赌博，请勿模仿。", font=font(45, 700), fill="#f2e8eb", anchor="mm")
    draw.text((540, 1242), "本片为虚构剧情演绎。", font=font(30, 480), fill="#b9a6af", anchor="mm")
    return cover


def make_watermark():
    watermark = Image.new("RGBA", (180, 94))
    draw = ImageDraw.Draw(watermark)
    draw.multiline_text(
        (5, 0), "禁止赌博，\n请勿模仿", font=font(31, 790), fill="#faf8f8",
        stroke_width=3, stroke_fill="#0b090c", spacing=0, align="left",
    )
    return watermark.resize((148, 94), Image.Resampling.LANCZOS)


def make_hook():
    crack = Image.open(ROOT / "assets" / "photos" / "crack-overlay.png").convert("RGBA")
    y, x = np.ogrid[:HEIGHT, :WIDTH]
    glow = np.exp(-(((x - 682) / 563) ** 2 + ((y - 1220) / 785) ** 2) * 1.65)
    background = Image.fromarray(np.stack((7 + 18 * glow, 8 + 18 * glow, 12 + 33 * glow), axis=-1).astype(np.uint8))

    for frame in range(HOOK_FRAMES):
        moment = frame - IMPACT_FRAME
        canvas = background.copy()
        if moment >= 0:
            shake = (1 - min(moment / 8, 1)) ** 2
            width = round(WIDTH * (1.16 + .055 * shake))
            height = round(HEIGHT * (1.16 + .055 * shake))
            step = crack.resize((width, height), Image.Resampling.BICUBIC)
            offset_x = round(-(width - WIDTH) * .66 + np.sin(moment * 2.1) * 32 * shake)
            offset_y = round(-(height - HEIGHT) * .72 - np.cos(moment * 2.2) * 25 * shake)
            canvas.paste(step, (offset_x, offset_y), step)
        fade = min(1, max(0, (frame - 17) / 17))
        brightness = (1 - fade * fade * (3 - 2 * fade)) * (1.21 if moment == 0 else 1)
        ImageEnhance.Brightness(canvas).enhance(brightness).save(RUNTIME / f"hook-{frame:03d}.png")


def audio_filters(input_index):
    audio_delay = round(1000 * (COVER_FRAMES + HOOK_FRAMES) / FPS)
    impact_delay = round(1000 * (COVER_FRAMES + IMPACT_FRAME) / FPS)
    return (
        f"[{input_index}:a]asplit=2[bodyaudio][hitraw];"
        f"[bodyaudio]adelay={audio_delay}:all=1[bodydelayed];"
        "[hitraw]atrim=start=486.4:end=486.60,asetpts=PTS-STARTPTS,afade=t=out:st=0.16:d=0.04,volume=0.72,"
        f"adelay={impact_delay}:all=1[hit];"
        "[bodydelayed][hit]amix=inputs=2:duration=first:normalize=0[outa]"
    )


def export_video(cover, watermark):
    x, y = WATERMARK_POSITION
    prelude_frames = COVER_FRAMES + HOOK_FRAMES
    watermark_end = prelude_frames + BLACK_TAIL_FRAME
    filter_graph = (
        f"[1:v]trim=end_frame={COVER_FRAMES},setpts=PTS-STARTPTS,format=yuv420p,setsar=1[cover];"
        "[2:v]setpts=PTS-STARTPTS,format=yuv420p,setsar=1[hook];"
        "[0:v]setpts=PTS-STARTPTS,fade=in:s=0:n=8,setsar=1[story];"
        f"[cover][hook][story]concat=n=3:v=1:a=0,fps={FPS}[intro];"
        "[3:v]format=rgba[watermark];"
        f"[intro][watermark]overlay=x={x}:y={y}:eof_action=repeat:"
        f"enable='gte(n,{COVER_FRAMES})*lt(n,{watermark_end})',format=yuv420p[outv];"
    ) + audio_filters(4)
    pending = RUNTIME / "release-pending.mp4"
    subprocess.run([
        "ffmpeg", "-hide_banner", "-v", "error", "-xerror", "-y",
        "-i", str(MASTER), "-loop", "1", "-framerate", str(FPS), "-i", str(cover),
        "-framerate", str(FPS), "-i", str(RUNTIME / "hook-%03d.png"), "-i", str(watermark),
        "-i", str(ROOT / "assets" / "sound.wav"),
        "-filter_complex", filter_graph, "-map", "[outv]", "-map", "[outa]",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-c:a", "aac", "-b:a", "128k",
        "-metadata", "title=没到账｜第二集", "-movflags", "+faststart", str(pending),
    ], check=True)
    pending.replace(RELEASE)


def export_audio_revision():
    picture = PICTURE if PICTURE.is_file() else RELEASE
    if not picture.is_file():
        raise FileNotFoundError("Render the release first before using --reuse-picture.")
    pending = RUNTIME / "release-audio-pending.mp4"
    subprocess.run([
        "ffmpeg", "-hide_banner", "-v", "error", "-xerror", "-y",
        "-i", str(picture), "-i", str(ROOT / "assets" / "sound.wav"),
        "-filter_complex", audio_filters(1), "-map", "0:v:0", "-map", "[outa]",
        "-c:v", "copy", "-c:a", "aac", "-b:a", "128k",
        "-movflags", "+faststart", str(pending),
    ], check=True)
    pending.replace(RELEASE)


def main():
    parser = argparse.ArgumentParser(description="Export the episode with the warning cover and watermark.")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--artwork-only", action="store_true", help="Render the cover and watermark without encoding video.")
    mode.add_argument("--reuse-picture", action="store_true", help="Replace the audio track without re-encoding the existing picture.")
    args = parser.parse_args()
    RUNTIME.mkdir(parents=True, exist_ok=True)
    if args.reuse_picture:
        export_audio_revision()
        print(RELEASE)
        return

    cover = make_cover()
    cover_png = RUNTIME / "cover.png"
    cover.save(cover_png)
    cover.save(COVER, quality=96, subsampling=0)
    watermark_png = RUNTIME / "watermark.png"
    make_watermark().save(watermark_png)
    if not args.artwork_only:
        make_hook()
        export_video(cover_png, watermark_png)
        print(RELEASE)
    print(COVER)


if __name__ == "__main__":
    main()
