import time
import sys

def test_clip():
    start_import = time.time()
    from transformers import pipeline
    from PIL import Image
    import torch
    print(f"Import time: {time.time() - start_import:.2f}s")
    
    start_load = time.time()
    # Use a small CLIP model for speed
    classifier = pipeline("zero-shot-image-classification", model="openai/clip-vit-base-patch32")
    print(f"Model load time: {time.time() - start_load:.2f}s")
    
    # Create a dummy image
    img = Image.new('RGB', (224, 224), color = 'red')
    
    candidate_labels = ["top", "bottom", "outer", "dress", "shoes"]
    
    start_infer = time.time()
    result = classifier(img, candidate_labels=candidate_labels)
    infer_time = time.time() - start_infer
    print(f"Inference time: {infer_time:.2f}s")
    
    print(result)

if __name__ == "__main__":
    test_clip()
