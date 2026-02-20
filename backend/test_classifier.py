from app.services.classifier import classifier_service
import time

def test_classifier():
    print("Testing classifier load...")
    classifier_service.load_model()
    
    # We will test using an existing image if available, or create a dummy one
    from PIL import Image
    import os
    
    test_img_path = "test_image.jpg"
    if not os.path.exists(test_img_path):
        img = Image.new('RGB', (224, 224), color = 'blue')
        img.save(test_img_path)
        
    print("Running classification...")
    start_time = time.time()
    category = classifier_service.infer_category(test_img_path)
    time_taken = time.time() - start_time
    print(f"Result: {category}")
    print(f"Time taken for inference: {time_taken:.3f}s")
    
if __name__ == "__main__":
    test_classifier()
