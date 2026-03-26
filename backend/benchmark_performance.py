import os
import sys
import time
import statistics
import logging
from pathlib import Path
from typing import List

# Add parent directory to path to import app services
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Silence logs during benchmarking
logging.getLogger("transformers").setLevel(logging.ERROR)
logging.getLogger("app.services.classifier").setLevel(logging.ERROR)
logging.getLogger("app.services.outfit_engine").setLevel(logging.ERROR)

from app.services.classifier import ClassifierService
from app.services.outfit_engine import OutfitEngine
# Mock WardrobeItem if needed or import it
from app.models import WardrobeItem

def create_mock_item(id_val, category):
    return WardrobeItem(
        id=f"item_{id_val}",
        name=f"Mock {category} {id_val}",
        category=category,
        sub_category="mock",
        color_hex="#000000",
        image_path="mock.png"
    )

def benchmark():
    print("Initializing services...")
    classifier = ClassifierService()
    # Pre-load model to simulate warm system
    classifier.load_model()
    
    engine = OutfitEngine()
    
    test_image_path = Path(r"C:\Users\ayool\Desktop\Mini Fashion Product Images and Text Dataset\secondhand\airforce.png")
    if not test_image_path.exists():
        print(f"Error: Test image not found at {test_image_path}")
        return

    results = []

    # 1. Single Garment Classification
    print("Benchmarking: Single Garment Classification...")
    class_times = []
    for _ in range(10):
        start = time.time()
        classifier.infer_category(str(test_image_path))
        class_times.append(time.time() - start)
    results.append(("Single Garment Classification", class_times))

    # 2. Outfit Generation on a 5 item wardrobe
    print("Benchmarking: Outfit Generation (5 items)...")
    wardrobe_5 = [
        create_mock_item(1, "top"),
        create_mock_item(2, "bottom"),
        create_mock_item(3, "outer"),
        create_mock_item(4, "shoes"),
        create_mock_item(5, "top")
    ]
    query_item = wardrobe_5[0]
    outfit_5_times = []
    for _ in range(20):
        start = time.time()
        engine.generate_outfits(query_item, wardrobe_5)
        outfit_5_times.append(time.time() - start)
    results.append(("Outfit Generation (5 items)", outfit_5_times))

    # 3. Outfit Generation on a 20 item wardrobe
    print("Benchmarking: Outfit Generation (20 items)...")
    wardrobe_20 = []
    cats = ["top", "bottom", "outer", "shoes", "dress"]
    for i in range(20):
        wardrobe_20.append(create_mock_item(i, cats[i % 5]))
    query_item_20 = wardrobe_20[0]
    outfit_20_times = []
    for _ in range(20):
        start = time.time()
        engine.generate_outfits(query_item_20, wardrobe_20)
        outfit_20_times.append(time.time() - start)
    results.append(("Outfit Generation (20 items)", outfit_20_times))

    # 4. Full end-to-end upload to suggestion
    # We simulate this by combining: Detection (if we can), Classification, and Outfit Gen
    # Since we don't want to actually write to DB and cleanup, we simulate the logic.
    print("Benchmarking: Full End-to-End (Simulated)...")
    # Note: YOLO detection is the missing piece here. 
    # Let's import the vision service if possible.
    from app.services.vision import VisionService
    vision = VisionService()
    
    e2e_times = []
    for _ in range(5):
        start = time.time()
        # 1. Detection & Cropping
        detection = vision.detect_clothing(str(test_image_path))
        if detection:
            # 2. Classification
            classifier.infer_category(str(test_image_path))
        # 3. Outfit Gen (assuming 10 items in DB)
        wardrobe_sim = [create_mock_item(i, cats[i % 5]) for i in range(10)]
        engine.generate_outfits(wardrobe_sim[0], wardrobe_sim)
        e2e_times.append(time.time() - start)
    results.append(("Full end-to-end upload to suggestion", e2e_times))

    # Print Results Table
    print("\n" + "="*95)
    print(f"{'Operation':<40} | {'Mean (s)':<10} | {'Std Dev (s)':<12} | {'Meets <3s Target'}")
    print("-" * 95)

    for op_name, times in results:
        m = statistics.mean(times)
        sd = statistics.stdev(times) if len(times) > 1 else 0
        meets = m < 3.0
        print(f"{op_name:<40} | {m:<10.3f} | {sd:<12.3f} | {meets}")
    print("=" * 95)

if __name__ == "__main__":
    try:
        benchmark()
    except Exception:
        import traceback
        traceback.print_exc()
        sys.exit(1)
