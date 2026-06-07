"""
Generates synthetic "unhealthy" cat images from healthy ones.
Applies Pillow transforms: blur, desaturation, contrast reduction, noise.

Run from /backend/ after downloading Oxford-IIIT Pet dataset:
    python ml/training/generate_unhealthy.py
"""
import random
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance
import numpy as np

SRC = Path("ml/data/vision/healthy")
DST = Path("ml/data/vision/unhealthy")
DST.mkdir(parents=True, exist_ok=True)


def degrade_image(img: Image.Image) -> Image.Image:
    """Apply random degradation to simulate unhealthy appearance."""
    transforms = [
        lambda i: i.filter(ImageFilter.GaussianBlur(radius=random.uniform(1.5, 3.0))),
        lambda i: ImageEnhance.Color(i).enhance(random.uniform(0.1, 0.4)),
        lambda i: ImageEnhance.Contrast(i).enhance(random.uniform(0.4, 0.7)),
        lambda i: _add_noise(i),
    ]
    for t in random.sample(transforms, k=random.randint(2, 3)):
        img = t(img)
    return img


def _add_noise(img: Image.Image) -> Image.Image:
    arr = np.array(img, dtype=np.float32)
    noise = np.random.normal(0, 20, arr.shape)
    return Image.fromarray(np.clip(arr + noise, 0, 255).astype(np.uint8))


if __name__ == "__main__":
    images = list(SRC.glob("*.jpg")) + list(SRC.glob("*.jpeg"))
    print(f"Found {len(images)} healthy images. Generating unhealthy variants…")
    for path in images:
        try:
            img = Image.open(path).convert("RGB")
            degraded = degrade_image(img)
            degraded.save(DST / path.name, quality=85)
        except Exception as e:
            print(f"  [!] Skipped {path.name}: {e}")
    print(f"[✓] Generated {len(list(DST.glob('*.jpg')))} unhealthy samples → {DST}")
