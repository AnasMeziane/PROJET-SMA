"""CropCareAI — Agricultural knowledge base for crops grown in Morocco / North Africa.

Contains realistic yield ranges, price ranges, growing conditions, and
recommendation templates used by the ML models and recommendation engine.
"""

# Yield ranges in tonnes/hectare for each crop under optimal conditions
CROP_YIELD_RANGES = {
    "wheat":     {"min": 1.5, "max": 6.0,  "optimal_temp": (12, 25), "optimal_humidity": (40, 70), "optimal_rainfall": (300, 600)},
    "rice":      {"min": 3.0, "max": 10.0, "optimal_temp": (20, 35), "optimal_humidity": (60, 90), "optimal_rainfall": (1000, 2000)},
    "corn":      {"min": 3.0, "max": 12.0, "optimal_temp": (18, 32), "optimal_humidity": (50, 80), "optimal_rainfall": (500, 800)},
    "maize":     {"min": 3.0, "max": 12.0, "optimal_temp": (18, 32), "optimal_humidity": (50, 80), "optimal_rainfall": (500, 800)},
    "soybean":   {"min": 1.5, "max": 4.0,  "optimal_temp": (20, 30), "optimal_humidity": (50, 80), "optimal_rainfall": (450, 700)},
    "cotton":    {"min": 1.0, "max": 3.5,  "optimal_temp": (21, 37), "optimal_humidity": (40, 65), "optimal_rainfall": (500, 1000)},
    "sugarcane": {"min": 40.0,"max": 100.0,"optimal_temp": (20, 35), "optimal_humidity": (60, 85), "optimal_rainfall": (1500, 2500)},
    "potato":    {"min": 15.0,"max": 45.0, "optimal_temp": (15, 25), "optimal_humidity": (60, 80), "optimal_rainfall": (500, 700)},
    "tomato":    {"min": 20.0,"max": 80.0, "optimal_temp": (18, 30), "optimal_humidity": (50, 70), "optimal_rainfall": (400, 600)},
    "barley":    {"min": 1.5, "max": 5.5,  "optimal_temp": (12, 25), "optimal_humidity": (30, 60), "optimal_rainfall": (300, 500)},
    "olive":     {"min": 2.0, "max": 8.0,  "optimal_temp": (15, 30), "optimal_humidity": (40, 65), "optimal_rainfall": (400, 700)},
    "date":      {"min": 5.0, "max": 12.0, "optimal_temp": (25, 45), "optimal_humidity": (20, 50), "optimal_rainfall": (50, 200)},
    "citrus":    {"min": 15.0,"max": 40.0, "optimal_temp": (15, 35), "optimal_humidity": (50, 75), "optimal_rainfall": (600, 1200)},
}

# Approximate market price per tonne in Moroccan Dirhams (DH)
CROP_PRICES = {
    "wheat": 2800, "rice": 3500, "corn": 2000, "maize": 2000,
    "soybean": 4500, "cotton": 18000, "sugarcane": 400,
    "potato": 2500, "tomato": 5000, "barley": 2200,
    "olive": 30000, "date": 25000, "citrus": 6000,
}

# Soil suitability multipliers (1.0 = neutral, >1 = better, <1 = worse)
SOIL_MULTIPLIERS = {
    "clay":   {"wheat": 1.0, "rice": 1.2, "corn": 0.8, "maize": 0.8, "soybean": 0.9, "cotton": 0.7, "sugarcane": 0.9, "potato": 0.7, "tomato": 0.8, "barley": 0.9, "olive": 0.8, "date": 0.6, "citrus": 0.8},
    "sandy":  {"wheat": 0.7, "rice": 0.5, "corn": 0.7, "maize": 0.7, "soybean": 0.7, "cotton": 0.8, "sugarcane": 0.6, "potato": 1.1, "tomato": 0.9, "barley": 0.8, "olive": 0.9, "date": 1.1, "citrus": 0.8},
    "loamy":  {"wheat": 1.2, "rice": 1.0, "corn": 1.2, "maize": 1.2, "soybean": 1.2, "cotton": 1.1, "sugarcane": 1.1, "potato": 1.2, "tomato": 1.2, "barley": 1.1, "olive": 1.1, "date": 0.9, "citrus": 1.1},
    "silt":   {"wheat": 1.1, "rice": 1.1, "corn": 1.0, "maize": 1.0, "soybean": 1.1, "cotton": 1.0, "sugarcane": 1.0, "potato": 1.0, "tomato": 1.1, "barley": 1.0, "olive": 1.0, "date": 0.7, "citrus": 1.0},
    "peat":   {"wheat": 0.8, "rice": 0.9, "corn": 0.9, "maize": 0.9, "soybean": 1.0, "cotton": 0.6, "sugarcane": 0.8, "potato": 1.1, "tomato": 1.0, "barley": 0.8, "olive": 0.7, "date": 0.5, "citrus": 0.8},
    "chalky": {"wheat": 0.9, "rice": 0.6, "corn": 0.8, "maize": 0.8, "soybean": 0.8, "cotton": 0.9, "sugarcane": 0.7, "potato": 0.8, "tomato": 0.8, "barley": 1.0, "olive": 1.2, "date": 0.8, "citrus": 0.9},
    "saline": {"wheat": 0.5, "rice": 0.7, "corn": 0.4, "maize": 0.4, "soybean": 0.4, "cotton": 0.6, "sugarcane": 0.5, "potato": 0.4, "tomato": 0.5, "barley": 0.7, "olive": 0.6, "date": 1.0, "citrus": 0.5},
}

# Irrigation efficiency multipliers
IRRIGATION_MULTIPLIERS = {
    "drip":          1.15,
    "sprinkler":     1.05,
    "flood":         0.85,
    "rainfed":       0.70,
    "center_pivot":  1.10,
    "manual":        0.80,
}

# Crop type encoding for ML features
CROP_ENCODING = {crop: i for i, crop in enumerate(sorted(CROP_YIELD_RANGES.keys()))}
SOIL_ENCODING = {soil: i for i, soil in enumerate(sorted(SOIL_MULTIPLIERS.keys()))}
IRRIGATION_ENCODING = {irr: i for i, irr in enumerate(sorted(IRRIGATION_MULTIPLIERS.keys()))}

# Recommendation templates
IRRIGATION_ADVICE = {
    "drip": "Le système goutte-à-goutte est optimal pour votre culture. Programmez l'irrigation 2-3 fois par semaine en fonction de l'humidité du sol.",
    "sprinkler": "L'aspersion convient bien. Arrosez le matin pour réduire l'évaporation. Vérifiez régulièrement les buses.",
    "flood": "L'irrigation par submersion entraîne des pertes d'eau. Envisagez de passer au goutte-à-goutte pour économiser 30-40% d'eau.",
    "rainfed": "Culture pluviale : surveillez les prévisions météo. En cas de sécheresse prolongée, un appoint d'irrigation est recommandé.",
    "center_pivot": "Le pivot central offre une bonne couverture. Calibrez la vitesse de rotation selon les besoins en eau de la culture.",
    "manual": "L'irrigation manuelle est peu efficace. Passez au goutte-à-goutte pour augmenter le rendement de 20-30%.",
}

FERTILIZER_ADVICE = {
    "wheat":     "Appliquer NPK 18-46-0 au semis, puis urée 46% au tallage. Dose : 120 kg N/ha.",
    "rice":      "Fractionner l'azote : 1/3 au repiquage, 1/3 au tallage, 1/3 à la montaison. NPK 15-15-15.",
    "corn":      "Apport de fond NPK 15-15-15 (300 kg/ha). Complément d'urée à 40 jours (150 kg/ha).",
    "maize":     "Apport de fond NPK 15-15-15 (300 kg/ha). Complément d'urée à 40 jours (150 kg/ha).",
    "soybean":   "Inoculer les semences avec Rhizobium. Apport de phosphore (80 kg P2O5/ha) au semis.",
    "cotton":    "NPK 14-23-14 au semis (200 kg/ha). Urée au stade boutons floraux (100 kg/ha).",
    "sugarcane": "Fumure organique (20 t/ha) + NPK 12-12-17 (500 kg/ha). Fractionnement en 3 apports.",
    "potato":    "Engrais riche en potasse : NPK 10-10-20 (400 kg/ha). Apport d'azote au buttage.",
    "tomato":    "Fertigation NPK 12-6-24 + oligoéléments. Augmenter le potassium à la nouaison.",
    "barley":    "Engrais de fond NPK 15-20-10 (250 kg/ha). Azote complémentaire au tallage.",
    "olive":     "Fumure organique en hiver (5 t/ha). NPK 20-5-10 au printemps (2 kg/arbre).",
    "date":      "Apport organique (10 kg/palmier) + sulfate de potassium (2 kg/palmier) annuellement.",
    "citrus":    "NPK 20-10-10 en 3 fractionnements. Apport de fer chélaté si chlorose observée.",
}

PLANTING_ADVICE = {
    "wheat":     "Semer entre octobre et décembre. Profondeur : 3-5 cm. Densité : 120-180 kg/ha.",
    "rice":      "Repiquage de mars à mai selon la région. Plants de 25-30 jours, 2-3 brins par poquet.",
    "corn":      "Semis de mars à mai. Espacement 75×25 cm. Profondeur 4-5 cm.",
    "maize":     "Semis de mars à mai. Espacement 75×25 cm. Profondeur 4-5 cm.",
    "soybean":   "Semis d'avril à juin. Espacement 40×5 cm. Profondeur 3-4 cm. Inoculation obligatoire.",
    "cotton":    "Semis d'avril à mai. Espacement 80×30 cm. Sol bien réchauffé (>15°C).",
    "sugarcane": "Plantation de mars à mai. Boutures de 3 bourgeons. Espacement 1.5 m entre rangs.",
    "potato":    "Plantation de février à avril. Tubercules germés, profondeur 10-15 cm, espacement 30 cm.",
    "tomato":    "Repiquage de mars à mai. Plants de 4-5 feuilles, espacement 60×40 cm.",
    "barley":    "Semis d'octobre à novembre. Profondeur 3-4 cm. Densité : 100-150 kg/ha.",
    "olive":     "Plantation en automne/hiver. Espacement 6×6 m ou 8×8 m. Trou de 60×60×60 cm.",
    "date":      "Plantation au printemps. Espacement 8×8 m. Rejets de 3-5 ans préférés.",
    "citrus":    "Plantation en automne. Espacement 5×5 m. Porte-greffe adapté au sol.",
}

# Pest and disease prevention advice
PEST_ADVICE = {
    "wheat":     "Surveiller la rouille jaune et l'oïdium. Traitement fongicide préventif au stade montaison. Rotation avec légumineuses recommandée.",
    "rice":      "Attention à la pyriculariose et aux foreurs de tiges. Utiliser des variétés résistantes. Éviter les excès d'azote.",
    "corn":      "Surveiller la pyrale du maïs et la fusariose. Traitement biologique au Bt recommandé. Détruire les résidus après récolte.",
    "maize":     "Surveiller la pyrale du maïs et la fusariose. Traitement biologique au Bt recommandé. Détruire les résidus après récolte.",
    "soybean":   "Attention aux pucerons et à la rouille asiatique. Inspection régulière des feuilles. Traitement insecticide si seuil dépassé.",
    "cotton":    "Surveiller le ver rose et les aleurodes. Pièges à phéromones recommandés. Favoriser les auxiliaires naturels.",
    "sugarcane": "Attention au foreur de tiges et au charbon. Utiliser des boutures saines. Traitement thermique des semences.",
    "potato":    "Surveiller le mildiou et le doryphore. Traitement préventif au cuivre. Buttage régulier pour éviter le verdissement.",
    "tomato":    "Attention au mildiou, à la mineuse et à Tuta absoluta. Pièges à phéromones + filets insect-proof recommandés.",
    "barley":    "Surveiller l'helminthosporiose et les pucerons. Traitement fongicide si conditions humides prolongées.",
    "olive":     "Attention à la mouche de l'olive (Bactrocera oleae). Pièges McPhail + traitement localisé. Taille sanitaire annuelle.",
    "date":      "Surveiller le Boufaroua (acarien) et la pyrale des dattes. Traitement biologique préféré. Ensachage des régimes.",
    "citrus":    "Attention à la mineuse des agrumes, les cochenilles et la gomme. Traitement à l'huile blanche en hiver.",
}

# Soil health and management advice
SOIL_ADVICE = {
    "clay":   "Sol argileux : améliorer le drainage par ajout de matière organique et sable. Éviter le travail du sol en conditions humides.",
    "sandy":  "Sol sableux : enrichir en matière organique (compost, fumier) pour améliorer la rétention d'eau et de nutriments.",
    "loamy":  "Sol limoneux : excellent pour la plupart des cultures. Maintenir le taux de matière organique par des apports réguliers.",
    "silt":   "Sol limoneux-fin : attention à la battance. Pailler le sol et pratiquer le semis direct pour préserver la structure.",
    "peat":   "Sol tourbeux : riche en matière organique mais souvent acide. Chauler si pH < 6. Bon drainage nécessaire.",
    "chalky": "Sol calcaire : risque de chlorose ferrique. Apporter du fer chélaté et de la matière organique acide.",
    "saline": "Sol salin : utiliser des cultures tolérantes au sel. Lessivage par irrigation abondante. Améliorer le drainage.",
}

# Water management advice based on rainfall conditions
WATER_ADVICE = {
    "excess":  "Précipitations excessives : améliorer le drainage. Surélever les planches de culture. Surveiller les maladies fongiques.",
    "optimal": "Précipitations dans la plage optimale. Ajuster l'irrigation complémentaire selon l'évapotranspiration.",
    "deficit": "Déficit hydrique détecté : augmenter la fréquence d'irrigation. Pailler le sol pour réduire l'évaporation de 30-40%.",
}
