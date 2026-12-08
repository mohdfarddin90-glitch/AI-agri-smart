/**
 * crops_database.js — Comprehensive 200+ Indian Crop, Leaf, Fruit, Vegetable,
 * Rice Variety & Leaf Disease Database for AgriVision XR (3D VR + WebAR HUD).
 *
 * Categories (40 distinct entries each = 200 total):
 *  1. Rice & Grains (40)
 *  2. Vegetables (40)
 *  3. Fruits (40)
 *  4. Leaves & Cash Crops (40)
 *  5. Diseases (40)
 */

(function () {
  function slugify(str) {
    return str
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '');
  }

  function makeEntry(category, tuple) {
    const [
      name,
      hi,
      kn,
      leafShape,
      healthyColor,
      commonDiseases,
      organicTreatment,
      chemicalDosage,
      idealSoilPH,
      waterRequirement,
      fruitType,
      fruitColor,
      lesionType
    ] = tuple;

    return {
      id: `${slugify(category)}_${slugify(name)}`,
      name,
      localName: { hi, kn },
      category,
      leafShape,
      healthyColor,
      commonDiseases,
      organicTreatment,
      chemicalDosage,
      idealSoilPH,
      waterRequirement,
      proceduralLeafConfig: {
        leafShape,
        baseColor: healthyColor,
        tipColor: lesionType === 'chlorosis' ? '#d9f99d' : '#65a30d',
        veinColor: '#bbf7d0',
        fruitType: fruitType || 'none',
        fruitColor: fruitColor || '#d4b24c',
        lesionType: lesionType || 'none'
      }
    };
  }

  // -------------------------------------------------------------------------
  // 1. RICE & GRAINS (40 Varieties)
  // -------------------------------------------------------------------------
  const RICE_AND_GRAINS_RAW = [
    ['Basmati 370', 'बासमती 370', 'ಬಾಸ್ಮತಿ 370', 'blade', '#2f6e24', 'Rice Blast, Bacterial Blight', 'Pseudomonas fluorescens 10 g/L', 'Tricyclazole 75% WP (0.6 g/L)', '5.5–6.8', 'High (1200 mm)', 'panicle', '#e2c15a', 'none'],
    ['Sona Masoori', 'सोना मसूरी', 'ಸೋನಾ ಮಸೂರಿ', 'blade', '#367527', 'Leaf Blast, Brown Spot', 'Neem Cake + Trichoderma 5 g/L', 'Azoxystrobin 23% SC (1 ml/L)', '5.8–7.0', 'Medium-High (1000 mm)', 'panicle', '#dfb94e', 'none'],
    ['IR-64 Paddy', 'आईआर-64 धान', 'ಐಆರ್-64 ಭತ್ತ', 'blade', '#2b6a1e', 'Sheath Blight, Stem Borer', 'Beauveria bassiana 5 g/L', 'Hexaconazole 5% EC (2 ml/L)', '5.5–7.0', 'High (1150 mm)', 'panicle', '#d6b44b', 'none'],
    ['Ponni Rice', 'पोन्नी चावल', 'ಪೊನ್ನಿ ಅಕ್ಕಿ', 'blade', '#347429', 'Tungro Virus, Leaf Folder', 'Neem Oil 1500 ppm (5 ml/L)', 'Imidacloprid 17.8% SL (0.5 ml/L)', '5.8–7.2', 'High (1100 mm)', 'panicle', '#e0be53', 'none'],
    ['Swarna (MTU 7029)', 'स्वर्णा धान', 'ಸ್ವರ್ಣ ಭತ್ತ', 'blade', '#29631d', 'Bacterial Leaf Blight, Blast', 'Cow-dung Slurry + Pseudomonas 10 g/L', 'Copper Oxychloride 2.5 g/L + Streptocycline 0.1 g/L', '5.5–6.8', 'High (1250 mm)', 'panicle', '#d8b448', 'none'],
    ['Samba Mahsuri (BPT 5204)', 'सांबा महसूरी', 'ಸಾಂಬಾ ಮಹ್ಸೂರಿ', 'blade', '#337224', 'Neck Blast, BPH Hopper', 'Neem Seed Kernel Extract 5%', 'Tricyclazole 0.6 g/L + Buprofezin 1.5 ml/L', '5.8–7.0', 'High (1100 mm)', 'panicle', '#e5c762', 'none'],
    ['Jyoti Red Rice', 'ज्योति लाल धान', 'ಜ್ಯೋತಿ ಕೆಂಪು ಭತ್ತ', 'blade', '#2d6822', 'Brown Spot, Sheath Rot', 'Trichoderma viride 5 g/L', 'Mancozeb 75% WP (2.5 g/L)', '5.2–6.5', 'High (1200 mm)', 'panicle', '#c78946', 'none'],
    ['Jaya Paddy', 'जया धान', 'ಜಯ ಭತ್ತ', 'blade', '#306d24', 'Sheath Blight, Gall Midge', 'Panchagavya 3% Foliar', 'Validamycin 3% L (2 ml/L)', '5.5–7.0', 'High (1150 mm)', 'panicle', '#d9b850', 'none'],
    ['Kalanamak Rice', 'काला नमक चावल', 'ಕಾಲಾನಮಕ್ ಅಕ್ಕಿ', 'blade', '#285e1e', 'False Smut, Blast', 'Trichoderma + Neem Oil 4 ml/L', 'Propiconazole 25% EC (1 ml/L)', '6.0–7.5', 'Medium-High (1050 mm)', 'panicle', '#473e34', 'none'],
    ['Gobindobhog Rice', 'गोबिंदोभोग चावल', 'ಗೋಬಿಂದೋಭೋಗ್ ಅಕ್ಕಿ', 'blade', '#3a7a29', 'Leaf Blast, Stem Borer', 'Pseudomonas fluorescens 10 g/L', 'Carbendazim 50% WP (1 g/L)', '5.5–6.8', 'Medium-High (1000 mm)', 'panicle', '#ead075', 'none'],
    ['Ambemohar Rice', 'आंबेमोहर चावल', 'ಅಂಬೆಮೊಹರ್ ಅಕ್ಕಿ', 'blade', '#347528', 'Blast, Brown Spot', 'Jeevamrut + Neem Oil 5 ml/L', 'Tricyclazole 0.6 g/L', '5.8–6.8', 'Medium (950 mm)', 'panicle', '#e4c96c', 'none'],
    ['Indrayani Rice', 'इंद्रायणी चावल', 'ಇಂದ್ರಾಯಣಿ ಅಕ್ಕಿ', 'blade', '#2e6f22', 'Sheath Blight, Leaf Folder', 'Bacillus subtilis 5 g/L', 'Azoxystrobin 1 ml/L', '5.8–7.0', 'High (1150 mm)', 'panicle', '#dec05a', 'none'],
    ['Navara Medicinal Rice', 'नवारा धान', 'ನವರ ಔಷಧೀಯ ಭತ್ತ', 'blade', '#2c6420', 'Brown Spot, Grain Discoloration', 'Pseudomonas 10 g/L + Panchagavya', 'Mancozeb 2 g/L (only severe)', '5.2–6.4', 'Medium (900 mm)', 'panicle', '#b77942', 'none'],
    ['Black Kavuni Rice', 'काला कवुनी चावल', 'ಕಪ್ಪು ಕವುನಿ ಅಕ್ಕಿ', 'blade', '#24521c', 'Leaf Blast, Stem Borer', 'Neem Cake Basal + Trichoderma', 'Tricyclazole 0.6 g/L', '5.5–6.8', 'Medium-High (1000 mm)', 'panicle', '#3b2e3a', 'none'],
    ['Red Matta (Palakkadan)', 'पलक्कड़ लाल मट्टा', 'ಪಾಲಕ್ಕಾಡ್ ಕೆಂಪು ಮಟ್ಟಾ', 'blade', '#2f6a22', 'Sheath Blight, BPH', 'Cow Urine + Neem Emulsion 5 ml/L', 'Hexaconazole 2 ml/L', '5.2–6.5', 'High (1250 mm)', 'panicle', '#b56e3d', 'none'],
    ['Pusa Basmati 1121', 'पूसा बासमती 1121', 'ಪೂಸಾ ಬಾಸ್ಮತಿ 1121', 'blade', '#377a28', 'Bakanae, Neck Blast', 'Trichoderma Seed Treatment 10 g/kg', 'Carbendazim 1 g/L + Tricyclazole 0.6 g/L', '6.0–7.5', 'Medium-High (1050 mm)', 'panicle', '#e9ce6b', 'none'],
    ['Sharbati Wheat', 'शरबती गेहूं', 'ಶರಬತಿ ಗೋಧಿ', 'blade', '#3f7d2b', 'Yellow Rust, Loose Smut', 'Trichoderma harzianum 5 g/L', 'Propiconazole 25% EC (1 ml/L)', '6.0–7.5', 'Medium (450 mm)', 'panicle', '#d9b24c', 'none'],
    ['Durum Wheat (Kathia)', 'कठिया ड्यूरम गेहूं', 'ಡ್ಯುರಮ್ ಗೋಧಿ', 'blade', '#44822e', 'Brown Rust, Aphids', 'Neem Oil 3 ml/L', 'Tebuconazole 1 ml/L', '6.2–7.8', 'Low-Medium (400 mm)', 'panicle', '#cfa23a', 'none'],
    ['HD-2967 Wheat', 'एचडी-2967 गेहूं', 'ಎಚ್‌ಡಿ-2967 ಗೋಧಿ', 'blade', '#3b7927', 'Stripe Rust, Karnal Bunt', 'Pseudomonas 5 g/L', 'Propiconazole 1 ml/L', '6.0–7.5', 'Medium (480 mm)', 'panicle', '#dcba52', 'none'],
    ['Khapli Emmer Wheat', 'खपली गेहूं', 'ಖಪ್ಲಿ ಗೋಧಿ', 'blade', '#3e7729', 'Powdery Mildew', 'Wettable Sulphur 2 g/L', 'Sulphur 80% WP (2 g/L)', '6.0–7.8', 'Low (350 mm)', 'panicle', '#d0a744', 'none'],
    ['Bajra (Pearl Millet)', 'बाजरा', 'ಸಜ್ಜೆ (ಬಾಜ್ರಾ)', 'blade', '#366b28', 'Downy Mildew, Ergot', 'Trichoderma Seed Coat + Neem Spray', 'Metalaxyl-M + Mancozeb 2 g/L', '6.0–8.0', 'Low (300 mm)', 'panicle', '#9e976a', 'none'],
    ['Jowar (Sorghum)', 'ज्वार', 'ಜೋಳ', 'blade', '#2f6c25', 'Grain Mold, Shoot Fly', 'Neem Seed Extract 5%', 'Mancozeb 2.5 g/L', '5.8–7.8', 'Low-Medium (400 mm)', 'panicle', '#cbb87b', 'none'],
    ['Ragi (Finger Millet)', 'रागी (मडुआ)', 'ರಾಗಿ', 'blade', '#2d6824', 'Finger Blast, Leaf Spot', 'Pseudomonas fluorescens 10 g/L', 'Edifenphos 1 ml/L or Tricyclazole 0.6 g/L', '5.0–7.5', 'Low (350 mm)', 'panicle', '#8b5e34', 'none'],
    ['Foxtail Millet (Kangni)', 'कंगनी (काकुन)', 'ನವಣೆ', 'blade', '#3c7a2a', 'Rust, Downy Mildew', 'Buttermilk + Neem Oil 4 ml/L', 'Mancozeb 2 g/L', '5.5–7.5', 'Low (300 mm)', 'panicle', '#d6ae45', 'none'],
    ['Little Millet (Kutki)', 'कुटकी', 'ಸಾಮೆ', 'blade', '#377326', 'Grain Smut, Shoot Fly', 'Trichoderma Seed Treatment', 'Carboxin 2 g/kg seed', '5.5–7.2', 'Low (280 mm)', 'panicle', '#bcae75', 'none'],
    ['Kodo Millet', 'कोदो बाजरा', 'ಹಾರಕ', 'blade', '#346d25', 'Head Smut, Rust', 'Wood Ash + Neem Leaf Extract', 'Propiconazole 1 ml/L', '5.2–7.0', 'Low (260 mm)', 'panicle', '#9c7d4b', 'none'],
    ['Barnyard Millet (Sanwa)', 'सांवा', 'ಊದಲು', 'blade', '#3b762a', 'Leaf Spot, Smut', 'Trichoderma viride 5 g/L', 'Mancozeb 2 g/L', '5.5–7.5', 'Low (300 mm)', 'panicle', '#b5a874', 'none'],
    ['Proso Millet (Cheena)', 'चीना बाजरा', 'ಬರಗು', 'blade', '#407b2e', 'Head Smut', 'Neem Cake Soil Application', 'Carbendazim 1 g/L', '5.8–7.5', 'Low (280 mm)', 'panicle', '#d8c273', 'none'],
    ['Yellow Dent Maize', 'पीला मक्का', 'ಮೆಕ್ಕೆಜೋಳ', 'blade', '#2b7322', 'Turcicum Leaf Blight, Fall Armyworm', 'Metarhizium + Neem 1500 ppm (5 ml/L)', 'Emamectin Benzoate 0.4 g/L', '5.8–7.2', 'Medium (550 mm)', 'panicle', '#eab308', 'none'],
    ['Sweet Corn Hybrid', 'स्वीट कॉर्न', 'ಸ್ವೀಟ್ ಕಾರ್ನ್', 'blade', '#327b27', 'Maydis Leaf Blight, Aphids', 'Neem Oil 5 ml/L + Sticky Traps', 'Azoxystrobin 1 ml/L', '6.0–7.0', 'Medium (600 mm)', 'panicle', '#facc15', 'none'],
    ['Baby Corn', 'बेबी कॉर्न', 'ಬೇಬಿ ಕಾರ್ನ್', 'blade', '#37822b', 'Stem Borer, Downy Mildew', 'Trichogramma Egg Cards', 'Chlorantraniliprole 0.3 ml/L', '5.8–7.2', 'Medium (550 mm)', 'panicle', '#fde047', 'none'],
    ['Six-Row Barley (Jau)', 'जौ', 'ಜವೆ (ಬಾರ್ಲಿ)', 'blade', '#458030', 'Stripe Disease, Aphids', 'Garlic-Chilli Extract 5%', 'Propiconazole 1 ml/L', '6.0–8.2', 'Low (320 mm)', 'panicle', '#d6b65a', 'none'],
    ['Oats (Jai Fodder)', 'जई चारा', 'ಓಟ್ಸ್', 'blade', '#3c7e2c', 'Crown Rust, Leaf Blotch', 'Seaweed Extract + Neem 3 ml/L', 'Mancozeb 2 g/L', '5.5–7.0', 'Medium (450 mm)', 'panicle', '#cbb86e', 'none'],
    ['Rajma (Kidney Bean)', 'राजमा', 'ರಾಜ್ಮಾ', 'broad', '#2a6f25', 'Anthracnose, Mosaic Virus', 'Trichoderma 5 g/L + Neem Oil', 'Carbendazim 1 g/L', '6.0–7.0', 'Medium (450 mm)', 'none', '#991b1b', 'none'],
    ['Toor Dal (Pigeon Pea)', 'अरहर (तूर दाल)', 'ತೊಗರಿ ಬೇಳೆ', 'lance', '#2f6d24', 'Fusarium Wilt, Pod Borer', 'Trichoderma Soil Drench + HaNPV', 'Indoxacarb 1 ml/L', '5.8–7.5', 'Low-Medium (400 mm)', 'none', '#84cc16', 'none'],
    ['Moong (Green Gram)', 'मूंग दाल', 'ಹೆಸರು ಕಾಳು', 'broad', '#337a29', 'Yellow Mosaic, Powdery Mildew', 'Yellow Sticky Traps + Neem 5 ml/L', 'Wettable Sulphur 2.5 g/L', '6.0–7.5', 'Low (320 mm)', 'none', '#4d7c0f', 'none'],
    ['Urad (Black Gram)', 'उड़द दाल', 'ಉದ್ದಿನ ಕಾಳು', 'broad', '#2e7124', 'Leaf Crinkle, Powdery Mildew', 'Neem Oil 5 ml/L', 'Imidacloprid 0.4 ml/L', '6.0–7.5', 'Low-Medium (350 mm)', 'none', '#3f6212', 'none'],
    ['Chana (Bengal Gram)', 'चना', 'ಕಡಲೆ ಕಾಳು', 'compound', '#35742c', 'Ascochyta Blight, Pod Borer', 'Beauveria bassiana 5 g/L', 'Chlorantraniliprole 0.3 ml/L', '6.0–7.8', 'Low (280 mm)', 'none', '#a16207', 'none'],
    ['Masoor (Red Lentil)', 'मसूर दाल', 'ಮಸೂರ್ ಬೇಳೆ', 'compound', '#39782e', 'Rust, Stemphylium Blight', 'Trichoderma viride 5 g/L', 'Mancozeb 2.5 g/L', '6.0–7.5', 'Low (260 mm)', 'none', '#ea580c', 'none'],
    ['Amaranth Grain (Rajgira)', 'राजगीरा', 'ರಾಜಗಿರಿ', 'broad', '#3d7f2a', 'Damping Off, Leaf Webbing', 'Neem Cake + Trichoderma', 'Copper Oxychloride 2.5 g/L', '5.5–7.5', 'Low (300 mm)', 'panicle', '#dc2626', 'none']
  ];

  // -------------------------------------------------------------------------
  // 2. VEGETABLES (40 Varieties)
  // -------------------------------------------------------------------------
  const VEGETABLES_RAW = [
    ['Roma Tomato', 'रोमा टमाटर', 'ರೋಮಾ ಟೊಮೇಟೊ', 'compound', '#266b22', 'Early Blight, Fruit Borer', 'Neem Oil 5 ml/L + Trichoderma', 'Mancozeb 2.5 g/L', '6.0–6.8', 'Medium (600 mm)', 'tomato', '#dc2626', 'none'],
    ['Cherry Tomato', 'चेरी टमाटर', 'ಚೆರಿ ಟೊಮೇಟೊ', 'compound', '#2a7225', 'Late Blight, Whitefly', 'Yellow Sticky Traps + Neem 4 ml/L', 'Azoxystrobin 1 ml/L', '6.0–6.8', 'Medium (550 mm)', 'tomato', '#ef4444', 'none'],
    ['Arka Rakshak Hybrid Tomato', 'अर्का रक्षक टमाटर', 'ಅರ್ಕಾ ರಕ್ಷಕ್ ಟೊಮೇಟೊ', 'compound', '#246620', 'Bacterial Wilt, Leaf Curl', 'Pseudomonas Soil Drench 10 g/L', 'Imidacloprid 0.4 ml/L', '6.0–7.0', 'Medium (620 mm)', 'tomato', '#b91c1c', 'none'],
    ['Purple Round Brinjal', 'गोल बैंगन', 'ಗುಂಡು ಬದನೆಕಾಯಿ', 'broad', '#276124', 'Shoot & Fruit Borer, Little Leaf', 'Pheromone Traps + Neem 5 ml/L', 'Spinosad 0.3 ml/L', '5.8–6.8', 'Medium (550 mm)', 'brinjal', '#6b21a8', 'none'],
    ['Green Long Brinjal', 'हरा लंबा बैंगन', 'ಹಸಿರು ಉದ್ದ ಬದನೆಕಾಯಿ', 'broad', '#2e6b27', 'Phomopsis Blight, Epilachna Beetle', 'Trichoderma 5 g/L', 'Copper Oxychloride 2.5 g/L', '5.8–6.8', 'Medium (550 mm)', 'brinjal', '#65a30d', 'none'],
    ['Kufri Jyoti Potato', 'कुफरी ज्योति आलू', 'ಆಲೂಗಡ್ಡೆ', 'compound', '#2a6f23', 'Late Blight, Early Blight', 'Bordeaux Mixture 1%', 'Cymoxanil + Mancozeb 2.5 g/L', '5.2–6.4', 'Medium (500 mm)', 'none', '#ca8a04', 'none'],
    ['Red Nashik Onion', 'नासिक लाल प्याज', 'ಕೆಂಪು ಈರುಳ್ಳಿ', 'blade', '#2e7d32', 'Purple Blotch, Thrips', 'Blue Sticky Traps + Neem 5 ml/L', 'Mancozeb 2.5 g/L + Fipronil 1.5 ml/L', '6.0–7.0', 'Medium (450 mm)', 'none', '#9f1239', 'none'],
    ['White Onion', 'सफेद प्याज', 'ಬಿಳಿ ಈರುಳ್ಳಿ', 'blade', '#358538', 'Stemphylium Blight, Thrips', 'Trichoderma + Garlic Extract', 'Tebuconazole 1 ml/L', '6.0–7.2', 'Medium (450 mm)', 'none', '#f1f5f9', 'none'],
    ['Guntur Sannam Chilli', 'गुंटूर मिर्च', 'ಗುಂಟೂರು ಮೆಣಸಿನಕಾಯಿ', 'lance', '#236820', 'Dieback, Thrips, Mite', 'Neem Oil 5 ml/L + Sulphur 2 g/L', 'Spiromesifen 0.8 ml/L', '6.0–7.0', 'Medium (500 mm)', 'chilli', '#dc2626', 'none'],
    ['Byadagi Chilli', 'ब्याडगी मिर्च', 'ಬ್ಯಾಡಗಿ ಮೆಣಸಿನಕಾಯಿ', 'lance', '#286e24', 'Anthracnose, Leaf Curl', 'Pseudomonas 10 g/L + Neem', 'Azoxystrobin 1 ml/L', '6.0–7.0', 'Medium (500 mm)', 'chilli', '#b91c1c', 'none'],
    ['Green Pusa Jwala Chilli', 'हरी ज्वाला मिर्च', 'ಹಸಿರು ಮೆಣಸಿನಕಾಯಿ', 'lance', '#2e7828', 'Powdery Mildew, Aphids', 'Wettable Sulphur 2.5 g/L', 'Imidacloprid 0.5 ml/L', '6.0–7.0', 'Medium (480 mm)', 'chilli', '#16a34a', 'none'],
    ['Okra (Arka Anamika Bhindi)', 'भिंडी', 'ಬೆಂಡೆಕಾಯಿ', 'lobed', '#2b7024', 'Yellow Vein Mosaic, Fruit Borer', 'Neem Oil 5 ml/L + Sticky Traps', 'Thiamethoxam 0.4 g/L', '6.0–7.0', 'Medium (450 mm)', 'chilli', '#4d7c0f', 'none'],
    ['Snowball Cauliflower', 'फूलगोभी', 'ಹೂಕೋಸು', 'broad', '#2f7245', 'Black Rot, Diamondback Moth', 'Bt (Bacillus thuringiensis) 2 g/L', 'Spinosad 0.3 ml/L', '6.0–7.0', 'Medium (500 mm)', 'none', '#fef3c7', 'none'],
    ['Golden Acre Cabbage', 'पत्तागोभी', 'ಎಲೆಕೋಸು', 'broad', '#2d7648', 'Clubroot, Diamondback Moth', 'Trichoderma + Bt Spray 2 g/L', 'Chlorantraniliprole 0.3 ml/L', '6.0–7.2', 'Medium (480 mm)', 'none', '#bef264', 'none'],
    ['Desi Spinach (Palak)', 'पालक', 'ಪಾಲಕ್ ಸೊಪ್ಪು', 'broad', '#1f6e27', 'Cercospora Leaf Spot, Aphids', 'Neem Soap 5 ml/L', 'Copper Oxychloride 2 g/L', '6.0–7.2', 'Medium (380 mm)', 'none', '#15803d', 'none'],
    ['Kasuri Fenugreek (Methi)', 'मेथी', 'ಮೆಂತ್ಯ ಸೊಪ್ಪು', 'compound', '#2c7a2c', 'Powdery Mildew, Root Rot', 'Trichoderma Soil Mix', 'Wettable Sulphur 2 g/L', '6.0–7.2', 'Low-Medium (300 mm)', 'none', '#65a30d', 'none'],
    ['Bitter Gourd (Karela)', 'करेला', 'ಹಾಗಲಕಾಯಿ', 'lobed', '#276f24', 'Downy Mildew, Fruit Fly', 'Cue-Lure Traps + Neem 5 ml/L', 'Metalaxyl + Mancozeb 2 g/L', '6.0–7.0', 'Medium (500 mm)', 'chilli', '#15803d', 'none'],
    ['Bottle Gourd (Lauki)', 'लौकी', 'ಸೋರೆಕಾಯಿ', 'lobed', '#2c7527', 'Powdery Mildew, Red Pumpkin Beetle', 'Buttermilk Spray 10% + Neem', 'Carbendazim 1 g/L', '6.0–7.2', 'Medium (520 mm)', 'chilli', '#84cc16', 'none'],
    ['Ridge Gourd (Turai)', 'तोरी (तुरई)', 'ಹೀರೆಕಾಯಿ', 'lobed', '#2a7025', 'Downy Mildew, Leaf Miner', 'Neem Oil 5 ml/L', 'Mancozeb 2.5 g/L', '6.0–7.0', 'Medium (480 mm)', 'chilli', '#4d7c0f', 'none'],
    ['Desi Pumpkin (Kaddu)', 'कद्दू', 'ಕುಂಬಳಕಾಯಿ', 'lobed', '#266822', 'Mosaic Virus, Powdery Mildew', 'Sticky Traps + Sulphur 2 g/L', 'Azoxystrobin 1 ml/L', '6.0–7.0', 'Medium (500 mm)', 'tomato', '#ea580c', 'none'],
    ['Green Cucumber (Kheera)', 'खीरा', 'ಸೌತೆಕಾಯಿ', 'lobed', '#2f7a29', 'Angular Leaf Spot, Downy Mildew', 'Pseudomonas 10 g/L', 'Copper Oxychloride 2.5 g/L', '6.0–7.0', 'Medium (480 mm)', 'chilli', '#22c55e', 'none'],
    ['Nantes Carrot', 'गाजर', 'ಕ್ಯಾರೆಟ್', 'compound', '#2b7727', 'Alternaria Leaf Blight', 'Trichoderma 5 g/L', 'Mancozeb 2 g/L', '6.0–6.8', 'Medium (420 mm)', 'none', '#f97316', 'none'],
    ['Pusa Chetki Radish', 'मूली', 'ಮೂಲಂಗಿ', 'broad', '#307c29', 'White Rust, Mustard Sawfly', 'Neem Seed Extract 5%', 'Metalaxyl-M 2 g/L', '6.0–7.0', 'Low-Medium (350 mm)', 'none', '#f8fafc', 'none'],
    ['Crimson Beetroot', 'चुकंदर', 'ಬೀಟ್‌ರೂಟ್', 'broad', '#25672a', 'Cercospora Leaf Spot, Boron Deficit', 'Borax 1 g/L + Trichoderma', 'Mancozeb 2 g/L', '6.2–7.5', 'Medium (400 mm)', 'none', '#9f1239', 'none'],
    ['Green Bell Capsicum', 'शिमला मिर्च', 'ದೊಣ್ಣೆ ಮೆಣಸಿನಕಾಯಿ', 'lance', '#246c22', 'Anthracnose, Thrips, Mites', 'Neem Oil 5 ml/L + Sticky Traps', 'Spiromesifen 0.8 ml/L', '6.0–6.8', 'Medium (550 mm)', 'tomato', '#16a34a', 'none'],
    ['Red Bell Pepper', 'लाल शिमला मिर्च', 'ಕೆಂಪು ದೊಣ್ಣೆ ಮೆಣಸಿನಕಾಯಿ', 'lance', '#246b22', 'Phytophthora Blight, Thrips', 'Trichoderma Root Drench', 'Metalaxyl 2 g/L', '6.0–6.8', 'Medium (550 mm)', 'tomato', '#dc2626', 'none'],
    ['French Beans (Bush)', 'फ्रेंच बीन्स', 'ಹುರುಳಿಕಾಯಿ', 'broad', '#2e7628', 'Bean Rust, Pod Borer', 'Wettable Sulphur 2 g/L', 'Propiconazole 1 ml/L', '6.0–6.8', 'Medium (400 mm)', 'chilli', '#4d7c0f', 'none'],
    ['Cluster Beans (Guar)', 'ग्वार फली', 'ಗೋರಿಕಾಯಿ', 'broad', '#34742b', 'Bacterial Blight, Powdery Mildew', 'Pseudomonas 10 g/L', 'Streptocycline 0.1 g/L', '6.5–8.0', 'Low (300 mm)', 'chilli', '#65a30d', 'none'],
    ['Drumstick (Moringa PKM-1)', 'सहजन (मुनगा)', 'ನುಗ್ಗೆಕಾಯಿ', 'compound', '#2b7328', 'Hairy Caterpillar, Pod Fly', 'Neem Oil 5 ml/L + Light Traps', 'Emamectin Benzoate 0.4 g/L', '6.0–7.5', 'Low-Medium (400 mm)', 'chilli', '#4d7c0f', 'none'],
    ['Sponge Gourd (Gilki)', 'गिलकी', 'ತುಪ್ಪದ ಹೀರೆಕಾಯಿ', 'lobed', '#2b7325', 'Downy Mildew, Fruit Fly', 'Pheromone Traps + Neem', 'Mancozeb 2 g/L', '6.0–7.0', 'Medium (480 mm)', 'chilli', '#65a30d', 'none'],
    ['Pointed Gourd (Parwal)', 'परवल', 'ತೊಂಡೆಕಾಯಿ', 'lobed', '#276c23', 'Vine Rot, Fruit Fly', 'Trichoderma Soil Drench', 'Copper Oxychloride 2.5 g/L', '6.0–7.0', 'Medium (500 mm)', 'chilli', '#22c55e', 'none'],
    ['Ivy Gourd (Tindora)', 'कुंदरू', 'ತೊಂಡೆಕಾಯಿ (ಐವಿ)', 'lobed', '#256e24', 'Powdery Mildew, Aphids', 'Wettable Sulphur 2 g/L', 'Imidacloprid 0.4 ml/L', '6.0–7.2', 'Medium (450 mm)', 'chilli', '#16a34a', 'none'],
    ['Snake Gourd (Chichinda)', 'चिचिंडा', 'ಪಡವಲಕಾಯಿ', 'lobed', '#2c7226', 'Downy Mildew, Caterpillar', 'Neem Emulsion 5 ml/L', 'Mancozeb 2.5 g/L', '6.0–7.0', 'Medium (500 mm)', 'chilli', '#84cc16', 'none'],
    ['Ash Gourd (Petha)', 'पेठा (सफेद कद्दू)', 'ಬೂದು ಕುಂಬಳಕಾಯಿ', 'lobed', '#296d24', 'Powdery Mildew, Beetles', 'Wood Ash + Neem 5 ml/L', 'Carbendazim 1 g/L', '6.0–7.2', 'Medium (480 mm)', 'tomato', '#cbd5e1', 'none'],
    ['Garden Pea (Arkel Matar)', 'मटर', 'ಬಟಾಣಿ', 'compound', '#347d32', 'Powdery Mildew, Rust', 'Wettable Sulphur 2.5 g/L', 'Dinocap 1 ml/L', '6.0–7.2', 'Low-Medium (350 mm)', 'chilli', '#22c55e', 'none'],
    ['Sweet Potato', 'शकरकंद', 'ಗೆಣಸು', 'lobed', '#2b7426', 'Weevil, Leaf Spot', 'Beauveria bassiana 5 g/L', 'Mancozeb 2 g/L', '5.5–6.8', 'Low-Medium (400 mm)', 'none', '#be123c', 'none'],
    ['Elephant Foot Yam (Suran)', 'सूरन (जिमीकंद)', 'ಸುವರ್ಣಗಡ್ಡೆ', 'lobed', '#246620', 'Collar Rot, Leaf Blight', 'Trichoderma Corm Dip', 'Mancozeb 2.5 g/L', '5.8–6.8', 'Medium-High (750 mm)', 'none', '#78350f', 'none'],
    ['Colocasia (Arbi)', 'अरबी पत्ते', 'ಕೆಸುವಿನ ಎಲೆ', 'broad', '#21692a', 'Phytophthora Leaf Blight', 'Pseudomonas 10 g/L', 'Metalaxyl + Mancozeb 2.5 g/L', '5.8–6.8', 'High (900 mm)', 'none', '#57534e', 'none'],
    ['Turnip (Shalgam)', 'शलजम', 'ನವಿಲುಕೋಸು', 'broad', '#2d7529', 'White Rust, Aphids', 'Neem Oil 4 ml/L', 'Mancozeb 2 g/L', '6.0–7.0', 'Medium (360 mm)', 'none', '#a855f7', 'none'],
    ['Knol-Khol (Kohlrabi)', 'गांठ गोभी', 'ನವಿಲುಕೋಸು (ಗಂಟು)', 'broad', '#2b733e', 'Black Rot, Cutworm', 'Trichoderma + Bt Spray', 'Spinosad 0.3 ml/L', '6.0–7.0', 'Medium (420 mm)', 'none', '#84cc16', 'none']
  ];

  // -------------------------------------------------------------------------
  // 3. FRUITS & ORCHARDS (40 Varieties)
  // -------------------------------------------------------------------------
  const FRUITS_RAW = [
    ['Alphonso Mango', 'हापुस आम', 'ಆಲ್ಫಾನ್ಸೊ ಮಾವು', 'lance', '#1e5e24', 'Anthracnose, Powdery Mildew, Hopper', 'Neem Oil 5 ml/L + Wettable Sulphur', 'Carbendazim 1 g/L + Imidacloprid 0.3 ml/L', '5.8–7.2', 'Medium (750 mm)', 'mango', '#f59e0b', 'none'],
    ['Kesar Mango', 'केसर आम', 'ಕೇಸರ್ ಮಾವು', 'lance', '#226527', 'Malformation, Anthracnose', 'Trichoderma + Seaweed Tonic', 'Copper Oxychloride 2.5 g/L', '6.0–7.5', 'Medium (700 mm)', 'mango', '#fb923c', 'none'],
    ['Banganapalli Mango', 'बंगनपल्ली आम', 'ಬಂಗನಪಲ್ಲಿ ಮಾವು', 'lance', '#246828', 'Sooty Mold, Fruit Fly', 'Methyl Eugenol Traps + Starch Spray', 'Sulphur 80% WP 2 g/L', '6.0–7.5', 'Medium (700 mm)', 'mango', '#eab308', 'none'],
    ['Totapuri Mango', 'तोतापुरी आम', 'ತೋತಾಪುರಿ ಮಾವು', 'lance', '#266a2a', 'Powdery Mildew, Dieback', 'Wettable Sulphur 2.5 g/L', 'Hexaconazole 1 ml/L', '5.8–7.5', 'Medium (700 mm)', 'mango', '#84cc16', 'none'],
    ['Dasheri Mango', 'दशहरी आम', 'ದಶಹರಿ ಮಾವು', 'lance', '#1f6123', 'Mango Hopper, Mealybug', 'Verticillium lecanii 5 g/L', 'Imidacloprid 0.4 ml/L', '6.0–7.5', 'Medium (720 mm)', 'mango', '#facc15', 'none'],
    ['Langra Mango', 'लंगड़ा आम', 'ಲಂಗ್ರಾ ಮಾವು', 'lance', '#216325', 'Anthracnose, Red Rust', 'Bordeaux Paste + Neem', 'Copper Oxychloride 2.5 g/L', '6.0–7.2', 'Medium (720 mm)', 'mango', '#65a30d', 'none'],
    ['Robusta Banana', 'रोबस्टा केला', 'ರೋಬಸ್ಟಾ ಬಾಳೆ', 'broad', '#2a7b27', 'Sigatoka Leaf Spot, Panama Wilt', 'Pseudomonas 10 g/L + Trichoderma', 'Propiconazole 25% EC (1 ml/L)', '6.0–7.2', 'High (1500 mm)', 'chilli', '#eab308', 'none'],
    ['Yelakki Banana', 'इलायची केला', 'ಏಲಕ್ಕಿ ಬಾಳೆ', 'broad', '#2f822b', 'Panama Wilt, Pseudostem Weevil', 'Trichoderma + Neem Cake', 'Carbendazim 2 g/L Soil Drench', '6.0–7.2', 'High (1350 mm)', 'chilli', '#facc15', 'none'],
    ['Grand Naine (G9) Banana', 'जी9 केला', 'ಜಿ9 ಬಾಳೆ', 'broad', '#267723', 'Sigatoka, Bunchy Top Virus', 'Neem Oil 5 ml/L + Clean Suckers', 'Azoxystrobin 1 ml/L', '6.0–7.0', 'High (1600 mm)', 'chilli', '#fde047', 'none'],
    ['Nendran Banana', 'नेंद्रन केला', 'ನೇಂದ್ರನ್ ಬಾಳೆ', 'broad', '#2c7928', 'Leaf Spot, Rhizome Weevil', 'Beauveria bassiana 5 g/L', 'Propiconazole 1 ml/L', '5.8–7.0', 'High (1500 mm)', 'chilli', '#eab308', 'none'],
    ['Bhagwa Pomegranate', 'भगवा अनार', 'ಭಗವಾ ದಾಳಿಂಬೆ', 'lance', '#246625', 'Bacterial Blight (Telya), Wilt', 'Streptomycin + Bordeaux 1%', 'Copper Oxychloride 2.5 g/L + Bronopol 0.5 g/L', '6.2–7.5', 'Low-Medium (500 mm)', 'tomato', '#dc2626', 'none'],
    ['Ganesh Pomegranate', 'गणेश अनार', 'ಗಣೇಶ ದಾಳಿಂಬೆ', 'lance', '#286c28', 'Fruit Spot, Aphids', 'Neem Oil 5 ml/L', 'Mancozeb 2.5 g/L', '6.2–7.5', 'Low-Medium (500 mm)', 'tomato', '#f87171', 'none'],
    ['Allahabad Safeda Guava', 'सफेदा अमरूद', 'ಅಲಹಾಬಾದ್ ಸೀಬೆ', 'broad', '#266926', 'Guava Wilt, Fruit Fly', 'Trichoderma Soil + Pheromone Traps', 'Carbendazim 1.5 g/L', '5.5–7.5', 'Medium (650 mm)', 'tomato', '#84cc16', 'none'],
    ['Taiwan Pink Guava', 'ताइवान पिंक अमरूद', 'ತೈವಾನ್ ಪಿಂಕ್ ಸೀಬೆ', 'broad', '#2a7029', 'Anthracnose, Mealybug', 'Verticillium lecanii 5 g/L', 'Copper Oxychloride 2.5 g/L', '5.8–7.2', 'Medium (650 mm)', 'tomato', '#f472b6', 'none'],
    ['Red Lady Papaya', 'रेड लेडी पपीता', 'ರೆಡ್ ಲೇಡಿ ಪಪ್ಪಾಯಿ', 'lobed', '#2b7728', 'Ring Spot Virus, Powdery Mildew', 'Neem Oil 5 ml/L + Sticky Traps', 'Wettable Sulphur 2.5 g/L', '6.0–7.0', 'Medium (750 mm)', 'mango', '#fb923c', 'none'],
    ['Taiwan 786 Papaya', 'ताइवान पपीता', 'ತೈವಾನ್ ಪಪ್ಪಾಯಿ', 'lobed', '#2f7c2b', 'Collar Rot, Mealybug', 'Trichoderma Root Collar Drench', 'Metalaxyl + Mancozeb 2 g/L', '6.0–7.0', 'Medium (750 mm)', 'mango', '#f97316', 'none'],
    ['Thompson Seedless Grapes', 'थॉम्पसन अंगूर', 'ಥಾಂಪ್ಸನ್ ದ್ರಾಕ್ಷಿ', 'lobed', '#2c7626', 'Downy Mildew, Powdery Mildew', 'Trichoderma + Potassium Bicarbonate', 'Azoxystrobin 1 ml/L + Sulphur 2 g/L', '6.5–7.5', 'Medium (600 mm)', 'cotton', '#a3e635', 'none'],
    ['Bangalore Blue Grapes', 'बैंगलोर ब्लू अंगूर', 'ಬೆಂಗಳೂರು ಬ್ಲೂ ದ್ರಾಕ್ಷಿ', 'lobed', '#256c22', 'Anthracnose, Thrips', 'Bordeaux 1% + Neem Oil', 'Mancozeb 2.5 g/L', '6.2–7.2', 'Medium (620 mm)', 'cotton', '#4c1d95', 'none'],
    ['Sugar Baby Watermelon', 'तरबूज', 'ಕಲ್ಲಂಗಡಿ ಹಣ್ಣು', 'lobed', '#297224', 'Anthracnose, Fruit Fly', 'Cue-Lure Traps + Neem', 'Mancozeb 2.5 g/L', '6.0–7.0', 'Medium (450 mm)', 'tomato', '#14532d', 'none'],
    ['Kundan Muskmelon', 'खरबूजा', 'ಕರಬೂಜ ಹಣ್ಣು', 'lobed', '#2d7627', 'Powdery Mildew, Downy Mildew', 'Wettable Sulphur 2 g/L', 'Azoxystrobin 1 ml/L', '6.0–7.2', 'Medium (420 mm)', 'tomato', '#f59e0b', 'none'],
    ['Mosambi (Sweet Lime)', 'मौसंबी', 'ಮೂಸಂಬಿ', 'broad', '#1e6622', 'Citrus Canker, Leaf Miner', 'Neem Oil 5 ml/L + Pseudomonas', 'Copper Oxychloride 2.5 g/L + Streptocycline', '6.0–7.2', 'Medium (680 mm)', 'tomato', '#84cc16', 'none'],
    ['Nagpur Mandarin Orange', 'नागपुर संतरा', 'ನಾಗ್ಪುರ್ ಕಿತ್ತಳೆ', 'broad', '#206824', 'Gummosis, Citrus Psylla', 'Bordeaux Paste on Trunk', 'Metalaxyl 2 g/L + Imidacloprid', '6.0–7.0', 'Medium (700 mm)', 'tomato', '#f97316', 'none'],
    ['Kagzi Acid Lime', 'कागजी नींबू', 'ನಿಂಬೆ ಹಣ್ಣು', 'broad', '#236b25', 'Citrus Canker, Tristeza', 'Neem Cake + Copper Soap', 'Copper Oxychloride 2.5 g/L', '6.0–7.5', 'Medium (600 mm)', 'tomato', '#eab308', 'none'],
    ['Custard Apple (Sitaphal)', 'सीताफल', 'ಸೀತಾಫಲ', 'lance', '#286c28', 'Mealybug, Anthracnose', 'Verticillium lecanii 5 g/L', 'Buprofezin 1.5 ml/L', '6.0–7.8', 'Low (400 mm)', 'tomato', '#65a30d', 'none'],
    ['Kalipatti Sapota (Chikoo)', 'चीकू', 'ಸಪೋಟಾ (ಚಿಕ್ಕು)', 'lance', '#1b5a22', 'Bud Borer, Leaf Spot', 'Neem Seed Extract 5%', 'Mancozeb 2.5 g/L', '6.0–7.5', 'Medium (650 mm)', 'tomato', '#92400e', 'none'],
    ['Kew Pineapple', 'अनानास', 'ಅನಾನಸ್', 'succulent', '#2b6f2d', 'Heart Rot, Mealybug', 'Trichoderma Dip', 'Metalaxyl 2 g/L', '4.8–5.8', 'Medium (850 mm)', 'mango', '#eab308', 'none'],
    ['Jackfruit (Kathal)', 'कटहल', 'ಹಲಸಿನ ಹಣ್ಣು', 'broad', '#1d5b22', 'Rhizopus Fruit Rot, Shoot Borer', 'Bordeaux Mixture 1%', 'Copper Oxychloride 2.5 g/L', '5.8–7.2', 'Medium-High (950 mm)', 'mango', '#65a30d', 'none'],
    ['Shahi Litchi', 'शाही लीची', 'ಶಾಹಿ ಲೀಚಿ', 'lance', '#1f6124', 'Erinose Mite, Fruit Borer', 'Neem Oil 5 ml/L', 'Dicofol 2 ml/L', '5.5–6.8', 'Medium-High (850 mm)', 'tomato', '#dc2626', 'none'],
    ['Himachal Apple (Royal)', 'सेब', 'ಸೇಬು ಹಣ್ಣು', 'broad', '#2a7029', 'Apple Scab, Powdery Mildew', 'Sulphur + Urea Autumn Spray', 'Dodine 1 g/L or Mancozeb 2.5 g/L', '5.8–6.8', 'Medium (750 mm)', 'tomato', '#dc2626', 'none'],
    ['Mahabaleshwar Strawberry', 'स्ट्रॉबेरी', 'ಸ್ಟ್ರಾಬೆರಿ', 'lobed', '#247228', 'Gray Mold, Red Spider Mite', 'Trichoderma + Neem 4 ml/L', 'Azoxystrobin 1 ml/L', '5.5–6.5', 'Medium (550 mm)', 'tomato', '#ef4444', 'none'],
    ['Poona Fig (Anjeer)', 'अंजीर', 'ಅಂಜೂರ', 'lobed', '#266924', 'Fig Rust, Stem Borer', 'Neem Oil 5 ml/L', 'Wettable Sulphur 2 g/L', '6.0–7.8', 'Low-Medium (450 mm)', 'tomato', '#7c2d12', 'none'],
    ['Red Dragon Fruit', 'ड्रैगन फ्रूट', 'ಡ್ರ್ಯಾಗನ್ ಫ್ರೂಟ್', 'succulent', '#227029', 'Stem Canker, Anthracnose', 'Trichoderma + Copper Soap', 'Copper Oxychloride 2.5 g/L', '5.8–7.0', 'Low (400 mm)', 'tomato', '#db2777', 'none'],
    ['Tall West Coast Coconut', 'नारियल', 'ತೆಂಗಿನ ಕಾಯಿ', 'blade', '#1f6024', 'Bud Rot, Rhinoceros Beetle', 'Metarhizium + Neem Cake', 'Bordeaux Paste 1%', '5.5–7.5', 'High (1300 mm)', 'tomato', '#65a30d', 'none'],
    ['Dwarf Tender Coconut', 'बौना नारियल', 'ಕುಬ್ಜ ಎಳನೀರು', 'blade', '#246a29', 'Eriophyid Mite, Leaf Blight', 'Neem Oil + Garlic Emulsion', 'Azadirachtin 5 ml/L', '5.5–7.5', 'High (1250 mm)', 'tomato', '#eab308', 'none'],
    ['Arecanut (Supari)', 'सुपारी', 'ಅಡಿಕೆ', 'blade', '#1d5d22', 'Koleroga (Mahali Fruit Rot)', 'Bordeaux Mixture 1%', 'Metalaxyl + Mancozeb 2.5 g/L', '5.2–6.8', 'High (1400 mm)', 'tomato', '#ea580c', 'none'],
    ['Amla (Indian Gooseberry)', 'आंवला', 'ನೆಲ್ಲಿಕಾಯಿ', 'compound', '#2d732b', 'Amla Rust, Bark Eating Caterpillar', 'Neem Oil 5 ml/L', 'Wettable Sulphur 2.5 g/L', '6.0–8.5', 'Low (400 mm)', 'tomato', '#bef264', 'none'],
    ['Ber (Indian Jujube)', 'बेर', 'ಬೋರೆ ಹಣ್ಣು', 'broad', '#2a6f27', 'Powdery Mildew, Fruit Fly', 'Wettable Sulphur 2.5 g/L', 'Dinocap 1 ml/L', '6.2–8.5', 'Low (320 mm)', 'tomato', '#84cc16', 'none'],
    ['Jamun (Java Plum)', 'जामुन', 'ನೇರಳೆ ಹಣ್ಣು', 'lance', '#1b5721', 'Leaf Eating Caterpillar, Anthracnose', 'Neem Seed Extract 5%', 'Mancozeb 2 g/L', '6.0–7.8', 'Medium (600 mm)', 'tomato', '#4c1d95', 'none'],
    ['Passion Fruit', 'पैशन फ्रूट', 'ಪ್ಯಾಶನ್ ಫ್ರೂಟ್', 'lobed', '#257027', 'Brown Spot, Collar Rot', 'Trichoderma 5 g/L', 'Copper Oxychloride 2.5 g/L', '5.8–6.8', 'Medium (750 mm)', 'tomato', '#7e22ce', 'none'],
    ['Avocado (Hass/Fuerte)', 'एवोकाडो', 'ಅವಕಾಡೊ', 'broad', '#1d5e23', 'Phytophthora Root Rot, Anthracnose', 'Trichoderma + Phosphonate Mulch', 'Metalaxyl 2 g/L', '5.5–6.8', 'Medium (700 mm)', 'mango', '#14532d', 'none']
  ];

  // -------------------------------------------------------------------------
  // 4. MEDICINAL, CASH & PLANTATION LEAVES (40 Varieties)
  // -------------------------------------------------------------------------
  const CASH_AND_LEAVES_RAW = [
    ['Bt Cotton (Bollgard II)', 'बीटी कपास', 'ಬಿಟಿ ಹತ್ತಿ', 'lobed', '#1e5f29', 'Pink Bollworm, Sucking Pests', 'Pheromone Traps + Neem 5 ml/L', 'Imidacloprid 0.5 ml/L', '6.0–8.0', 'Medium (550 mm)', 'cotton', '#f8fafc', 'none'],
    ['Desi Cotton (G. arboreum)', 'देसी कपास', 'ದೇಸಿ ಹತ್ತಿ', 'lobed', '#23662c', 'Bacterial Blight, Grey Mildew', 'Pseudomonas 10 g/L', 'Copper Oxychloride 2.5 g/L', '6.0–8.2', 'Low-Medium (450 mm)', 'cotton', '#f8fafc', 'none'],
    ['Sugarcane (CO-86032)', 'गन्ना', 'ಕಬ್ಬು', 'blade', '#297226', 'Red Rot, Early Shoot Borer', 'Trichoderma Sett Treatment', 'Carbendazim 1 g/L + Chlorantraniliprole 0.3 ml/L', '6.0–7.8', 'High (1500 mm)', 'none', '#84cc16', 'none'],
    ['Soybean (JS-335)', 'सोयाबीन', 'ಸೋಯಾಬೀನ್', 'broad', '#2c7629', 'Yellow Mosaic, Girdle Beetle', 'Beauveria bassiana 5 g/L', 'Thiamethoxam + Lambda 0.5 ml/L', '6.0–7.2', 'Medium (500 mm)', 'none', '#a3e635', 'none'],
    ['Groundnut (Kadiri-6)', 'मूंगफली', 'ಶೇಂಗಾ (ಕಡಲೆಕಾಯಿ)', 'broad', '#2f782b', 'Tikka Leaf Spot, Collar Rot', 'Trichoderma Seed Coat', 'Tebuconazole 1 ml/L', '5.8–7.0', 'Low-Medium (450 mm)', 'none', '#d97706', 'none'],
    ['Sunflower (KBSH-44)', 'सूरजमुखी', 'ಸೂರ್ಯಕಾಂತಿ', 'broad', '#2e7127', 'Alternaria Blight, Necrosis', 'Neem Oil 5 ml/L', 'Mancozeb 2.5 g/L', '6.0–7.8', 'Low-Medium (400 mm)', 'tomato', '#facc15', 'none'],
    ['Indian Mustard (Sarson)', 'सरसों', 'ಸಾಸಿವೆ', 'lobed', '#33792b', 'Alternaria Blight, Painted Bug', 'Neem Extract 5% + Sulphur', 'Mancozeb 2.5 g/L', '6.0–7.5', 'Low (300 mm)', 'none', '#eab308', 'none'],
    ['Erode Turmeric (Haldi)', 'हल्दी', 'ಅರಿಶಿನ', 'lance', '#246f26', 'Rhizome Rot, Leaf Blotch', 'Trichoderma + Pseudomonas Rhizome Dip', 'Metalaxyl + Mancozeb 2.5 g/L', '5.5–7.0', 'Medium-High (900 mm)', 'none', '#f59e0b', 'none'],
    ['Maran Ginger (Adrak)', 'अदरक', 'ಶುಂಠಿ', 'lance', '#29752b', 'Soft Rot, Bacterial Wilt', 'Trichoderma + Solarization', 'Copper Oxychloride 2.5 g/L', '5.5–6.8', 'High (1100 mm)', 'none', '#d97706', 'none'],
    ['Rama Tulsi (Holy Basil)', 'रामा तुलसी', 'ತುಳಸಿ', 'broad', '#24732c', 'Powdery Mildew, Leaf Roller', 'Cow Urine + Neem 3 ml/L', 'Organic Only (Neem 3 ml/L)', '6.0–7.5', 'Low-Medium (350 mm)', 'none', '#22c55e', 'none'],
    ['Krishna Tulsi', 'कृष्ण तुलसी', 'ಕೃಷ್ಣ ತುಳಸಿ', 'broad', '#2a4d3b', 'Leaf Spot, Aphids', 'Neem Soap 4 ml/L', 'Organic Only (Pseudomonas 5 g/L)', '6.0–7.5', 'Low-Medium (350 mm)', 'none', '#7e22ce', 'none'],
    ['Neem (Azadirachta indica)', 'नीम', 'ಬೇವು', 'compound', '#1e5e25', 'Powdery Mildew, Tea Mosquito', 'Panchagavya 3%', 'Organic Canopy Care', '5.5–8.5', 'Low (300 mm)', 'none', '#84cc16', 'none'],
    ['Aloe Vera (Gwarpatha)', 'एलोवेरा', 'ಲೋಳೆಸರ', 'succulent', '#2e7d47', 'Soft Rot, Leaf Spot', 'Well-drained Sandy Beds + Neem', 'Copper Soap 2 ml/L', '6.0–8.0', 'Very Low (200 mm)', 'none', '#eab308', 'none'],
    ['Curry Leaves (Kadi Patta)', 'कड़ी पत्ता', 'ಕರಿಬೇವು', 'compound', '#1f6425', 'Citrus Psylla, Leaf Spot', 'Buttermilk + Neem Oil 4 ml/L', 'Organic Neem Soap 5 ml/L', '6.0–7.5', 'Low-Medium (400 mm)', 'none', '#1e293b', 'none'],
    ['Betel Leaf (Banarasi Paan)', 'पान का पत्ता', 'ವೀಳ್ಯದೆಲೆ', 'broad', '#227229', 'Foot Rot, Phytophthora Leaf Rot', 'Trichoderma + Bordeaux 0.5%', 'Copper Oxychloride 2 g/L', '6.0–7.0', 'High (1100 mm)', 'none', '#16a34a', 'none'],
    ['Assam Tea (Camellia)', 'चाय पत्ती', 'ಚಹಾ ಎಲೆ', 'lance', '#1f6b27', 'Blister Blight, Red Spider Mite', 'Neem + Sulphur 2 g/L', 'Hexaconazole 1 ml/L', '4.5–5.5', 'High (1800 mm)', 'none', '#22c55e', 'none'],
    ['Arabica Coffee', 'अरेबिका कॉफी', 'ಅರೇಬಿಕಾ ಕಾಫಿ', 'broad', '#1a5c22', 'Coffee Leaf Rust, Berry Borer', 'Bordeaux Mixture 0.5%', 'Propiconazole 1 ml/L', '5.5–6.5', 'High (1500 mm)', 'tomato', '#dc2626', 'none'],
    ['Malabar Cardamom (Elaichi)', 'इलायची', 'ಏಲಕ್ಕಿ', 'lance', '#226b29', 'Azhukal Capsule Rot, Thrips', 'Trichoderma + Bordeaux 1%', 'Copper Oxychloride 2.5 g/L', '5.0–6.2', 'High (1700 mm)', 'none', '#84cc16', 'none'],
    ['Black Pepper (Panniyur-1)', 'काली मिर्च', 'ಕಾಳುಮೆಣಸು', 'broad', '#1c6124', 'Quick Wilt (Phytophthora), Pollu Beetle', 'Trichoderma + Neem Cake', 'Metalaxyl + Mancozeb 2.5 g/L', '5.5–6.5', 'High (1600 mm)', 'tomato', '#1e293b', 'none'],
    ['Flue-Cured Tobacco', 'तंबाकू', 'ತಂಬಾಕು', 'broad', '#2e742d', 'Frog-Eye Leaf Spot, Tobacco Mosaic', 'Trichoderma + Milk Virus Barrier', 'Carbendazim 1 g/L', '5.5–6.5', 'Medium (500 mm)', 'none', '#65a30d', 'none'],
    ['Tossa Jute (Corchorus)', 'जूट (पटसन)', 'ಸೆಣಬು', 'lance', '#2d7629', 'Stem Rot, Semilooper', 'Trichoderma Seed Coat', 'Carbendazim 1 g/L', '5.8–7.2', 'High (1200 mm)', 'none', '#4d7c0f', 'none'],
    ['Spearmint (Pudina)', 'पुदीना', 'ಪುದೀನ', 'broad', '#257c35', 'Mint Rust, Stolon Rot', 'Trichoderma + Neem 3 ml/L', 'Organic Only (Sulphur 2 g/L)', '6.0–7.5', 'Medium-High (650 mm)', 'none', '#22c55e', 'none'],
    ['Desi Coriander (Dhaniya)', 'धनिया', 'ಕೊತ್ತಂಬರಿ ಸೊಪ್ಪು', 'lobed', '#2b7d31', 'Powdery Mildew, Stem Gall', 'Wettable Sulphur 2 g/L', 'Hexaconazole 1 ml/L', '6.0–7.2', 'Low-Medium (350 mm)', 'none', '#84cc16', 'none'],
    ['Ashwagandha', 'अश्वगंधा', 'ಅಶ್ವಗಂಧ', 'broad', '#326d2d', 'Seedling Blight, Leaf Spot', 'Trichoderma Seed Coat', 'Mancozeb 2 g/L', '6.5–8.0', 'Low (280 mm)', 'tomato', '#ea580c', 'none'],
    ['Brahmi (Gotu Kola)', 'ब्राह्मी', 'ಬ್ರಾಹ್ಮಿ', 'broad', '#267b34', 'Leaf Spot, Root Rot', 'Pseudomonas 5 g/L', 'Organic Mulch + Neem', '5.8–7.0', 'High (900 mm)', 'none', '#4ade80', 'none'],
    ['Lemongrass (Krishna)', 'लेमनग्रास', 'ನಿಂಬೆ ಹುಲ್ಲು', 'blade', '#377d2b', 'Leaf Blight, Rust', 'Neem Oil 4 ml/L', 'Mancozeb 2 g/L', '5.5–7.5', 'Medium (500 mm)', 'none', '#65a30d', 'none'],
    ['Citronella Grass', 'सिट्रोनेला', 'ಸಿಟ್ರೋನೆಲ್ಲಾ', 'blade', '#3b802e', 'Leaf Blight, Red Spider Mite', 'Wettable Sulphur 2 g/L', 'Propiconazole 1 ml/L', '5.5–7.2', 'Medium (550 mm)', 'none', '#84cc16', 'none'],
    ['Stevia (Sweet Leaf)', 'स्टीविया', 'ಸ್ಟೀವಿಯಾ', 'broad', '#2a7b31', 'Septoria Leaf Spot, Root Rot', 'Trichoderma Soil Drench', 'Organic Copper Soap 2 g/L', '6.0–7.0', 'Medium (500 mm)', 'none', '#4ade80', 'none'],
    ['Sesame (Til)', 'तिल', 'ಎಳ್ಳು', 'lance', '#32762b', 'Phyllody, Alternaria Spot', 'Neem Oil 5 ml/L', 'Mancozeb 2.5 g/L', '5.8–7.5', 'Low (300 mm)', 'none', '#fde68a', 'none'],
    ['Castor (Arandi)', 'अरंडी', 'ಹರಳು', 'lobed', '#286c28', 'Botrytis Grey Mold, Semilooper', 'Trichoderma 5 g/L + Neem', 'Carbendazim 1 g/L', '6.0–7.8', 'Low (350 mm)', 'none', '#9a3412', 'none'],
    ['Safflower (Kusum)', 'कुसुम', 'ಕುಸುಬೆ', 'lance', '#35742c', 'Alternaria Spot, Aphids', 'Neem Soap 5 ml/L', 'Mancozeb 2.5 g/L', '6.0–8.0', 'Low (280 mm)', 'none', '#f97316', 'none'],
    ['Linseed (Alsi)', 'अलसी', 'ಅಗಸೆ', 'lance', '#30722a', 'Powdery Mildew, Rust', 'Wettable Sulphur 2 g/L', 'Tebuconazole 1 ml/L', '6.0–7.5', 'Low (300 mm)', 'none', '#60a5fa', 'none'],
    ['Shatavari', 'शतावरी', 'ಶತಾವರಿ', 'compound', '#2c762f', 'Crown Rot, Aphids', 'Trichoderma Soil Mix', 'Organic Neem Oil 4 ml/L', '6.0–7.5', 'Low-Medium (400 mm)', 'none', '#dc2626', 'none'],
    ['Kalmegh (Andrographis)', 'कालमेघ', 'ನೆಲಬೇವು', 'lance', '#246d28', 'Leaf Spot', 'Pseudomonas 5 g/L', 'Organic Only', '6.0–7.5', 'Low-Medium (380 mm)', 'none', '#4ade80', 'none'],
    ['Mulethi (Licorice)', 'मुलेठी', 'ಅತಿಮಧುರ', 'compound', '#2f722c', 'Leaf Spot, Root Rot', 'Trichoderma Soil Application', 'Organic Mulching', '6.5–8.0', 'Low (320 mm)', 'none', '#a16207', 'none'],
    ['Isabgol (Psyllium)', 'ईसबगोल', 'ಇಸಬಗೋಲ್', 'blade', '#3f7a38', 'Downy Mildew, Aphids', 'Neem Oil 4 ml/L', 'Metalaxyl + Mancozeb 2 g/L', '6.5–8.0', 'Low (250 mm)', 'none', '#d6d3d1', 'none'],
    ['Cumin (Jeera)', 'जीरा', 'ಜೀರಿಗೆ', 'compound', '#357b30', 'Alternaria Blight, Wilt, Powdery Mildew', 'Trichoderma + Sulphur 2 g/L', 'Mancozeb 2.5 g/L', '6.5–8.0', 'Low (260 mm)', 'none', '#b45309', 'none'],
    ['Fennel (Saunf)', 'सौंफ', 'ಸೋಂಪು', 'compound', '#2e7d32', 'Ramularia Blight, Aphids', 'Neem Oil 4 ml/L', 'Carbendazim 1 g/L', '6.2–7.8', 'Low-Medium (350 mm)', 'none', '#84cc16', 'none'],
    ['Ajwain (Carom)', 'अजवाइन', 'ಓಂ ಕಾಳು', 'compound', '#32782e', 'Collar Rot, Powdery Mildew', 'Trichoderma + Wettable Sulphur', 'Mancozeb 2 g/L', '6.0–7.8', 'Low (300 mm)', 'none', '#a3e635', 'none'],
    ['Henna (Mehndi)', 'मेहंदी', 'ಮದರಂಗಿ', 'lance', '#276b27', 'Leaf Spot, Caterpillar', 'Neem Seed Extract 5%', 'Organic Canopy Trim', '6.0–8.5', 'Very Low (220 mm)', 'none', '#15803d', 'none']
  ];

  // -------------------------------------------------------------------------
  // 5. LEAF DISEASES & NUTRIENT DEFICIENCIES (40 Conditions)
  // -------------------------------------------------------------------------
  const DISEASES_RAW = [
    ['Paddy Leaf Blast', 'धान पत्ता ब्लास्ट', 'ಭತ್ತದ ಎಲೆ ಬ್ಲಾಸ್ಟ್', 'blade', '#367527', 'Magnaporthe oryzae (Diamond Gray Lesions)', 'Pseudomonas fluorescens 10 g/L', 'Tricyclazole 75% WP (0.6 g/L)', '5.5–6.8', 'Drain excess water', 'panicle', '#d6b44b', 'rice_blast'],
    ['Paddy Bacterial Leaf Blight', 'धान जीवाणु झुलसा', 'ಭತ್ತದ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಎಲೆ ಕರಗು', 'blade', '#3a7a29', 'Xanthomonas oryzae (Wavy Yellow Margin)', 'Fresh Cow-Dung Extract + Pseudomonas', 'Copper Oxychloride 2.5 g/L + Streptocycline 0.1 g/L', '5.5–7.0', 'Avoid high nitrogen', 'panicle', '#d8b448', 'bacterial_blight'],
    ['Paddy Brown Spot', 'धान भूरा धब्बा रोग', 'ಭತ್ತದ ಕಂದು ಚುಕ್ಕೆ ರೋಗ', 'blade', '#357025', 'Bipolaris oryzae (Oval Brown Spots)', 'Pseudomonas 10 g/L + Potash Boost', 'Mancozeb 75% WP (2.5 g/L)', '5.5–6.8', 'Correct K deficiency', 'panicle', '#cfb04a', 'early_blight'],
    ['Paddy Sheath Blight', 'धान शीथ ब्लाइट', 'ಭತ್ತದ ಶೀತ್ ಬ್ಲೈಟ್', 'blade', '#2f6c22', 'Rhizoctonia solani (Snakeskin Bands)', 'Trichoderma viride 10 g/L', 'Hexaconazole 5% EC (2 ml/L)', '5.5–7.0', 'Wider spacing', 'panicle', '#d9b850', 'rice_blast'],
    ['Paddy Tungro Virus', 'धान टुंगरो वायरस', 'ಭತ್ತದ ತುಂಗ್ರೋ ವೈರಸ್', 'blade', '#65a30d', 'Green Leafhopper Vector (Orange-Yellow Leaf)', 'Neem Oil 5 ml/L + Rogue Infected Hills', 'Imidacloprid 17.8% SL (0.4 ml/L)', '5.5–7.0', 'Vector control', 'panicle', '#ca8a04', 'chlorosis'],
    ['Tomato Early Blight', 'टमाटर अगेती झुलसा', 'ಟೊಮೇಟೊ ಅರ್ಲಿ ಬ್ಲೈಟ್', 'compound', '#266b22', 'Alternaria solani (Concentric Target Rings)', 'Neem Oil 5 ml/L + Trichoderma', 'Mancozeb 2.5 g/L or Azoxystrobin 1 ml/L', '6.0–6.8', 'Avoid overhead spray', 'tomato', '#dc2626', 'early_blight'],
    ['Tomato Late Blight', 'टमाटर पछेती झुलसा', 'ಟೊಮೇಟೊ ಲೇಟ್ ಬ್ಲೈಟ್', 'compound', '#246620', 'Phytophthora infestans (Water-Soaked Necrosis)', 'Bordeaux 1% Preventive', 'Cymoxanil + Mancozeb (2.5 g/L)', '6.0–6.8', 'Reduce canopy humidity', 'tomato', '#b91c1c', 'bacterial_blight'],
    ['Tomato Leaf Curl Virus', 'टमाटर पत्ता मरोड़ वायरस', 'ಟೊಮೇಟೊ ಎಲೆ ಸುರುಳಿ ವೈರಸ್', 'compound', '#3b7c29', 'Whitefly Vector (Upward Cupping Leaves)', 'Yellow Sticky Traps + Neem 5 ml/L', 'Thiamethoxam 0.4 g/L or Diafenthiuron 1 g/L', '6.0–7.0', 'Remove infected plants', 'tomato', '#ef4444', 'chlorosis'],
    ['Tomato Septoria Leaf Spot', 'टमाटर सेप्टोरिया धब्बा', 'ಟೊಮೇಟೊ ಸೆಪ್ಟೋರಿಯಾ ಚುಕ್ಕೆ', 'compound', '#2a7225', 'Septoria lycopersici (Small Gray-Center Spots)', 'Copper Soap + Mulch Splash Guard', 'Chlorothalonil 2 g/L', '6.0–6.8', 'Drip only', 'tomato', '#dc2626', 'early_blight'],
    ['Tomato Blossom End Rot', 'टमाटर फल सड़न (कैल्शियम कमी)', 'ಟೊಮೇಟೊ ತುದಿ ಕೊಳೆ ರೋಗ', 'compound', '#266b22', 'Calcium Uptake Deficit & Moisture Swing', 'Eggshell / Gypsum Calcium Foliar', 'Calcium Nitrate 5 g/L Foliar Spray', '6.2–6.8', 'Steady drip schedule', 'tomato', '#991b1b', 'bacterial_blight'],
    ['Cotton Bacterial Blight', 'कपास जीवाणु झुलसा', 'ಹತ್ತಿ ಬ್ಯಾಕ್ಟೀರಿಯಾ ಬ್ಲೈಟ್', 'lobed', '#1e5f29', 'Xanthomonas citri (Angular Vein Spots)', 'Pseudomonas 10 g/L + Neem Soap', 'Copper Oxychloride 2.5 g/L + Streptocycline 0.1 g/L', '6.0–8.0', 'Avoid wet field entry', 'cotton', '#f8fafc', 'bacterial_blight'],
    ['Cotton Bollworm Damage', 'कपास गुलाबी सुंडी प्रकोप', 'ಹತ್ತಿ ಕಾಯಿಕೊರಕ ಹಾನಿ', 'lobed', '#23662c', 'Pectinophora gossypiella (Rosette Flowers)', 'Pheromone Traps + Neem 5 ml/L', 'Emamectin Benzoate 0.4 g/L', '6.0–8.0', 'Monitor weekly traps', 'cotton', '#fca5a5', 'early_blight'],
    ['Cotton Fusarium Wilt', 'कपास उकठा (विल्ट)', 'ಹತ್ತಿ ಬಾಡು ರೋಗ', 'lobed', '#4d7c0f', 'Fusarium oxysporum (Vascular Browning)', 'Trichoderma viride Soil Drench 10 g/L', 'Carbendazim 2 g/L Root Drench', '6.0–7.5', 'Crop rotation', 'cotton', '#e2e8f0', 'chlorosis'],
    ['Cotton Leaf Curl Virus', 'कपास पत्ता मरोड़', 'ಹತ್ತಿ ಎಲೆ ಸುರುಳಿ ವೈರಸ್', 'lobed', '#2e7127', 'Bemisia tabaci Whitefly (Vein Thickening)', 'Yellow Sticky Traps + Neem 5 ml/L', 'Spiromesifen 0.8 ml/L', '6.0–8.0', 'Weed sanitation', 'cotton', '#f8fafc', 'chlorosis'],
    ['Banana Panama Wilt', 'केला पनामा विल्ट', 'ಬಾಳೆ ಪನಾಮ ಬಾಡು ರೋಗ', 'broad', '#4d7c0f', 'Fusarium Wilt (Old Leaf Yellowing & Split)', 'Bio-primed Suckers + Trichoderma', 'Carbendazim 2 g/L + Propiconazole 1 ml/L', '6.0–7.2', 'Improve drainage', 'chilli', '#eab308', 'chlorosis'],
    ['Banana Sigatoka Leaf Spot', 'केला सिगाटोका धब्बा', 'ಬಾಳೆ ಸಿಗಟೋಕಾ ಎಲೆ ಚುಕ್ಕೆ', 'broad', '#2a7b27', 'Mycosphaerella (Yellow-Brown Streaks)', 'Mineral Oil + Pseudomonas 10 g/L', 'Propiconazole 25% EC (1 ml/L)', '6.0–7.2', 'Remove necrotic tips', 'chilli', '#facc15', 'rice_blast'],
    ['Mango Anthracnose', 'आम एन्थ्रेक्नोज़ (काला धब्बा)', 'ಮಾವು ಆಂಥ್ರಾಕ್ನೋಸ್', 'lance', '#1e5e24', 'Colletotrichum (Dark Sunken Leaf/Fruit Spots)', 'Neem Oil + Copper Soap', 'Carbendazim 1 g/L or Azoxystrobin 1 ml/L', '5.8–7.2', 'Post-monsoon prune', 'mango', '#78350f', 'bacterial_blight'],
    ['Mango Powdery Mildew', 'आम चूर्णिल आसिता', 'ಮಾವು ಬೂದು ರೋಗ', 'lance', '#3f7d2b', 'Oidium mangiferae (White Powdery Panicles)', 'Wettable Sulphur 2.5 g/L', 'Hexaconazole 1 ml/L or Dinocap 1 ml/L', '5.8–7.2', 'Spray at panicle emergence', 'mango', '#f8fafc', 'chlorosis'],
    ['Powdery Mildew (General)', 'चूर्णिल आसिता (सफेद फफूंद)', 'ಬೂದು ರೋಗ (ಪೌಡರಿ ಮಿಲ್ಡ್ಯೂ)', 'broad', '#4d7c0f', 'Erysiphales (White Talcum Dust on Leaves)', 'Milk/Buttermilk 10% + Wettable Sulphur', 'Wettable Sulphur 2.5 g/L or Myclobutanil 0.5 g/L', '6.0–7.5', 'Good air circulation', 'none', '#f8fafc', 'chlorosis'],
    ['Downy Mildew (Cucurbits/Grapes)', 'मृदुरोमिल आसिता', 'ಡೌನಿ ಮಿಲ್ಡ್ಯೂ', 'lobed', '#2c7626', 'Pseudoperonospora (Yellow Angular Patches)', 'Trichoderma + Potassium Phosphonate', 'Metalaxyl + Mancozeb (2.5 g/L)', '6.0–7.2', 'Morning irrigation', 'cotton', '#a3e635', 'early_blight'],
    ['Citrus Canker', 'नींबू कैंकर रोग', 'ನಿಂಬೆ ಕ್ಯಾಂಕರ್ ರೋಗ', 'broad', '#1e6622', 'Xanthomonas citri (Raised Corky Lesions)', 'Neem Oil 5 ml/L (Leaf Miner Control)', 'Copper Oxychloride 2.5 g/L + Streptocycline 0.1 g/L', '6.0–7.2', 'Prune infected twigs', 'tomato', '#92400e', 'early_blight'],
    ['Potato Late Blight', 'आलू पछेती झुलसा', 'ಆಲೂಗಡ್ಡೆ ಲೇಟ್ ಬ್ಲೈಟ್', 'compound', '#2a6f23', 'Phytophthora infestans (Purple-Black Blotch)', 'Bordeaux 1% Preventive', 'Cymoxanil + Mancozeb 2.5 g/L', '5.2–6.4', 'Stop sprinkler irrigation', 'none', '#44403c', 'bacterial_blight'],
    ['Onion Purple Blotch', 'प्याज बैंगनी धब्बा', 'ಈರುಳ್ಳಿ ನೇರಳೆ ಚುಕ್ಕೆ ರೋಗ', 'blade', '#2e7d32', 'Alternaria porri (Purple Zonate Lesions)', 'Pseudomonas 10 g/L', 'Mancozeb 2.5 g/L + Sticker', '6.0–7.0', 'Proper drainage', 'none', '#7e22ce', 'early_blight'],
    ['Chilli Anthracnose (Fruit Rot)', 'मिर्च एन्थ्रेक्नोज़', 'ಮೆಣಸಿನಕಾಯಿ ಕೊಳೆ ರೋಗ', 'lance', '#236820', 'Colletotrichum capsici (Sunken Concentric Rot)', 'Trichoderma + Neem 5 ml/L', 'Azoxystrobin 1 ml/L', '6.0–7.0', 'Seed treatment', 'chilli', '#7f1d1d', 'early_blight'],
    ['Chilli Thrips & Leaf Curl', 'मिर्च थ्रिप्स व पत्ता मरोड़', 'ಮೆಣಸಿನಕಾಯಿ ಥ್ರಿಪ್ಸ್ ಮುರುಟು', 'lance', '#286e24', 'Scirtothrips dorsalis (Boat-Shaped Upward Curl)', 'Blue/Yellow Traps + Neem 5 ml/L', 'Fipronil 1.5 ml/L or Spinosad 0.3 ml/L', '6.0–7.0', 'Avoid drought stress', 'chilli', '#dc2626', 'bacterial_blight'],
    ['Okra Yellow Vein Mosaic', 'भिंडी पीला शिरा मोज़ेक', 'ಬೆಂಡೆ ಹಳದಿ ನರ ರೋಗ', 'lobed', '#65a30d', 'Begomovirus (Bright Yellow Vein Network)', 'Neem Oil 5 ml/L + Sticky Traps', 'Imidacloprid 0.4 ml/L', '6.0–7.0', 'Rogue early', 'chilli', '#eab308', 'chlorosis'],
    ['Pomegranate Bacterial Blight', 'अनार तेलिया (बैक्टीरियल ब्लाइट)', 'ದಾಳಿಂಬೆ ದುಂಡಾಣು ಅಂಗಮಾರಿ', 'lance', '#246625', 'Xanthomonas axonopodis (Oily Dark Spots)', 'Bordeaux 1% + Pruning', 'Bronopol 0.5 g/L + Copper Oxychloride 2.5 g/L', '6.2–7.5', 'Strict tool sanitization', 'tomato', '#7f1d1d', 'bacterial_blight'],
    ['Wheat Yellow (Stripe) Rust', 'गेहूं पीला रतुआ', 'ಗೋಧಿ ಹಳದಿ ತುಕ್ಕು ರೋಗ', 'blade', '#4d7c0f', 'Puccinia striiformis (Yellow Pustule Stripes)', 'Neem + Pseudomonas Preventive', 'Propiconazole 25% EC (1 ml/L)', '6.0–7.5', 'Early variety sowing', 'panicle', '#eab308', 'rice_blast'],
    ['Sugarcane Red Rot', 'गन्ना लाल सड़न रोग', 'ಕಬ್ಬು ಕೆಂಪು ಕೊಳೆ ರೋಗ', 'blade', '#3f6212', 'Colletotrichum falcatum (Red Internal Tissue)', 'Trichoderma Sett Treatment', 'Carbendazim 1 g/L Sett Dip', '6.0–7.8', 'Avoid waterlogging', 'none', '#991b1b', 'rice_blast'],
    ['Groundnut Tikka Leaf Spot', 'मूंगफली टिक्का रोग', 'ಶೇಂಗಾ ಟಿಕ್ಕಾ ಎಲೆ ಚುಕ್ಕೆ', 'broad', '#2f782b', 'Cercospora (Circular Dark Halo Spots)', 'Trichoderma + Neem 5 ml/L', 'Tebuconazole 1 ml/L or Mancozeb 2.5 g/L', '5.8–7.0', 'Seed treatment', 'none', '#78350f', 'early_blight'],
    ['Coffee Leaf Rust', 'कॉफी पत्ता रतुआ', 'ಕಾಫಿ ಎಲೆ ತುಕ್ಕು ರೋಗ', 'broad', '#1a5c22', 'Hemileia vastatrix (Orange Powdery Underside)', 'Bordeaux Mixture 0.5%', 'Propiconazole 1 ml/L', '5.5–6.5', 'Shade regulation', 'tomato', '#ea580c', 'early_blight'],
    ['Coconut Bud Rot', 'नारियल कली सड़न', 'ತೆಂಗು ಸುಳಿ ಕೊಳೆ ರೋಗ', 'blade', '#1f6024', 'Phytophthora palmivora (Drooping Spindle Leaf)', 'Trichoderma Coir Cake', 'Mancozeb 3 g/L Crown Pour', '5.5–7.5', 'Monsoon prophylaxis', 'tomato', '#57534e', 'bacterial_blight'],
    ['Turmeric Rhizome Rot', 'हल्दी प्रकंद सड़न', 'ಅರಿಶಿನ ಗಡ್ಡೆ ಕೊಳೆ', 'lance', '#4d7c0f', 'Pythium aphanidermatum (Collar Yellowing)', 'Trichoderma + Neem Cake Basal', 'Metalaxyl + Mancozeb 2.5 g/L Drench', '5.5–7.0', 'Raised bed drainage', 'none', '#ca8a04', 'chlorosis'],
    ['Nitrogen Deficiency', 'नाइट्रोजन की कमी (पीलापन)', 'ಸಾರಜನಕ ಕೊರತೆ', 'broad', '#84cc16', 'Uniform Pale Yellowing of Older Lower Leaves', 'Jeevamrut / Vermicompost Tea + Azospirillum', 'Urea 1% Foliar Spray (10 g/L) or Nano Urea 4 ml/L', '6.0–7.2', 'Split fertigation', 'none', '#fde047', 'chlorosis'],
    ['Phosphorus Deficiency', 'फास्फोरस की कमी (बैंगनीपन)', 'ರಂಜಕದ ಕೊರತೆ', 'broad', '#2f5e3b', 'Purplish-Bronze Leaf Tint & Stunted Roots', 'PSB (Phosphate Solubilizing Bacteria) + Bone Meal', 'DAP / 12:61:0 MAP Water-Soluble (5 g/L)', '6.0–7.0', 'Check soil pH', 'none', '#7e22ce', 'bacterial_blight'],
    ['Potassium Deficiency', 'पोटाश की कमी (किनारा जलना)', 'ಪೊಟ್ಯಾಸಿಯಮ್ ಕೊರತೆ', 'broad', '#3f7d2b', 'Marginal Leaf Scorching & Tip Browning', 'Wood Ash / Banana Peel Compost Tea', 'SOP 00:00:50 Foliar Spray (5 g/L)', '6.0–7.2', 'Boost fruit quality', 'none', '#b45309', 'early_blight'],
    ['Iron Chlorosis', 'लौह (आयरन) की कमी', 'ಕಬ್ಬಿಣದ ಕೊರತೆ', 'broad', '#a3e635', 'Interveinal Yellowing on Young Upper Leaves', 'Ferrous Compost + Citric Chelates', 'Fe-EDTA Chelated Iron (1 g/L Foliar)', '6.0–7.2', 'Lower alkaline pH', 'none', '#fef08a', 'chlorosis'],
    ['Zinc Deficiency (Khaira)', 'जिंक की कमी (खैरा रोग)', 'ಸತು (ಜಿಂಕ್) ಕೊರತೆ', 'blade', '#4d7c0f', 'Rusty-Brown Patches & Stunted Tillering', 'Zinc-Solubilizing Biofertilizer', 'Zinc Sulphate 5 g/L + Lime 2.5 g/L (or Zn-EDTA 1 g/L)', '5.8–7.0', 'Common in paddy', 'panicle', '#a16207', 'rice_blast'],
    ['Magnesium Deficiency', 'मैग्नीशियम की कमी', 'ಮೆಗ್ನೀಸಿಯಮ್ ಕೊರತೆ', 'broad', '#65a30d', 'Interveinal Chlorosis on Older Leaves (V-Shape)', 'Dolomite Lime Soil Amendment', 'Magnesium Sulphate (Epsom Salt) 10 g/L', '6.0–7.0', 'Balance high K soils', 'none', '#eab308', 'chlorosis'],
    ['Boron Deficiency', 'बोरॉन की कमी', 'ಬೋರಾನ್ ಕೊರತೆ', 'broad', '#2e7127', 'Brittle Apical Buds & Hollow Fruit/Stem', 'Vermicompost + Seaweed Extract', 'Borax / Solubor (1.5 g/L Foliar Spray)', '6.0–7.0', 'Avoid over-liming', 'tomato', '#9a3412', 'early_blight']
  ];

  const ALL_CROPS = [
    ...RICE_AND_GRAINS_RAW.map((t) => makeEntry('Rice & Grains', t)),
    ...VEGETABLES_RAW.map((t) => makeEntry('Vegetables', t)),
    ...FRUITS_RAW.map((t) => makeEntry('Fruits', t)),
    ...CASH_AND_LEAVES_RAW.map((t) => makeEntry('Leaves & Cash Crops', t)),
    ...DISEASES_RAW.map((t) => makeEntry('Diseases', t))
  ];

  const BY_ID = {};
  ALL_CROPS.forEach((c) => {
    BY_ID[c.id] = c;
  });

  const CropsDatabase = {
    CATEGORIES: ['All', 'Rice & Grains', 'Vegetables', 'Fruits', 'Leaves & Cash Crops', 'Diseases'],

    getAll() {
      return ALL_CROPS;
    },

    getById(id) {
      return BY_ID[id] || ALL_CROPS[0];
    },

    getCounts() {
      const counts = { All: ALL_CROPS.length };
      this.CATEGORIES.slice(1).forEach((cat) => {
        counts[cat] = ALL_CROPS.filter((c) => c.category === cat).length;
      });
      return counts;
    },

    search(query = '', category = 'All') {
      const q = (query || '').trim().toLowerCase();
      return ALL_CROPS.filter((item) => {
        if (category && category !== 'All' && item.category !== category) {
          return false;
        }
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.commonDiseases.toLowerCase().includes(q) ||
          (item.localName && item.localName.hi && item.localName.hi.toLowerCase().includes(q)) ||
          (item.localName && item.localName.kn && item.localName.kn.toLowerCase().includes(q))
        );
      });
    }
  };

  window.CROPS_DB = ALL_CROPS;
  window.CropsDatabase = CropsDatabase;
})();
