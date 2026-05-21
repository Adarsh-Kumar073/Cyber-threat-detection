"""
Regenerate label_encoder.pkl with correct string class names.
The original encoder was accidentally saved with integer classes [0,1,2,3]
instead of the string labels used during training.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

import joblib
from sklearn.preprocessing import LabelEncoder

# Class names from the training notebook after label consolidation:
# DoS* + Heartbleed → DoS, FTP/SSH-Patator → BruteForce, WebAttack* → WebAttack
# LabelEncoder.fit sorts alphabetically, matching the original fit_transform order
class_names = ["BENIGN", "Bot", "BruteForce", "DoS", "Infiltration", "PortScan", "WebAttack"]

le = LabelEncoder()
le.fit(class_names)

out_path = Path(__file__).parent.parent / "trained_models" / "label_encoder.pkl"
joblib.dump(le, out_path)

print("Saved to:", out_path)
print("classes_:", le.classes_)
print("Mapping:", {i: c for i, c in enumerate(le.classes_)})
