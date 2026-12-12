"""Build a COCO val2017 benchmark set: 60 images with a visible phone and a person, 60 close-up
people images without a phone (look-alikes such as remotes and laptops are kept in).

    python select_images.py <out-dir>    # needs internet; downloads ~50 MB labels + 120 images
"""
import glob, io, json, os, random, sys, urllib.request, zipfile

out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "data")
os.makedirs(os.path.join(out, "img"), exist_ok=True)
labels = os.path.join(out, "coco2017labels.zip")
if not os.path.exists(labels):
    urllib.request.urlretrieve("https://github.com/ultralytics/assets/releases/download/v0.0.0/coco2017labels.zip", labels)
z = zipfile.ZipFile(labels)
pos, neg = [], []
for name in z.namelist():
    if not (name.startswith("coco/labels/val2017/") and name.endswith(".txt")):
        continue
    rows = [(int(r.split()[0]), float(r.split()[3]) * float(r.split()[4])) for r in z.read(name).decode().splitlines() if r.strip()]
    phone = [a for c, a in rows if c == 67]  # YOLO class 67 = cell phone
    person = [a for c, a in rows if c == 0]
    iid = os.path.basename(name)[:-4]
    if phone and max(phone) >= 0.005 and person:
        pos.append(iid)
    elif not phone and person and max(person) >= 0.15:
        neg.append(iid)
random.seed(7)
pos, neg = random.sample(sorted(pos), 60), random.sample(sorted(neg), 60)
for iid in pos + neg:
    path = os.path.join(out, "img", f"{iid}.jpg")
    if not os.path.exists(path):
        urllib.request.urlretrieve(f"http://images.cocodataset.org/val2017/{iid}.jpg", path)
json.dump({"phone": pos, "no_phone": neg}, open(os.path.join(out, "set.json"), "w"))
print(f"{len(pos)} phone + {len(neg)} no-phone images in {out}")
