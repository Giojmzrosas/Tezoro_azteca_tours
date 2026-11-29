from pathlib import Path
from PIL import Image
import shutil

src = Path(r"C:\Users\giova\OneDrive\Desktop\diseñoTAT")
out = Path(r"C:\Users\giova\OneDrive\Desktop\Tezoro_azteca_tours\web\frontend\src\assets")
out.mkdir(parents=True, exist_ok=True)
shutil.copy2(src / "Logo.png", out / "logo.png")

def crop(source, name, box):
    image = Image.open(src / source).convert("RGB")
    image.crop(box).save(out / name, quality=91, optimize=True)

home = "Pantalla principal.png"
crop(home, "hero.jpg", (0, 315, 3456, 805))
crop(home, "cancun.jpg", (435, 1460, 1185, 2550))
crop(home, "teotihuacan.jpg", (1325, 1460, 2075, 2550))
crop(home, "caribe.jpg", (2205, 1460, 2950, 2550))
crop(home, "travelers.jpg", (485, 2930, 1530, 3600))

offers = "Ofertas.png"
crop(offers, "vallarta.jpg", (448, 1730, 1220, 2110))
crop(offers, "ixtapa.jpg", (1335, 1730, 2110, 2110))
crop(offers, "sayulita.jpg", (2230, 1730, 3005, 2110))
crop(offers, "mexbus.jpg", (450, 2990, 1220, 3260))
crop(offers, "primera-plus.jpg", (1450, 2965, 1995, 3255))
crop(offers, "tours-bajio.jpg", (2310, 2940, 2960, 3260))

packages = "Paquetes.png"
crop(packages, "oaxaca.jpg", (450, 1730, 1220, 2110))
crop(packages, "chiapas.jpg", (1335, 1730, 2110, 2110))
crop(packages, "package-cancun.jpg", (2230, 1730, 3005, 2110))
crop(packages, "hotel.jpg", (1450, 2960, 1995, 3250))

results = "Resultados de busqueda.png"
crop(results, "zipolite.jpg", (2350, 1525, 3125, 1895))
crop(results, "balandra.jpg", (260, 2380, 1020, 2755))
crop(results, "playa-escondida.jpg", (2340, 2380, 3110, 2760))
print(f"created {len(list(out.glob('*')))} assets")
