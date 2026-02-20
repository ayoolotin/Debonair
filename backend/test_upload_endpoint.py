import requests
import io
from PIL import Image
import time

def test_endpoint():
    # Create dummy image to simulate a pair of jeans (bottoms)
    img = Image.new('RGB', (800, 600), color = 'blue')
    img_byte_arr = io.BytesIO()
    img.save(img_byte_arr, format='JPEG')
    img_byte_arr.seek(0)
    
    files = {
        'file': ('test_jeans.jpg', img_byte_arr, 'image/jpeg')
    }
    
    print("Sending upload request...")
    start_time = time.time()
    try:
        response = requests.post("http://localhost:8000/upload", files=files)
        time_taken = time.time() - start_time
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
        print(f"Time taken: {time_taken:.3f}s")
    except Exception as e:
        print(f"Failed to connect or process: {e}")

if __name__ == "__main__":
    test_endpoint()
