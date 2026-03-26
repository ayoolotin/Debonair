import os
import sys
import logging
from pathlib import Path

# Silence redundant logs
logging.getLogger("transformers").setLevel(logging.ERROR)
logging.getLogger("app.services.classifier").setLevel(logging.ERROR)

# Add parent directory to path to import app services
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.classifier import ClassifierService

def evaluate():
    classifier = ClassifierService()
    
    # Define ground truth for selected images from secondhand datasets
    # Mapping: filename -> ground_truth_category (simplified categories: top, bottom, dress, outer, shoes)
    dataset_path_1 = Path(r"C:\Users\ayool\Desktop\Mini Fashion Product Images and Text Dataset\secondhand")
    dataset_path_2 = Path(r"C:\Users\ayool\Desktop\Mini Fashion Product Images and Text Dataset\secondhand\secondhand v2")

    ground_truth = {
        # Tops / Shirts
        "babymilotee.png": "top",
        "inmywhitetee.png": "top",
        "southendtee.png": "top",
        "wastelandtee.png": "top",
        "destobutton.png": "top",
        
        # Trousers / Jeans
        "levijeans.png": "bottom",
        "khakis.png": "bottom",
        "nikejog.png": "bottom",
        "trackpants.png": "bottom",
        "camocargos.png": "bottom",
        
        # Dresses / Skirts
        "pleated.png": "bottom",  # Skirt is mapped to bottom in config.py
        "ombre.jpg": "dress", 
        "jenna.jpg": "dress",
        
        # Outerwear
        "bapehoodie.png": "outer",
        "nuwohoodie.png": "outer",
        "jeanjacket.png": "outer",
        "patsjacket.png": "outer",
        "stopcattingmyjacket.png": "outer",
        "nawffaces.png": "outer",
        
        # Footwear
        "airforce.png": "shoes",
        "asics.png": "shoes",
        "gats.png": "shoes",
        "loafer.png": "shoes",
        "sambas.png": "shoes",
        "timbs.png": "shoes",
        "blackphantoms.png": "shoes",
    }

    results = []
    categories = ["top", "bottom", "dress", "outer", "shoes"]
    
    # Metrics containers
    # format: {category: {tp, fp, fn, total}}
    metrics = {cat: {"tp": 0, "fp": 0, "fn": 0, "total": 0} for cat in categories}

    print(f"\n{'Filename':<30} | {'Expected':<10} | {'Predicted':<10} | {'Status'}")
    print("-" * 70)

    for filename, expected in ground_truth.items():
        # Search in both paths
        img_path = dataset_path_1 / filename
        if not img_path.exists():
            img_path = dataset_path_2 / filename
        
        if not img_path.exists():
            continue

        try:
            # Run inference directly with the path
            predicted, sub_cat = classifier.infer_category(str(img_path))
            
            # Update metrics
            metrics[expected]["total"] += 1
            if predicted == expected:
                metrics[expected]["tp"] += 1
                status = "PASS"
            else:
                metrics[predicted]["fp"] += 1
                metrics[expected]["fn"] += 1
                status = "FAIL"
                
            print(f"{filename:<30} | {expected:<10} | {predicted:<10} | {status}")
            
        except Exception as e:
            pass

    # Calculate and Display Metrics
    print("\n\n" + "="*85)
    print(f"{'Garment Category':<20} | {'Accuracy (%)':<15} | {'Precision':<10} | {'Recall':<10} | {'F1-Score':<10}")
    print("-" * 85)

    total_tp = 0
    total_total = 0
    
    weighted_acc = 0
    weighted_prec = 0
    weighted_rec = 0
    weighted_f1 = 0

    valid_samples = sum(m["total"] for m in metrics.values())

    for cat in categories:
        m = metrics[cat]
        tp = m["tp"]
        fp = m["fp"]
        fn = m["fn"]
        total = m["total"]
        
        if total == 0:
            continue
            
        acc = (tp / total) * 100
        prec = tp / (tp + fp) if (tp + fp) > 0 else 0
        rec = tp / (tp + fn) if (tp + fn) > 0 else 0
        f1 = 2 * (prec * rec) / (prec + rec) if (prec + rec) > 0 else 0
        
        total_tp += tp
        total_total += total
        
        # Weighted average components
        weight = total / valid_samples
        weighted_acc += acc * weight
        weighted_prec += prec * weight
        weighted_rec += rec * weight
        weighted_f1 += f1 * weight

        # Map display names
        display_name = cat.capitalize()
        if cat == "outer": display_name = "Outerwear"
        elif cat == "top": display_name = "Tops / Shirts"
        elif cat == "bottom": display_name = "Trousers / Jeans"
        elif cat == "shoes": display_name = "Footwear"
        elif cat == "dress": display_name = "Dresses / Skirts"

        print(f"{display_name:<20} | {acc:<15.2f} | {prec:<10.2f} | {rec:<10.2f} | {f1:<10.2f}")

    print("-" * 85)
    print(f"{'Overall (Weighted)':<20} | {weighted_acc:<15.2f} | {weighted_prec:<10.2f} | {weighted_rec:<10.2f} | {weighted_f1:<10.2f}")
    print("=" * 85)

if __name__ == "__main__":
    evaluate()
