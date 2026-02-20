from app.services.classifier import classifier_service
import time
from PIL import Image

def verify_mapping():
    print("Testing category mapping...")
    start_time = time.time()
    classifier_service.load_model()
    print(f"Model loaded in {time.time() - start_time:.2f}s")
    
    # Test with blue square
    test_img_path = "test_image.jpg"
    img = Image.new('RGB', (800, 600), color = 'blue')
    img.save(test_img_path)
    
    start_time = time.time()
    category = classifier_service.infer_category(test_img_path)
    print(f"Result for generic blue image: {category} (Time: {time.time() - start_time:.2f}s)")
    
if __name__ == "__main__":
    verify_mapping()
