from PIL import Image
import torch
from transformers import pipeline
import time

def test_labels():
    start_load = time.time()
    print("Loading model...")
    classifier = pipeline("zero-shot-image-classification", model="openai/clip-vit-base-patch32")
    print(f"Loaded in {time.time() - start_load:.2f}s")
    
    # We will try classifying a blue square that resembles a folded shirt or similar
    # or ideally we'd use a real image if we had one. Let's create an image to represent it.
    img = Image.new('RGB', (800, 600), color = 'blue')
    
    # Let's test different label strategies
    print("\n--- Strategy 1: Base Categories ---")
    labels_1 = ["top", "bottom", "outer", "dress", "shoes"]
    res_1 = classifier(img, candidate_labels=labels_1)
    for r in res_1: print(f"{r['score']:.4f}: {r['label']}")
    
    print("\n--- Strategy 2: Descriptive Categories ---")
    labels_2 = ["a shirt or top", "a pair of pants or bottom", "a jacket or outerwear", "a dress", "a pair of shoes"]
    res_2 = classifier(img, candidate_labels=labels_2)
    for r in res_2: print(f"{r['score']:.4f}: {r['label']}")

    print("\n--- Strategy 3: Specific Clothing Items ---")
    labels_3 = ["t-shirt", "shirt", "blouse", "sweater", "jeans", "pants", "shorts", "jacket", "coat", "dress", "sneakers", "boots", "shoes"]
    res_3 = classifier(img, candidate_labels=labels_3)
    for r in res_3: print(f"{r['score']:.4f}: {r['label']}")


if __name__ == "__main__":
    test_labels()
