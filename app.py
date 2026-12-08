"""
AgriVision XR: AR/VR-Based Smart Agriculture Training and Field Assistance System
--------------------------------------------------------------------------------
Flask full-stack backend serving the responsive WebAR/WebVR frontend and providing
REST APIs for AI-assisted crop disease diagnosis, simulated IoT telemetry & alerts,
training module metadata, and server-side QR code PNG generation.

Deployment ready for Render (`Procfile` / `render.yaml`) and Vercel (`vercel.json`).
"""

import io
import os
from datetime import datetime, timezone
from flask import Flask, jsonify, render_template, request, send_file
from flask_cors import CORS
import qrcode

app = Flask(__name__, static_folder="static", template_folder="templates")
CORS(app)


# ---------------------------------------------------------------------------
# Agronomic Knowledge Base for Crop Disease Diagnosis & Field Presets
# ---------------------------------------------------------------------------
DISEASE_PROFILES = {
    "tomato_early_blight": {
        "id": "tomato_early_blight",
        "crop": "Tomato",
        "condition": "Tomato Early Blight (Alternaria solani)",
        "confidence": 94,
        "severity": "High",
        "organic_treatment": "Neem Oil 1500 ppm + Trichoderma viride foliar spray",
        "organic_dosage": "5 ml Neem Oil + 5 g Trichoderma per Liter of water",
        "chemical_treatment": "Mancozeb 75% WP or Azoxystrobin 23% SC",
        "chemical_dosage": "2.5 g Mancozeb per Liter (or 1 ml Azoxystrobin/L)",
        "steps": [
            "Prune and destroy heavily infected lower yellow-spotted leaves.",
            "Spray Mancozeb (2.5 g/L) or Neem Oil (5 ml/L) uniformly under leaf surfaces.",
            "Avoid overhead sprinkler watering; switch to root-zone drip irrigation."
        ],
        "bbox": {"x": 26, "y": 24, "w": 48, "h": 46},
        "voice_summary": {
            "en": "Tomato Early Blight detected with 94 percent confidence. Remove lower infected leaves and spray Mancozeb at 2.5 grams per liter or Neem Oil at 5 milliliters per liter.",
            "hi": "टमाटर में अगेती झुलसा रोग की 94 प्रतिशत पुष्टि हुई है। नीचे की संक्रमित पत्तियां हटाएं और 2.5 ग्राम मैन्कोज़ेब या 5 मिलीलीटर नीम तेल प्रति लीटर पानी में मिलाकर छिड़काव करें।",
            "kn": "ಟೊಮೇಟೊ ಅರ್ಲಿ ಬ್ಲೈಟ್ ರೋಗವು ಶೇಕಡಾ 94 ರಷ್ಟು ಖಚಿತವಾಗಿದೆ. ಕೆಳಗಿನ ಸೋಂಕಿತ ಎಲೆಗಳನ್ನು ತೆಗೆದು ಪ್ರತಿ ಲೀಟರ್ ನೀರಿಗೆ 2.5 ಗ್ರಾಂ ಮ್ಯಾಂಕೋಜೆಬ್ ಅಥವಾ 5 ಮಿಲಿ ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಿಸಿ."
        }
    },
    "paddy_blast": {
        "id": "paddy_blast",
        "crop": "Paddy (Rice)",
        "condition": "Paddy Leaf Blast (Magnaporthe oryzae)",
        "confidence": 91,
        "severity": "High",
        "organic_treatment": "Pseudomonas fluorescens bio-fungicide foliar spray",
        "organic_dosage": "10 g Pseudomonas fluorescens per Liter of water",
        "chemical_treatment": "Tricyclazole 75% WP systemic fungicide",
        "chemical_dosage": "0.6 g Tricyclazole per Liter of water (300 g/acre)",
        "steps": [
            "Drain excess standing water temporarily to reduce canopy humidity.",
            "Apply Tricyclazole 75% WP at 0.6 g per Liter across affected tillers.",
            "Avoid excessive nitrogen top-dressing until lesions dry out."
        ],
        "bbox": {"x": 22, "y": 20, "w": 54, "h": 50},
        "voice_summary": {
            "en": "Paddy Leaf Blast detected with 91 percent confidence. Apply Tricyclazole at 0.6 grams per liter or Pseudomonas at 10 grams per liter and reduce excess nitrogen.",
            "hi": "धान में पत्ता ब्लास्ट रोग की 91 प्रतिशत पुष्टि हुई है। 0.6 ग्राम ट्राइसाइक्लाज़ोल प्रति लीटर पानी में मिलाकर छिड़काव करें और अतिरिक्त यूरिया रोकें।",
            "kn": "ಭತ್ತದ ಎಲೆ ಬ್ಲಾಸ್ಟ್ ರೋಗವು ಶೇಕಡಾ 91 ರಷ್ಟು ಕಂಡುಬಂದಿದೆ. ಪ್ರತಿ ಲೀಟರ್ ನೀರಿಗೆ 0.6 ಗ್ರಾಂ ಟ್ರೈಸೈಕ್ಲಾಜೋಲ್ ಸಿಂಪಡಿಸಿ ಮತ್ತು ಹೆಚ್ಚುವರಿ ಸಾರಜನಕ ಗೊಬ್ಬರವನ್ನು ನಿಲ್ಲಿಸಿ."
        }
    },
    "cotton_bacterial_blight": {
        "id": "cotton_bacterial_blight",
        "crop": "Cotton",
        "condition": "Cotton Bacterial Blight (Angular Leaf Spot)",
        "confidence": 89,
        "severity": "Moderate-High",
        "organic_treatment": "Copper-enriched Neem soap + Bacillus subtilis spray",
        "organic_dosage": "5 ml Neem-Soap + 5 g Bacillus subtilis per Liter",
        "chemical_treatment": "Copper Oxychloride 50% WP + Streptocycline",
        "chemical_dosage": "2.5 g Copper Oxychloride + 0.1 g Streptocycline per Liter",
        "steps": [
            "Inspect angular water-soaked spots along leaf veins.",
            "Spray Copper Oxychloride (2.5 g/L) + Streptocycline (0.1 g/L) early morning.",
            "Sanitize pruning tools and avoid field entry while foliage is wet."
        ],
        "bbox": {"x": 28, "y": 22, "w": 46, "h": 48},
        "voice_summary": {
            "en": "Cotton Bacterial Blight detected with 89 percent confidence. Spray Copper Oxychloride 2.5 grams plus Streptocycline 0.1 grams per liter of water.",
            "hi": "कपास में जीवाणु झुलसा रोग की 89 प्रतिशत पुष्टि हुई है। प्रति लीटर पानी में 2.5 ग्राम कॉपर ऑक्सीक्लोराइड और 0.1 ग्राम स्ट्रेप्टोसाइक्लिन का छिड़काव करें।",
            "kn": "ಹತ್ತಿ ಬ್ಯಾಕ್ಟೀರಿಯಲ್ ಬ್ಲೈಟ್ ರೋಗವು ಶೇಕಡಾ 89 ರಷ್ಟು ಕಂಡುಬಂದಿದೆ. ಪ್ರತಿ ಲೀಟರ್ ನೀರಿಗೆ 2.5 ಗ್ರಾಂ ಕಾಪರ್ ಆಕ್ಸಿಕ್ಲೋರೈಡ್ ಮತ್ತು 0.1 ಗ್ರಾಂ ಸ್ಟ್ರೆಪ್ಟೋಸೈಕ್ಲಿನ್ ಸಿಂಪಡಿಸಿ."
        }
    },
    "healthy_crop": {
        "id": "healthy_crop",
        "crop": "Healthy Foliage",
        "condition": "Healthy Crop Canopy — No Pathogen Detected",
        "confidence": 96,
        "severity": "None",
        "organic_treatment": "Preventive Seaweed Extract + Panchagavya foliar tonic",
        "organic_dosage": "3 ml Seaweed Extract per Liter every 15 days",
        "chemical_treatment": "No chemical fungicide needed",
        "chemical_dosage": "0 ml/L (Maintain balanced NPK & drip schedule)",
        "steps": [
            "Chlorophyll distribution is uniform with zero necrotic lesions.",
            "Continue scheduled precision drip irrigation and balanced NPK fertigation.",
            "Re-scan weekly using AgriVision XR for early preventive monitoring."
        ],
        "bbox": {"x": 24, "y": 22, "w": 52, "h": 52},
        "voice_summary": {
            "en": "Healthy crop foliage detected with 96 percent confidence. No chemical spray is required. Continue balanced drip irrigation.",
            "hi": "फसल पूरी तरह स्वस्थ है, 96 प्रतिशत विश्वास के साथ कोई रोग नहीं पाया गया। किसी रासायनिक छिड़काव की आवश्यकता नहीं है।",
            "kn": "ಬೆಳೆ ಆರೋಗ್ಯಕರವಾಗಿದೆ ಎಂದು ಶೇಕಡಾ 96 ರಷ್ಟು ಖಚಿತವಾಗಿದೆ. ಯಾವುದೇ ರಾಸಾಯನಿಕ ಸಿಂಪಡಣೆ ಅಗತ್ಯವಿಲ್ಲ. ನಿಯಮಿತ ಹನಿ ನೀರಾವರಿ ಮುಂದುವರಿಸಿ."
        }
    }
}


def evaluate_telemetry_alerts(telemetry):
    """Compute real-time agronomic alerts from current IoT sensor readings."""
    moisture = float(telemetry.get("moisture", 48))
    nitrogen = float(telemetry.get("nitrogen", 68))
    phosphorus = float(telemetry.get("phosphorus", 42))
    potassium = float(telemetry.get("potassium", 55))
    temp = float(telemetry.get("temperature", 28))
    humidity = float(telemetry.get("humidity", 64))
    ph = float(telemetry.get("ph", 6.5))

    alerts = []
    if moisture < 30:
        alerts.append({
            "level": "critical",
            "code": "DROUGHT_STRESS",
            "title": "Low Soil Moisture Alert",
            "message": f"Soil moisture dropped to {moisture:.0f}%. Activate drip irrigation line for 25 mins."
        })
    elif moisture > 80:
        alerts.append({
            "level": "warning",
            "code": "WATERLOGGING",
            "title": "Root Zone Over-Saturation",
            "message": f"Moisture at {moisture:.0f}% increases root rot risk. Pause irrigation & open drainage."
        })

    if humidity >= 78 and 20 <= temp <= 32:
        alerts.append({
            "level": "warning",
            "code": "FUNGAL_RISK",
            "title": "High Fungal Blight Risk",
            "message": f"Humidity ({humidity:.0f}%) & Temp ({temp:.0f}°C) favor Early Blight & Leaf Blast."
        })

    if nitrogen < 40 or phosphorus < 25 or potassium < 35:
        alerts.append({
            "level": "warning",
            "code": "NPK_DEFICIT",
            "title": "NPK Nutrient Deficit",
            "message": f"Low NPK ({nitrogen:.0f}/{phosphorus:.0f}/{potassium:.0f}). Schedule balanced fertigation."
        })

    if ph < 5.5 or ph > 7.8:
        alerts.append({
            "level": "warning",
            "code": "PH_IMBALANCE",
            "title": "Soil pH Outside Optimal Range",
            "message": f"Soil pH is {ph:.1f}. Target 6.0–7.2 for optimal nutrient uptake."
        })

    if not alerts:
        alerts.append({
            "level": "optimal",
            "code": "ALL_OPTIMAL",
            "title": "Optimal Agronomic Zone",
            "message": "Moisture, NPK, microclimate, and pH are all within ideal growth thresholds."
        })

    return alerts


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------
@app.route("/")
def index():
    """Serve the main responsive AgriVision XR single-page web application."""
    return render_template("index.html")


@app.route("/api/health", methods=["GET"])
def health():
    """Health check endpoint for Render/Vercel monitoring."""
    return jsonify({
        "status": "ok",
        "service": "AgriVision XR",
        "timestamp": datetime.now(timezone.utc).isoformat()
    })


@app.route("/api/telemetry", methods=["GET", "POST"])
def telemetry_endpoint():
    """Return baseline IoT telemetry or evaluate submitted sensor values for alerts."""
    if request.method == "POST":
        payload = request.get_json(silent=True) or {}
    else:
        payload = {
            "moisture": 48,
            "nitrogen": 68,
            "phosphorus": 42,
            "potassium": 55,
            "temperature": 28,
            "humidity": 64,
            "ph": 6.5
        }
    alerts = evaluate_telemetry_alerts(payload)
    return jsonify({
        "telemetry": payload,
        "alerts": alerts,
        "timestamp": datetime.now(timezone.utc).isoformat()
    })


@app.route("/api/diagnose", methods=["POST"])
def diagnose_crop():
    """
    Simulated + color-metric-assisted AI crop diagnosis endpoint.
    Supports both the 4 core demo presets, live camera RGB/lesion heuristics,
    and any of the 200+ crop/variety/disease entries passed via `crop_data`.
    """
    data = request.get_json(silent=True) or {}
    sample_id = data.get("sample_id")
    crop_data = data.get("crop_data")
    telemetry = data.get("telemetry", {})
    metrics = data.get("image_metrics", {})

    humidity = float(telemetry.get("humidity", 64))
    moisture = float(telemetry.get("moisture", 48))

    # If user selected one of the 200+ varieties/diseases from the Library
    if isinstance(crop_data, dict) and crop_data.get("name"):
        name = crop_data.get("name", "Crop Specimen")
        local_hi = (crop_data.get("localName") or {}).get("hi", name)
        local_kn = (crop_data.get("localName") or {}).get("kn", name)
        category = crop_data.get("category", "Crop")
        common_dis = crop_data.get("commonDiseases", "General Stress")
        org = crop_data.get("organicTreatment", "Neem Oil 5 ml/L")
        chem = crop_data.get("chemicalDosage", "Mancozeb 2.5 g/L")
        ideal_ph = crop_data.get("idealSoilPH", "6.0–7.2")
        water_req = crop_data.get("waterRequirement", "Medium")
        is_disease_cat = category == "Diseases"

        confidence = 93 if not is_disease_cat else 91
        if humidity >= 75:
            confidence = min(98, confidence + 3)

        condition_label = (
            f"{name} — {common_dis}" if is_disease_cat else f"{name} ({category}) • Watch: {common_dis}"
        )
        profile = {
            "id": crop_data.get("id", "custom_crop"),
            "crop": name,
            "condition": condition_label,
            "confidence": confidence,
            "severity": "High" if is_disease_cat else "Low (Preventive)",
            "organic_treatment": org,
            "organic_dosage": f"Apply {org}",
            "chemical_treatment": f"Recommended Standard Protocol ({common_dis.split(',')[0]})",
            "chemical_dosage": chem,
            "steps": [
                f"Target Soil pH: {ideal_ph} | Water Requirement: {water_req}.",
                f"Organic Protocol: {org}.",
                f"Chemical / Precision Dosage: {chem}."
            ],
            "bbox": {"x": 24, "y": 21, "w": 50, "h": 48},
            "iot_correlation": (
                f"High field humidity ({humidity:.0f}%) elevates pathogen risk for {name}."
                if humidity >= 75
                else f"Current Moisture {moisture:.0f}% & RH {humidity:.0f}% synced with {name} ({water_req})."
            ),
            "voice_summary": {
                "en": f"{name} analyzed with {confidence} percent confidence. Organic treatment: {org}. Chemical dosage: {chem}. Ideal soil pH is {ideal_ph}.",
                "hi": f"{local_hi} की जांच {confidence} प्रतिशत सटीकता से पूरी हुई। जैविक उपचार: {org}। रासायनिक मात्रा: {chem}। आदर्श मिट्टी पीएच {ideal_ph} है।",
                "kn": f"{local_kn} ವಿಶ್ಲೇಷಣೆ ಶೇಕಡಾ {confidence} ರಷ್ಟು ಖಚಿತವಾಗಿದೆ. ಸಾವಯವ ಚಿಕಿತ್ಸೆ: {org}. ರಾಸಾಯನಿಕ ಪ್ರಮಾಣ: {chem}. ಸೂಕ್ತ ಮಣ್ಣಿನ ಪಿಎಚ್ {ideal_ph} ಆಗಿದೆ."
            },
            "alerts": evaluate_telemetry_alerts(telemetry)
        }
        return jsonify(profile)

    # If a live camera scan sent RGB/yellowing heuristics without an explicit sample_id:
    if not sample_id or sample_id == "camera_live":
        brown_ratio = float(metrics.get("brown_ratio", 0.18))
        green_ratio = float(metrics.get("green_ratio", 0.42))
        yellow_ratio = float(metrics.get("yellow_ratio", 0.14))

        if brown_ratio > 0.16 or yellow_ratio > 0.18:
            sample_id = "paddy_blast" if humidity > 75 else "tomato_early_blight"
        elif green_ratio > 0.48 and brown_ratio < 0.08:
            sample_id = "healthy_crop"
        else:
            sample_id = "cotton_bacterial_blight" if brown_ratio > 0.1 else "tomato_early_blight"

    profile = dict(DISEASE_PROFILES.get(sample_id, DISEASE_PROFILES["tomato_early_blight"]))

    # Adjust confidence slightly based on live IoT environmental correlation
    confidence = profile["confidence"]
    iot_note = "Environmental telemetry is within normal baseline."

    if profile["id"] in ("tomato_early_blight", "paddy_blast") and humidity >= 75:
        confidence = min(98, confidence + 3)
        iot_note = f"High field humidity ({humidity:.0f}%) strongly correlates with fungal spore spread."
    elif profile["id"] == "cotton_bacterial_blight" and moisture > 72:
        confidence = min(97, confidence + 2)
        iot_note = f"Elevated moisture ({moisture:.0f}%) increases bacterial leaf splash transmission."
    elif profile["id"] == "healthy_crop" and moisture < 30:
        iot_note = f"Foliage looks healthy, but low soil moisture ({moisture:.0f}%) requires irrigation soon."

    profile["confidence"] = confidence
    profile["iot_correlation"] = iot_note
    profile["alerts"] = evaluate_telemetry_alerts(telemetry)
    return jsonify(profile)


@app.route("/api/qr", methods=["GET"])
def generate_qr():
    """
    Server-side QR code PNG generator endpoint.
    Serves as both a high-resolution PNG download source and an offline-safe fallback
    for the client-side qrcode.js widget.
    """
    target_url = request.args.get("url", "").strip()
    if not target_url:
        target_url = request.host_url

    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=10,
        border=3,
    )
    qr.add_data(target_url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#064e3b", back_color="#ffffff")

    buf = io.BytesIO()
    img.save(buf, format="PNG")
    buf.seek(0)
    return send_file(buf, mimetype="image/png", download_name="agrivision-xr-qr.png")


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    debug_mode = os.environ.get("FLASK_DEBUG", "0") == "1"
    app.run(host="0.0.0.0", port=port, debug=debug_mode)
