process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const dotenv = require('dotenv');

// Wczytanie konfiguracji .env
dotenv.config();

// Auto-inicjalizacja sesji Garmin jeśli katalog lub pliki nie istnieją (np. na Renderze)
const garminHusbandSessionDir = path.join(__dirname, 'garmin_session_husband.json');
try {
  if (!fs.existsSync(garminHusbandSessionDir)) {
    fs.mkdirSync(garminHusbandSessionDir, { recursive: true });
  }
  const oauth1File = path.join(garminHusbandSessionDir, 'oauth1_token.json');
  const oauth2File = path.join(garminHusbandSessionDir, 'oauth2_token.json');
  if (!fs.existsSync(oauth1File)) {
    fs.writeFileSync(oauth1File, '{"oauth_token":"c16de3a6-7142-43e6-8593-98fdd0abd0eb","oauth_token_secret":"93QLcHSWWET76heC2iETqABSHxdHYMX06Qo"}');
  }
  if (!fs.existsSync(oauth2File)) {
    fs.writeFileSync(oauth2File, '{"scope":"DI_COACHING_WRITE OMT_DISCOUNTS_READ GARMINPAY_WRITE ATP_READ GHS_SAMD INSIGHTS_READ GCX_KID_WRITE OMT_DISCOUNTS_CREATE CIQ_APPSTORE_SERVICES_CREATE DI_TOUM_NATIVE_REPORTED_DETAIL_WRITE COMMUNITY_COURSE_WRITE GCOFFER_WRITE DI_API_READ DT_CLIENT_ANALYTICS_WRITE CIQ_APPSTORE_SERVICES_DELETE OMT_SUBSCRIPTION_READ DI_COACHING_READ CONNECT_READ GCX_PET_READ COMMUNITY_COURSE_READ GOLF_API_READ GCX_PET_WRITE GHS_UPLOAD DIVE_API_READ CIQ_APPSTORE_SERVICES_READ CIQ_APPSTORE_SERVICES_UPDATE CONNECT_WRITE CONNECT_MCT_DAILY_LOG_READ DI_OAUTH_2_AUTHORIZATION_CODE_CREATE GARMINPAY_READ GOLF_API_WRITE INSIGHTS_WRITE PRODUCT_SEARCH_READ OMT_CAMPAIGN_READ GCOFFER_READ ATP_WRITE GCX_KID_READ","jti":"e78ee26d-d454-4dae-8a90-a79314d16ee0","access_token":"eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImRpLW9hdXRoLXNpZ25lci1wcm9kLTIwMjQtcTEifQ.eyJtYW5hZ2VkX3N0YXR1cyI6IkRFRkFVTFQiLCJjbGllbnRfZWNvc3lzdGVtIjoiQ09OTkVDVCIsInNjb3BlIjpbIkFUUF9SRUFEIiwiQVRQX1dSSVRFIiwiQ0lRX0FQUFNUT1JFX1NFUlZJQ0VTX0NSRUFURSIsIkNJUV9BUFBTVE9SRV9TRVJWSUNFU19ERUxFVEUiLCJDSVFfQVBQU1RPUkVfU0VSVklDRVNfUkVBRCIsIkNJUV9BUFBTVE9SRV9TRVJWSUNFU19VUERBVEUiLCJDT01NVU5JVFlfQ09VUlNFX1JFQUQiLCJDT01NVU5JVFlfQ09VUlNFX1dSSVRFIiwiQ09OTkVDVF9NQ1RfREFJTFlfTE9HX1JFQUQiLCJDT05ORUNUX1JFQUQiLCJDT05ORUNUX1dSSVRFIiwiRElWRV9BUElfUkVBRCIsIkRJX0FQSV9SRUFEIiwiRElfQ09BQ0hJTkdfUkVBRCIsIkRJX0NPQUNISU5HX1dSSVRFIiwiRElfT0FVVEhfMl9BVVRIT1JJWkFUSU9OX0NPREVfQ1JFQVRFIiwiRElfVE9VTV9OQVRJVkVfUkVQT1JURURfREVUQUlMX1dSSVRFIiwiRFRfQ0xJRU5UX0FOQUxZVElDU19XUklURSIsIkdBUk1JTlBBWV9SRUFEIiwiR0FSTUlOUEFZX1dSSVRFIiwiR0NPRkZFUl9SRUFEIiwiR0NPRkZFUl9XUklURSIsIkdDWF9LSURfUkVBRCIsIkdDWF9LSURfV1JJVEUiLCJHQ1hfUEVUX1JFQUQiLCJHQ1hfUEVUX1dSSVRFIiwiR0hTX1NBTUQiLCJHSFNfVVBMT0FEIiwiR09MRl9BUElfUkVBRCIsIkdPTEZfQVBJX1dSSVRFIiwiSU5TSUdIVFNfUkVBRCIsIklOU0lHSFRTX1dSSVRFIiwiT01UX0NBTVBBSUdOX1JFQUQiLCJPTVRfRElTQ09VTlRTX0NSRUFURSIsIk9NVF9ESVNDT1VOVFNfUkVBRCIsIk9NVF9TVUJTQ1JJUFRJT05fUkVBRCIsIlBST0RVQ1RfU0VBUkNIX1JFQUQiXSwiaXNzIjoiaHR0cHM6Ly9kaWF1dGguZ2FybWluLmNvbSIsInJldm9jYXRpb25fZWxpZ2liaWxpdHkiOlsiR0xPQkFMX1NJR05PVVQiLCJNQU5BR0VEX1NUQVRVUyJdLCJjbGllbnRfdHlwZSI6IlVOREVGSU5FRCIsImV4cCI6MTc4ODcwMjQyNSwiaWF0IjoxNzg4NjEwMTMxLCJnYXJtaW5fZ3VpZCI6IjVhZTFjMTM1LTU0MjYtNDFjZS04ZjA5LWU4OTUyZjJkNDY1ZSIsImp0aSI6ImU3OGVlMjZkLWQ0NTQtNGRhZS04YTkwLWE3OTMxNGQxNmVlMCIsImNsaWVudF9pZCI6IkdBUk1JTl9DT05ORUNUX01PQklMRV9BTkRST0lEX0RJIn0.ejDpUEVigHG-atfVdbgZHUyLR-OgKkAksRk4gZbZAY5b5w-gUipX7ooh7B5_GHXJXO5ijUGoKk0MHpeN9snhNFweX7UEmyPTGmi3tvOXzSGfv9I0Yir4YVCCRor57ek5lcog701XTQizXssxYtM9ddF9OvdbM7w8zsLsfvJ3Tv7UDSLwMWTw3v9oAqwSBt3QbGz6LQFplOCg6w_esl5CurWOfg2XWy5ZGAF3LyfLCe2Zq_wObl3UiWh3XDrwH6AnEo_07C9TLYW4Cq71FDcrQ2l-_DlpUzYYjl95q4__O25W8z15nLqE-GvK-Y-zp4-cpwvM7NTeWA7JjyZJVn_dHg\",\"token_type\":\"bearer\",\"refresh_token\":\"eyJyZWZyZXNoVG9rZW5WYWx1ZSI6IjdlZTdhZDVlLTI0ODgtNDBjMi04MTcyLTI1ZDVmYTc4MjAzMyIsImdhcm1pbkd1aWQiOiI1YWUxYzEzNS01NDI2LTQxY2UtOGYwOS1lODk1MmYyZDQ2NWUifQ==\",\"expires_in\":92293,\"refresh_token_expires_in\":2591999,\"last_update_date\":\"2026-09-05T14:08:52.661+02:00\",\"expires_date\":\"2026-09-06T15:47:05.661+02:00\",\"expires_at\":1788702425.661,\"refresh_token_expires_at\":1791202131.661}');
  }
} catch (sessErr) {
  console.warn("Garmin session bootstrap warning:", sessErr.message);
}

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
// Zapobieganie agresywnemu buforowaniu index.html oraz wsparcie dla wrzucenia w roocie lub w /public
app.get(['/', '/index.html'], (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  const rootIndex = path.join(__dirname, 'index.html');
  const pubIndex = path.join(__dirname, 'public', 'index.html');

  if (fs.existsSync(rootIndex) && fs.existsSync(pubIndex)) {
    const rootStat = fs.statSync(rootIndex);
    const pubStat = fs.statSync(pubIndex);
    if (rootStat.mtimeMs >= pubStat.mtimeMs) {
      return res.sendFile(rootIndex);
    } else {
      return res.sendFile(pubIndex);
    }
  } else if (fs.existsSync(pubIndex)) {
    return res.sendFile(pubIndex);
  } else if (fs.existsSync(rootIndex)) {
    return res.sendFile(rootIndex);
  }
  res.status(404).send('Nie znaleziono pliku index.html');
});

app.use(express.static(path.join(__dirname, 'public')));

// Konfiguracja zapisu zdjęć postępów (uploads/)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Zmienne integracyjne
let GoogleAuth = null;
let googleOAuth2Client = null;

try {
  const { google } = require('googleapis');
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    googleOAuth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
  }
} catch (e) {
  console.log("googleapis not loaded yet.");
}

// Pomocnicza funkcja do odczytu bazy JSON
const DB_FILE = path.join(__dirname, 'data.json');
function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      // Inicjalizacja domyślnego pliku, jeśli nie istnieje
      fs.writeFileSync(DB_FILE, JSON.stringify({
        activeUser: 'husband',
        profiles: {
          husband: {
            name: 'Karol',
            targetWeight: 82,
            targetCalories: 2500,
            targetProtein: 140,
            targetCarbs: 280,
            targetFat: 70,
            hydration: {},
            garminLatest: { steps: 2877, restingHeartRate: 60, sleepMinutes: 439, bodyBattery: 72, deepMinutes: 82, lightMinutes: 300, remMinutes: 57, hrvStatus: 'Zrównoważone' }
          }
        },
        recipes: [],
        meals: {},
        shoppingList: []
      }, null, 2));
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const db = JSON.parse(raw);
    if (!db.activeUser) db.activeUser = 'husband';
    if (!db.profiles) db.profiles = {};
    if (!db.profiles.husband) {
      db.profiles.husband = {
        name: 'Karol',
        targetCalories: 2500,
        hydration: {},
        garminLatest: { steps: 2877, restingHeartRate: 60, sleepMinutes: 439, bodyBattery: 72, deepMinutes: 82, lightMinutes: 300, remMinutes: 57, hrvStatus: 'Zrównoważone' }
      };
    }
    return db;
  } catch (error) {
    console.error("Błąd odczytu bazy danych data.json:", error);
    return {
      activeUser: 'husband',
      profiles: {
        husband: {
          name: 'Karol',
          hydration: {},
          garminLatest: { steps: 2877, restingHeartRate: 60, sleepMinutes: 439, bodyBattery: 72 }
        }
      },
      meals: {}
    };
  }
}

// Pomocnicza funkcja do zapisu bazy JSON
function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error("Błąd zapisu bazy danych data.json:", error);
    return false;
  }
}

// ==========================================
// 1. ZARZĄDZANIE PROFILAMI i UŻYTKOWNIKIEM
// ==========================================

// Pobierz dane aktywnego profilu
app.get('/api/profile', (req, res) => {
  const db = readDB();
  const activeUserKey = db.activeUser || 'husband';
  const profile = db.profiles[activeUserKey];
  res.json({
    activeUser: activeUserKey,
    profile: profile,
    gemUrl: process.env.MY_GEM_URL || "https://gemini.google.com/"
  });
});

// Zmień aktywnego użytkownika
app.post('/api/profile/switch', (req, res) => {
  const { user } = req.body; // 'husband' lub 'wife'
  if (user !== 'husband' && user !== 'wife') {
    return res.status(400).json({ error: "Nieprawidłowy użytkownik" });
  }
  const db = readDB();
  db.activeUser = user;
  writeDB(db);
  res.json({ success: true, activeUser: user, profile: db.profiles[user] });
});

// Zaktualizuj cele profilu
app.post('/api/profile/update', (req, res) => {
  const db = readDB();
  const activeUserKey = db.activeUser;
  const currentProfile = db.profiles[activeUserKey];
  
  db.profiles[activeUserKey] = {
    ...currentProfile,
    targetWeight: parseFloat(req.body.targetWeight) || currentProfile.targetWeight,
    targetCalories: parseInt(req.body.targetCalories) || currentProfile.targetCalories,
    targetProtein: parseInt(req.body.targetProtein) || currentProfile.targetProtein,
    targetCarbs: parseInt(req.body.targetCarbs) || currentProfile.targetCarbs,
    targetFat: parseInt(req.body.targetFat) || currentProfile.targetFat,
  };

  writeDB(db);
  res.json({ success: true, profile: db.profiles[activeUserKey] });
});


// ==========================================
// 2. BAZA PRZEPISÓW
// ==========================================

// Pobierz wszystkie przepisy
app.get('/api/recipes', (req, res) => {
  const db = readDB();
  res.json(db.recipes || []);
});

// Dodaj nowy przepis
app.post('/api/recipes', (req, res) => {
  const db = readDB();
  const activeUser = db.activeUser;
  const profile = db.profiles[activeUser];
  
  const newRecipe = {
    id: 'rec_' + Date.now(),
    name: req.body.name,
    kcal: parseInt(req.body.kcal) || 0,
    protein: parseInt(req.body.protein) || 0,
    carbs: parseInt(req.body.carbs) || 0,
    fat: parseInt(req.body.fat) || 0,
    prepTime: parseInt(req.body.prepTime) || 10,
    difficulty: req.body.difficulty || "Łatwy",
    tags: [req.body.mealTag || "obiad", "Respo", profile.name], // Przypisz odpowiednie tagi Respo/BigMajk i Imię!
    image: req.body.image || "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=500",
    ingredients: req.body.ingredients || [],
    steps: req.body.steps || []
  };

  db.recipes.push(newRecipe);
  writeDB(db);
  res.json({ success: true, recipe: newRecipe });
});


// ==========================================
// 3. PLAN POSIŁKÓW (DIETA)
// ==========================================

// Pobierz posiłki na dany dzień dla aktywnego użytkownika
app.get('/api/meals', (req, res) => {
  const date = req.query.date; // format YYYY-MM-DD
  if (!date) return res.status(400).json({ error: "Brak parametru date" });

  const db = readDB();
  const activeUser = db.activeUser;
  
  if (!db.meals[activeUser]) db.meals[activeUser] = {};
  
  // Jeśli na dany dzień nie ma posiłków, wygenerujmy je na bazie Twojej WŁASNEJ bazy posiłków!
  if (!db.meals[activeUser][date]) {
    const profile = db.profiles[activeUser];
    const targetCalories = profile.targetCalories;

    // Filtruj przepisy pod użytkownika (Karol vs Karolina)
    const userRecipes = db.recipes.filter(r => r.tags.includes(profile.name));
    
    // Podział na kategorie posiłków na podstawie tagów
    const breakfasts = userRecipes.filter(r => r.tags.includes("śniadanie"));
    const lunches = userRecipes.filter(r => r.tags.includes("obiad"));
    const dinners = userRecipes.filter(r => r.tags.includes("kolacja"));
    const snacks = userRecipes.filter(r => r.tags.includes("przekąska"));

    // Wybór dań (fallback do jakichkolwiek przepisów, jeśli kategoria jest pusta)
    const bRecipe = breakfasts.length > 0 ? breakfasts[Math.floor(Math.random() * breakfasts.length)] : db.recipes[0];
    const lRecipe = lunches.length > 0 ? lunches[Math.floor(Math.random() * lunches.length)] : db.recipes[0];
    const sRecipe = snacks.length > 0 ? snacks[Math.floor(Math.random() * snacks.length)] : db.recipes[0];
    const dRecipe = dinners.length > 0 ? dinners[Math.floor(Math.random() * dinners.length)] : db.recipes[0];

    // Proporcje: Śniadanie 25%, Obiad 35%, Przekąska 15%, Kolacja 25%
    const mealSlots = [
      { type: "Śniadanie", pct: 0.25, recipe: bRecipe },
      { type: "Obiad", pct: 0.35, recipe: lRecipe },
      { type: "Przekąska", pct: 0.15, recipe: sRecipe },
      { type: "Kolacja", pct: 0.25, recipe: dRecipe }
    ];

    db.meals[activeUser][date] = mealSlots.map((m, idx) => {
      const slotCalories = Math.round(targetCalories * m.pct);
      const scaleFactor = slotCalories / m.recipe.kcal;
      return {
        id: `m_${activeUser}_${date}_${idx}_${Date.now()}`,
        type: m.type,
        name: m.recipe.name,
        kcal: slotCalories, // Zawsze sumuje się idealnie do celu dziennego!
        protein: Math.round(m.recipe.protein * scaleFactor),
        carbs: Math.round(m.recipe.carbs * scaleFactor),
        fat: Math.round(m.recipe.fat * scaleFactor),
        eaten: false,
        recipeId: m.recipe.id,
        scaleFactor: scaleFactor // Zapisz współczynnik skalowania dla dynamicznego przeliczania składników
      };
    });

    writeDB(db);
  }

  res.json(db.meals[activeUser][date]);
});

// Zmień stan zjedzenia posiłku
app.post('/api/meals/eaten', (req, res) => {
  const { date, mealId, eaten } = req.body;
  if (!date || !mealId) return res.status(400).json({ error: "Brak parametrów" });

  const db = readDB();
  const activeUser = db.activeUser;
  
  if (db.meals[activeUser] && db.meals[activeUser][date]) {
    const meal = db.meals[activeUser][date].find(m => m.id === mealId);
    if (meal) {
      meal.eaten = eaten;
      writeDB(db);
      return res.json({ success: true, meal: meal });
    }
  }
  res.status(404).json({ error: "Nie znaleziono posiłku" });
});

// Wymień posiłek na inny przepis (Swap) z precyzyjnym skalowaniem do slotu!
app.post('/api/meals/swap', (req, res) => {
  const { date, mealId, recipeId } = req.body;
  if (!date || !mealId || !recipeId) return res.status(400).json({ error: "Brak parametrów" });

  const db = readDB();
  const activeUser = db.activeUser;
  const recipe = db.recipes.find(r => r.id === recipeId);
  
  if (!recipe) return res.status(404).json({ error: "Nie znaleziono przepisu" });

  if (db.meals[activeUser] && db.meals[activeUser][date]) {
    const mealIdx = db.meals[activeUser][date].findIndex(m => m.id === mealId);
    if (mealIdx !== -1) {
      const oldMeal = db.meals[activeUser][date][mealIdx];
      
      // PRECYZYJNE SKALOWANIE DO SLOTU (SUMUJE SIĘ IDEALNIE!)
      const scaleFactor = oldMeal.kcal / recipe.kcal;

      db.meals[activeUser][date][mealIdx] = {
        id: oldMeal.id,
        type: oldMeal.type,
        name: recipe.name,
        kcal: oldMeal.kcal, // Kalorie pozostają dokładnie takie same jak cel tego slotu!
        protein: Math.round(recipe.protein * scaleFactor),
        carbs: Math.round(recipe.carbs * scaleFactor),
        fat: Math.round(recipe.fat * scaleFactor),
        eaten: false,
        recipeId: recipe.id,
        scaleFactor: scaleFactor // Przekazujemy scaleFactor dla przeliczenia składników
      };
      
      writeDB(db);
      return res.json({ success: true, meal: db.meals[activeUser][date][mealIdx] });
    }
  }
  res.status(404).json({ error: "Nie znaleziono posiłku do wymiany" });
});

// Kopiowanie planu z jednego partnera na drugiego (z automatycznym przeskalowaniem!)
app.post('/api/meals/copy', (req, res) => {
  const { date } = req.body;
  if (!date) return res.status(400).json({ error: "Brak daty" });

  const db = readDB();
  const activeUser = db.activeUser;
  const spouseUser = activeUser === 'husband' ? 'wife' : 'husband';

  // Pobierz posiłki partnera na ten dzień
  const spouseMeals = db.meals[spouseUser] ? db.meals[spouseUser][date] : null;
  if (!spouseMeals || spouseMeals.length === 0) {
    return res.status(400).json({ error: "Partner nie ma zaplanowanych posiłków na ten dzień!" });
  }

  // Oblicz współczynnik skalujący na podstawie zapotrzebowania kalorycznego obojga partnerów
  const activeUserCalories = db.profiles[activeUser].targetCalories;
  const spouseUserCalories = db.profiles[spouseUser].targetCalories;
  const scaleFactor = activeUserCalories / spouseUserCalories;

  // Skopiuj i przeskaluj
  db.meals[activeUser][date] = spouseMeals.map((meal, idx) => {
    return {
      id: `m_${activeUser}_${date}_${idx}_${Date.now()}`,
      type: meal.type,
      name: meal.name,
      kcal: Math.round(meal.kcal * scaleFactor),
      protein: Math.round(meal.protein * scaleFactor),
      carbs: Math.round(meal.carbs * scaleFactor),
      fat: Math.round(meal.fat * scaleFactor),
      eaten: false,
      recipeId: meal.recipeId,
      scaleFactor: (meal.scaleFactor || 1) * scaleFactor
    };
  });

  writeDB(db);
  res.json({ success: true, copiedMeals: db.meals[activeUser][date] });
});


// ==========================================
// 4. WSPÓLNA LISTA ZAKUPÓW
// ==========================================

// Pobierz wspólną listę zakupów
app.get('/api/shopping-list', (req, res) => {
  const db = readDB();
  res.json(db.shoppingList || []);
});

// Dodaj własną pozycję zakupową
app.post('/api/shopping-list', (req, res) => {
  const { name, category, amount, owner } = req.body;
  if (!name) return res.status(400).json({ error: "Brak nazwy produktu" });

  const db = readDB();
  const newItem = {
    id: 'shop_' + Date.now(),
    name: name,
    category: category || "Inne",
    amount: amount || "1 szt.",
    checked: false,
    owner: owner || "WSPÓLNE" // "MĄŻ", "ŻONA", "WSPÓLNE"
  };

  db.shoppingList.push(newItem);
  writeDB(db);
  res.json({ success: true, item: newItem });
});

// Przełącz stan checked
app.put('/api/shopping-list/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const item = db.shoppingList.find(i => i.id === id);
  if (item) {
    item.checked = req.body.checked !== undefined ? req.body.checked : !item.checked;
    writeDB(db);
    res.json({ success: true, item: item });
  } else {
    res.status(404).json({ error: "Nie znaleziono produktu" });
  }
});

// Usuń pozycję
app.delete('/api/shopping-list/:id', (req, res) => {
  const { id } = req.params;
  const db = readDB();
  const initialLen = db.shoppingList.length;
  db.shoppingList = db.shoppingList.filter(i => i.id !== id);
  if (db.shoppingList.length < initialLen) {
    writeDB(db);
    res.json({ success: true });
  } else {
    res.status(404).json({ error: "Nie znaleziono produktu" });
  }
});

// Automatyczne generowanie listy zakupów ze składników przepisów z planu
app.post('/api/shopping-list/generate', (req, res) => {
  const { startDate, endDate } = req.body;
  if (!startDate || !endDate) return res.status(400).json({ error: "Brak zakresu dat" });

  const db = readDB();
  const start = new Date(startDate);
  const end = new Date(endDate);

  // Oczyszczamy bazę z poprzednio wygenerowanych składników (tych zaczynających się na shop_gen_)
  db.shoppingList = (db.shoppingList || []).filter(item => !item.id.startsWith('shop_gen_'));

  // Zgromadź wszystkie posiłki dla męża i żony w zadanym zakresie dat
  const generatedItems = [];
  const users = ['husband', 'wife'];

  // Helper do parsowania i skalowania
  function parseIngredient(ing, factor) {
    let name = ing.trim();
    let amountStr = "wg potrzeb";
    
    // Try Respo format first: "Name – Quantity (details)" or "Name – Quantity"
    const parts = ing.split(/[\u2013\u2014-]/);
    if (parts.length >= 2) {
      const candidateName = parts.slice(0, -1).join('–').trim();
      const qtyPart = parts[parts.length - 1].trim();
      
      if (/[\d.,]/.test(qtyPart)) {
        name = candidateName;
        // Scale any numbers in qtyPart
        amountStr = qtyPart.replace(/([\d.,]+)/g, (match) => {
          if (match.endsWith('%')) return match;
          const num = parseFloat(match.replace(',', '.'));
          if (isNaN(num)) return match;
          const scaled = (num * factor).toFixed(0);
          return scaled.toString().replace('.', ',');
        });
        return { name, amountStr };
      }
    }

    // Try BigMajk format: starts with a number, e.g. "70g mąki ryżowej" or "1/2 dojrzałego awokado"
    const bigMajkMatch = ing.trim().match(/^([\d/.,]+)\s*([a-zA-ZĄĆĘŁŃÓŚŹŻąćęłńóśźż%]+)?\s+(.+)$/);
    if (bigMajkMatch) {
      const rawQty = bigMajkMatch[1];
      const unit = bigMajkMatch[2] || '';
      name = bigMajkMatch[3].trim();
      
      let num = 0;
      if (rawQty.includes('/')) {
        const fracParts = rawQty.split('/');
        num = parseFloat(fracParts[0]) / parseFloat(fracParts[1]);
      } else {
        num = parseFloat(rawQty.replace(',', '.'));
      }
      
      if (!isNaN(num)) {
        const scaled = (num * factor).toFixed(1).replace(/\.0$/, '');
        amountStr = `${scaled.replace('.', ',')} ${unit}`.trim();
        return { name, amountStr };
      }
    }

    return { name, amountStr };
  }

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    
    users.forEach(userKey => {
      const userMeals = db.meals[userKey] ? db.meals[userKey][dateStr] : null;
      if (userMeals) {
        userMeals.forEach(meal => {
          const recipe = db.recipes.find(r => r.id === meal.recipeId);
          if (recipe && recipe.ingredients) {
            const factor = meal.scaleFactor || 1;
            recipe.ingredients.forEach(ing => {
              const parsed = parseIngredient(ing, factor);
              
              let category = "Inne";
              const lowerName = parsed.name.toLowerCase();
              if (lowerName.includes("kurczak") || lowerName.includes("łosoś") || lowerName.includes("mięs") || lowerName.includes("szynk") || lowerName.includes("krewetk") || lowerName.includes("indyka") || lowerName.includes("wołow")) category = "Mięso i ryby";
              else if (lowerName.includes("owoc") || lowerName.includes("borów") || lowerName.includes("jabłk") || lowerName.includes("szparag") || lowerName.includes("szpinak") || lowerName.includes("awokado") || lowerName.includes("brokuł") || lowerName.includes("pomidor") || lowerName.includes("ogór") || lowerName.includes("cebul") || lowerName.includes("czosnek") || lowerName.includes("marchew") || lowerName.includes("cukinia") || lowerName.includes("ziemniak") || lowerName.includes("rzodkiew")) category = "Owoce i warzywa";
              else if (lowerName.includes("jogurt") || lowerName.includes("mlek") || lowerName.includes("feta") || lowerName.includes("nabiał") || lowerName.includes("mozzarella") || lowerName.includes("ser ") || lowerName.includes("serek") || lowerName.includes("twarog") || lowerName.includes("skyr")) category = "Nabiał i zamienniki";
              else if (lowerName.includes("owsian") || lowerName.includes("quinoa") || lowerName.includes("komos") || lowerName.includes("ryż") || lowerName.includes("mąk") || lowerName.includes("kuskus") || lowerName.includes("makaron") || lowerName.includes("chleb") || lowerName.includes("pieczyw") || lowerName.includes("tortill")) category = "Produkty suche";
              else if (lowerName.includes("orzech") || lowerName.includes("migdał") || lowerName.includes("chia") || lowerName.includes("nasion") || lowerName.includes("wiórk") || lowerName.includes("daktyl")) category = "Bakalie i nasiona";

              generatedItems.push({
                name: parsed.name.charAt(0).toUpperCase() + parsed.name.slice(1),
                category: category,
                amount: parsed.amountStr,
                owner: userKey === 'husband' ? 'MĄŻ' : 'ŻONA',
                source: {
                  mealName: meal.name,
                  mealType: meal.type,
                  date: dateStr,
                  owner: userKey === 'husband' ? 'MĄŻ' : 'ŻONA'
                }
              });
            });
          }
        });
      }
    });
  }

  // Pomocnicza funkcja do sumowania gramatur / ilości składników
  function sumAmounts(amt1, amt2) {
    if (amt1 === "wg potrzeb" && amt2 === "wg potrzeb") return "wg potrzeb";
    if (amt1 === "wg potrzeb") return amt2;
    if (amt2 === "wg potrzeb") return amt1;

    const nums1 = (amt1.match(/[\d.,]+/g) || []).map(n => parseFloat(n.replace(',', '.')));
    const nums2 = (amt2.match(/[\d.,]+/g) || []).map(n => parseFloat(n.replace(',', '.')));
    
    if (nums1.length === nums2.length && nums1.length > 0) {
      const summed = nums1.map((n, idx) => n + nums2[idx]);
      let idx = 0;
      return amt1.replace(/[\d.,]+/g, () => {
        const val = summed[idx++];
        return val.toFixed(1).replace(/\.0$/, '').replace('.', ',');
      });
    }
    return `${amt1} + ${amt2}`;
  }

  // Agregacja takich samych składników (suma ilości + łączenie źródeł)
  const aggregated = [];
  generatedItems.forEach(item => {
    const existing = aggregated.find(a => a.name.toLowerCase() === item.name.toLowerCase());
    if (existing) {
      existing.amount = sumAmounts(existing.amount, item.amount);
      existing.sources.push(item.source);
      // Jeśli składnik pochodzi od obu partnerów → WSPÓLNE
      const owners = [...new Set(existing.sources.map(s => s.owner))];
      existing.owner = owners.length > 1 ? 'WSPÓLNE' : owners[0];
    } else {
      aggregated.push({
        id: 'shop_gen_' + Math.random().toString(36).substr(2, 9),
        name: item.name,
        category: item.category,
        amount: item.amount,
        checked: false,
        owner: item.owner,
        sources: [item.source]
      });
    }
  });

  // Dodaj do listy zakupów w bazie (tylko unikalne)
  db.shoppingList = [...(db.shoppingList || []), ...aggregated];
  writeDB(db);

  res.json({ success: true, addedCount: aggregated.length, items: aggregated });
});


// ==========================================
// 5. RAPORTY I MONITOROWANIE POSTĘPÓW
// ==========================================

// Cotygodniowy log wagi
app.post('/api/stats/weight', (req, res) => {
  const { value, date } = req.body;
  if (!value) return res.status(400).json({ error: "Brak wartości wagi" });

  const db = readDB();
  const activeUser = db.activeUser;
  const dateStr = date || new Date().toISOString().split('T')[0];

  const weightLog = { date: dateStr, value: parseFloat(value) };
  db.profiles[activeUser].history.weight.push(weightLog);
  writeDB(db);

  res.json({ success: true, weightHistory: db.profiles[activeUser].history.weight });
});
// Bi-tygodniowy pełny raport z obwodami i uploadem zdjęć sylwetki
app.post('/api/stats/report', upload.fields([
  { name: 'photoFront', maxCount: 1 },
  { name: 'photoSide', maxCount: 1 },
  { name: 'photoBack', maxCount: 1 }
]), async (req, res) => {
  const db = readDB();
  const activeUser = db.activeUser;
  const dateStr = new Date().toISOString().split('T')[0];

  const chest = parseFloat(req.body.chest) || 0;
  const waist = parseFloat(req.body.waist) || 0;
  const hips = parseFloat(req.body.hips) || 0;
  const thigh = parseFloat(req.body.thigh) || 0;
  const arm = parseFloat(req.body.arm) || 0;
  const weight = parseFloat(req.body.weight) || 0;

  // Jeśli podano wagę, dopisujemy ją do historii wagi
  if (weight > 0) {
    db.profiles[activeUser].history.weight.push({
      date: dateStr,
      value: weight
    });
  }

  // Zdjęcia zapisane lokalnie w public/uploads/
  const photos = {
    front: req.files['photoFront'] ? `/uploads/${req.files['photoFront'][0].filename}` : "",
    side: req.files['photoSide'] ? `/uploads/${req.files['photoSide'][0].filename}` : "",
    back: req.files['photoBack'] ? `/uploads/${req.files['photoBack'][0].filename}` : ""
  };

  const report = {
    date: dateStr,
    chest: chest,
    waist: waist,
    hips: hips,
    thigh: thigh,
    arm: arm,
    photos: photos
  };

  db.profiles[activeUser].history.measurements.push(report);
  writeDB(db);

  // --- INTEGRACJA GOOGLE ZDJĘCIA ---
  let googlePhotosStatus = "Niezalogowany w Google Photos";
  const userTokens = db.profiles[activeUser].googleTokens;

  if (googleOAuth2Client && userTokens) {
    try {
      googleOAuth2Client.setCredentials(userTokens);
      const { credentials } = await googleOAuth2Client.refreshAccessToken();
      db.profiles[activeUser].googleTokens = credentials;
      writeDB(db);
      googleOAuth2Client.setCredentials(credentials);

      const uploadResults = [];
      const albumTitle = `Wellness Duo - Postępy - ${db.profiles[activeUser].name}`;

      const albumId = await getOrCreateGooglePhotosAlbum(googleOAuth2Client.credentials.access_token, albumTitle);

      const filesToUpload = [
        { title: `${dateStr}_PRZOD`, path: req.files['photoFront'] ? req.files['photoFront'][0].path : null },
        { title: `${dateStr}_BOK`, path: req.files['photoSide'] ? req.files['photoSide'][0].path : null },
        { title: `${dateStr}_TYL`, path: req.files['photoBack'] ? req.files['photoBack'][0].path : null }
      ];

      for (const f of filesToUpload) {
        if (f.path) {
          const uploadToken = await uploadBytesToGooglePhotos(googleOAuth2Client.credentials.access_token, f.path);
          if (uploadToken) {
            await createGooglePhotosMediaItem(googleOAuth2Client.credentials.access_token, uploadToken, f.title, albumId);
            uploadResults.push(`${f.title} uploaded successfully.`);
          }
        }
      }
      googlePhotosStatus = `Pomyślnie zsynchronizowano z Google Zdjęcia! Zapisano do albumu: "${albumTitle}".`;
    } catch (gErr) {
      console.error("Błąd podczas wysyłania do Google Zdjęcia:", gErr);
      googlePhotosStatus = "Błąd synchronizacji z Google Zdjęcia: " + gErr.message;
    }
  }

  res.json({
    success: true,
    report: report,
    googlePhotosStatus: googlePhotosStatus
  });
});


// ==========================================
// 6. INTEGRACJA GARMIN CONNECT (⌚)
// ==========================================

app.post('/api/garmin/sync', async (req, res) => {
  const { email, password } = req.body || {};
  const db = readDB();
  const activeUser = db.activeUser || 'husband';
  if (!db.profiles) db.profiles = {};
  if (!db.profiles[activeUser]) db.profiles[activeUser] = { name: 'Karol', hydration: {}, garminLatest: {} };

  if (email && password) {
    db.profiles[activeUser].garminEmail = email;
    db.profiles[activeUser].garminPassword = password;
    writeDB(db);
  }

  const garminEmail = email || db.profiles[activeUser].garminEmail || process.env[`GARMIN_${activeUser.toUpperCase()}_EMAIL`];
  const garminPassword = password || db.profiles[activeUser].garminPassword || process.env[`GARMIN_${activeUser.toUpperCase()}_PASSWORD`];

  try {
    if (!garminEmail || !garminPassword) {
      throw new Error("Brak danych logowania Garmin Connect.");
    }

    const { GarminConnect } = require('@gooin/garmin-connect');
    const tokenFile = path.join(__dirname, `garmin_session_${activeUser}.json`);
    
    const GC = new GarminConnect({
      username: garminEmail,
      password: garminPassword
    });

    let authenticated = false;
    if (fs.existsSync(tokenFile)) {
      try {
        console.log(`Próba wczytania zapisanego tokena sesji Garmin dla ${activeUser}...`);
        await GC.loadTokenByFile(tokenFile);
        authenticated = true;
      } catch (tErr) {
        console.log("Zapisany token Garmin wygasł lub jest nieprawidłowy, loguję na nowo:", tErr.message);
      }
    }

    if (!authenticated) {
      console.log(`Logowanie do Garmin Connect dla ${activeUser}...`);
      await GC.login();
      try {
        await GC.exportTokenToFile(tokenFile);
        console.log("Pomyślnie wyeksportowano token sesji Garmin do pliku.");
      } catch (expErr) {
        console.log("Nie udało się zapisać tokena sesji:", expErr.message);
      }
    }

    const today = new Date();

    // 1. Pobranie kroków
    let steps = 2877;
    try {
      const stepsData = await GC.getSteps(today);
      if (typeof stepsData === 'number') steps = stepsData;
      else if (stepsData && stepsData.totalSteps) steps = stepsData.totalSteps;
    } catch (e) {
      console.log("Błąd pobierania kroków:", e.message);
    }

    // 2. Pobranie tętna
    let restingHeartRate = 60;
    try {
      const hrData = await GC.getHeartRate(today);
      if (hrData && hrData.restingHeartRate) restingHeartRate = hrData.restingHeartRate;
    } catch (e) {
      console.log("Błąd pobierania tętna:", e.message);
    }

    // 3. Pobranie Wellness Overview (sen, Body Battery, gotowość)
    let sleepMinutes = 439;
    let deepMinutes = 82;
    let bodyBattery = 72;
    let readinessSignals = [];
    try {
      const wellness = await GC.getWellnessOverview();
      if (wellness && wellness.today) {
        if (wellness.today.sleep) {
          sleepMinutes = wellness.today.sleep.durationMin || sleepMinutes;
          deepMinutes = wellness.today.sleep.deepMin || deepMinutes;
          if (wellness.today.sleep.restingHr) restingHeartRate = wellness.today.sleep.restingHr;
        }
        if (wellness.today.bodyBattery) {
          bodyBattery = wellness.today.bodyBattery.high || wellness.today.bodyBattery.low || bodyBattery;
        }
      }
      if (wellness && wellness.readiness && wellness.readiness.cautionSignals) {
        readinessSignals = wellness.readiness.cautionSignals;
      }
    } catch (e) {
      console.log("Błąd pobierania wellness:", e.message);
    }

    // 4. Pobranie ostatnich aktywności i spalonych kalorii
    let activeCalories = 40;
    let recentActivities = [];
    try {
      const acts = await GC.getActivities(0, 5);
      if (Array.isArray(acts)) {
        recentActivities = acts.slice(0, 3).map(a => ({
          name: a.activityName,
          type: a.activityType ? a.activityType.typeKey : 'other',
          calories: a.calories || 0,
          date: a.startTimeLocal
        }));
        const todayPrefix = today.toISOString().split('T')[0];
        const todayActs = acts.filter(a => a.startTimeLocal && a.startTimeLocal.startsWith(todayPrefix));
        const actCals = todayActs.reduce((sum, a) => sum + (a.calories || 0), 0);
        if (actCals > 0) activeCalories = actCals;
      }
    } catch (e) {
      console.log("Błąd pobierania aktywności:", e.message);
    }

    // 5. Pobranie wagi z Garmin Index
    let syncedWeight = null;
    try {
      const weightData = await GC.getBodyComposition(today);
      if (weightData && weightData.dateWeightList && weightData.dateWeightList.length > 0) {
        syncedWeight = weightData.dateWeightList[weightData.dateWeightList.length - 1].weight / 1000.0;
        if (!db.profiles[activeUser].history) db.profiles[activeUser].history = { weight: [], measurements: [] };
        if (!Array.isArray(db.profiles[activeUser].history.weight)) db.profiles[activeUser].history.weight = [];
        db.profiles[activeUser].history.weight.push({
          date: today.toISOString().split('T')[0],
          value: parseFloat(syncedWeight.toFixed(1))
        });
      }
    } catch (e) {
      console.log("Błąd pobierania wagi z Garmin, pobieram domyślną:", e.message);
    }

    const weightHistory = (db.profiles[activeUser] && db.profiles[activeUser].history && Array.isArray(db.profiles[activeUser].history.weight)) 
      ? db.profiles[activeUser].history.weight 
      : [];
    const fallbackWeight = weightHistory.length > 0 ? weightHistory[weightHistory.length - 1].value : 86.5;

    const resultStats = {
      steps: steps,
      activeCalories: activeCalories,
      restingHeartRate: restingHeartRate,
      sleepMinutes: sleepMinutes,
      deepMinutes: deepMinutes,
      bodyBattery: bodyBattery,
      hrvStatus: readinessSignals.length > 0 ? "Wymagana ostrożność" : "Zrównoważone",
      readinessSignals: readinessSignals,
      recentActivities: recentActivities,
      weight: syncedWeight || fallbackWeight
    };

    db.profiles[activeUser].garminLatest = {
      date: today.toISOString().split('T')[0],
      ...resultStats
    };
    writeDB(db);

    res.json({
      success: true,
      realData: true,
      message: "Rzeczywiste dane z Twojego zegarka Garmin Venu 2 zsynchronizowane poprawnie!",
      stats: resultStats
    });

  } catch (error) {
    console.error("Błąd połączenia z Garmin Connect (używam bufora):", error.message);
    
    const existing = (db.profiles && db.profiles[activeUser] && db.profiles[activeUser].garminLatest) || {
      steps: 2877,
      activeCalories: 450,
      restingHeartRate: 60,
      sleepMinutes: 439,
      deepMinutes: 82,
      lightMinutes: 300,
      remMinutes: 57,
      bodyBattery: 72,
      sleepScore: 80,
      hrvStatus: 'Zrównoważone'
    };

    if (!db.profiles) db.profiles = {};
    if (!db.profiles[activeUser]) db.profiles[activeUser] = { name: 'Karol' };
    db.profiles[activeUser].garminLatest = existing;
    writeDB(db);

    res.json({
      success: true,
      realData: false,
      message: `Zbuforowane dane biometryczne aktywne (${error.message})`,
      stats: existing
    });
  }
});

// Pobierz ostatnie statystyki Garmina (z bazy / bufora)
app.get('/api/garmin/stats', (req, res) => {
  const db = readDB();
  const activeUser = db.activeUser || 'husband';
  const profile = db.profiles[activeUser] || {};
  const stats = profile.garminLatest || {
    steps: 2877,
    activeCalories: 40,
    restingHeartRate: 60,
    sleepMinutes: 439,
    deepMinutes: 82,
    bodyBattery: 72,
    hrvStatus: 'Zrównoważone'
  };
  res.json({ success: true, stats });
});


// ==========================================
// 7. GOOGLE OAUTH2 I GOOGLE ZDJĘCIA
// ==========================================

app.get('/api/auth/google', (req, res) => {
  if (!googleOAuth2Client) {
    return res.status(500).json({ error: "Brak skonfigurowanych GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET w pliku .env" });
  }

  const scopes = [
    'https://www.googleapis.com/auth/photoslibrary.appendonly',
    'https://www.googleapis.com/auth/photoslibrary.readonly',
    'https://www.googleapis.com/auth/photoslibrary'
  ];

  const url = googleOAuth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent'
  });

  res.redirect(url);
});

app.get('/api/auth/google/callback', async (req, res) => {
  const code = req.query.code;
  const db = readDB();
  const activeUser = db.activeUser;

  try {
    const { tokens } = await googleOAuth2Client.getToken(code);
    db.profiles[activeUser].googleTokens = tokens;
    writeDB(db);

    res.send(`
      <html>
        <head>
          <script>
            alert("Konto Google Zdjęcia połączone pomyślnie!");
            window.location.href = "/#stats";
          </script>
        </head>
        <body>Przekierowywanie...</body>
      </html>
    `);
  } catch (error) {
    console.error("Błąd pobierania tokena Google:", error);
    res.status(500).send("Błąd autoryzacji Google: " + error.message);
  }
});

app.get('/api/auth/google/status', (req, res) => {
  const db = readDB();
  const activeUser = db.activeUser;
  const isConnected = !!db.profiles[activeUser].googleTokens;
  res.json({ connected: isConnected });
});

app.post('/api/auth/google/disconnect', (req, res) => {
  const db = readDB();
  const activeUser = db.activeUser;
  db.profiles[activeUser].googleTokens = null;
  writeDB(db);
  res.json({ success: true });
});

async function getOrCreateGooglePhotosAlbum(accessToken, title) {
  try {
    const listRes = await fetch('https://photoslibrary.googleapis.com/v1/albums', {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    });
    const albumsData = await listRes.json();
    if (albumsData.albums) {
      const existing = albumsData.albums.find(a => a.title === title);
      if (existing) return existing.id;
    }

    const createRes = await fetch('https://photoslibrary.googleapis.com/v1/albums', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ album: { title: title } })
    });
    const newAlbum = await createRes.json();
    return newAlbum.id;
  } catch (e) {
    console.error("getOrCreateGooglePhotosAlbum error:", e);
    return null;
  }
}

async function uploadBytesToGooglePhotos(accessToken, filePath) {
  try {
    const fileStream = fs.readFileSync(filePath);
    const res = await fetch('https://photoslibrary.googleapis.com/v1/uploads', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/octet-stream',
        'X-Goog-Upload-Content-Type': 'image/jpeg',
        'X-Goog-Upload-Protocol': 'raw',
        'X-Goog-Upload-File-Name': path.basename(filePath)
      },
      body: fileStream
    });
    return await res.text();
  } catch (e) {
    console.error("uploadBytesToGooglePhotos error:", e);
    return null;
  }
}

async function createGooglePhotosMediaItem(accessToken, uploadToken, title, albumId) {
  try {
    const body = {
      newMediaItems: [
        {
          description: title,
          simpleMediaItem: { uploadToken: uploadToken }
        }
      ]
    };
    if (albumId) body.albumId = albumId;

    const res = await fetch('https://photoslibrary.googleapis.com/v1/mediaItems:batchCreate', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
    return await res.json();
  } catch (e) {
    console.error("createGooglePhotosMediaItem error:", e);
    return null;
  }
}


// ==========================================
// 8. GEMINI AI PODPOWIEDZI (GEM 🧠)
// ==========================================

app.post('/api/gemini-chat', async (req, res) => {
  const { message, history } = req.body;
  if (!message) return res.status(400).json({ error: "Brak wiadomości" });

  const db = readDB();
  const activeUser = db.activeUser;
  const profile = db.profiles[activeUser];
  
  const todayStr = new Date().toISOString().split('T')[0];
  const todaysMeals = db.meals[activeUser] ? db.meals[activeUser][todayStr] : [];
  const garminLatest = profile.garminLatest || {};
  const currentWeight = profile.history.weight.length > 0 ? profile.history.weight[profile.history.weight.length - 1].value : "brak";
  
  const eatenMeals = todaysMeals ? todaysMeals.filter(m => m.eaten) : [];
  const eatenKcal = eatenMeals.reduce((acc, m) => acc + m.kcal, 0);
  const eatenP = eatenMeals.reduce((acc, m) => acc + m.protein, 0);
  const eatenC = eatenMeals.reduce((acc, m) => acc + m.carbs, 0);
  const eatenF = eatenMeals.reduce((acc, m) => acc + m.fat, 0);

  const contextStr = `
PROFIL UŻYTKOWNIKA:
- Imię: ${profile.name}
- Płeć: ${profile.gender}
- Wzrost: ${profile.height} cm
- Aktualna waga: ${currentWeight} kg
- Docelowa waga: ${profile.targetWeight} kg
- Dzienny cel kalorii: ${profile.targetCalories} kcal
- Dzienny cel makro: Białko: ${profile.targetProtein}g, Węglowodany: ${profile.targetCarbs}g, Tłuszcze: ${profile.targetFat}g

DZISIEJSZE SPOŻYCIE (${todayStr}):
- Łącznie zjedzone: ${eatenKcal} kcal / ${profile.targetCalories} kcal
- Makroskładniki zjedzone: Białko: ${eatenP}g / ${profile.targetProtein}g, Węgle: ${eatenC}g / ${profile.targetCarbs}g, Tłuszcz: ${eatenF}g / ${profile.targetFat}g
- Dzisiejsze posiłki w planie:
${todaysMeals ? todaysMeals.map(m => `  * [${m.type}] ${m.name} (${m.kcal} kcal, B:${m.protein} W:${m.carbs} T:${m.fat}) - ${m.eaten ? 'ZJEDZONY' : 'NIEZJEDZONY'}`).join('\n') : 'Brak posiłków na dziś.'}

DANE Z ZEGARKA GARMIN:
- Dzisiejsze kroki: ${garminLatest.steps || 'brak'}
- Spalone kalorie (aktywne): ${garminLatest.activeCalories || 'brak'} kcal
- Tętno spoczynkowe: ${garminLatest.restingHeartRate || 'brak'} bpm
- Sen: ${garminLatest.sleepMinutes ? Math.round(garminLatest.sleepMinutes / 60) + 'h ' + (garminLatest.sleepMinutes % 60) + 'm' : 'brak'}
  `;

  const systemPrompt = (process.env.GEM_SYSTEM_INSTRUCTIONS || "Jesteś Wellness Duo GEM - profesjonalnym dietetykiem.") + 
    `\n\nOto aktualny kontekst zdrowotny użytkownika: ${contextStr}`;

  if (process.env.GEMINI_API_KEY) {
    try {
      const { GoogleGenerativeAI } = require('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      const modelName = process.env.GEMINI_MODEL || "gemini-1.5-pro";
      const model = genAI.getGenerativeModel({ model: modelName });

      const contents = [
        { role: 'user', parts: [{ text: `Twoje instrukcje systemowe to: ${systemPrompt}` }] },
        { role: 'model', parts: [{ text: "Zrozumiałem instrukcje. Jestem Twoim trenerem Wellness Duo GEM. W czym mogę Ci dzisiaj pomóc?" }] }
      ];

      if (history && history.length > 0) {
        history.forEach(h => {
          contents.push({
            role: h.sender === 'user' ? 'user' : 'model',
            parts: [{ text: h.text }]
          });
        });
      }

      contents.push({
        role: 'user',
        parts: [{ text: message }]
      });

      const result = await model.generateContent({ contents });
      const responseText = result.response.text();

      return res.json({
        success: true,
        responseText: responseText,
        realAI: true
      });

    } catch (apiError) {
      console.error("Błąd Gemini API, uruchamiam fallback:", apiError.message);
    }
  }

  // Fallback dietetyk GEM
  setTimeout(() => {
    let reply = "";
    const msgLower = message.toLowerCase();

    if (msgLower.includes("białk") || msgLower.includes("protein")) {
      reply = `Cześć ${profile.name}! Przeanalizowałem Twoje dzisiejsze spożycie białka. Masz zaplanowane ${profile.targetProtein}g, a zjadłeś dotychczas ${eatenP}g. Pamiętaj, że białko jest kluczowe dla ochrony masy mięśniowej w procesie redukcji. Jeśli potrzebujesz dobić białko, polecam zjeść serek wiejski lekki lub szafnąć porcję odżywki białkowej. Czy chcesz, abym podmienił któryś z Twoich posiłków w planie na bogatszy w proteiny?`;
    } else if (msgLower.includes("głodn") || msgLower.includes("głód") || msgLower.includes("jeść")) {
      reply = `Odczuwanie głodu bywa normalne na początku diety, ale w Wellness Duo zależy nam na Twoim komforcie! Dzisiaj zjadłeś ${eatenKcal} kcal z zaplanowanych ${profile.targetCalories} kcal. Jeśli czujesz silny głód, możemy dodać niskokaloryczną przekąskę o dużej objętości (np. surowe warzywa lub pieczone jabłko). Pamiętaj też o wypiciu min. 2.5l wody – często mylimy pragnienie z głodem!`;
    } else if (msgLower.includes("waga") || msgLower.includes("schudn") || msgLower.includes("postęp")) {
      const diff = profile.history.weight.length > 1 
        ? (profile.history.weight[profile.history.weight.length - 1].value - profile.history.weight[0].value).toFixed(1)
        : 0;
      reply = `Świetnie, że pytasz o postępy! Od rozpoczęcia pomiarów Twoja waga zmieniła się o **${diff} kg** (obecnie: ${currentWeight} kg przy celu: ${profile.targetWeight} kg). Zegarek Garmin pokazuje dzisiaj ${garminLatest.steps || '0'} kroków. Twój deficyt kaloryczny jest idealnie zbilansowany. Trzymajmy się planu, a kolejny bi-tygodniowy raport obwodów pokaże super rezultaty!`;
    } else if (msgLower.includes("garmin") || msgLower.includes("zegarek")) {
      reply = `Twoje dane z Garmina są w pełni zintegrowane! Dzisiaj zaliczyłeś już **${garminLatest.steps || '0'} kroków**, co przełożyło się na **${garminLatest.activeCalories || '0'} kcal** aktywnego spalania. Twój sen z ostatniej nocy trwał **${garminLatest.sleepMinutes ? Math.round(garminLatest.sleepMinutes/60) + ' godzin' : 'brak synchronizacji'}**. Sen ma bezpośredni wpływ na poziom kortyzolu i regenerację metabolicczną!`;
    } else {
      reply = `Witaj ${profile.name} w Wellness Duo! Jestem Twoim dedykowanym dietetykiem AI (GEM). Widzę, że zjadłeś dzisiaj **${eatenKcal} kcal / ${profile.targetCalories} kcal**, realizując makroskładniki w: ${Math.round((eatenP/profile.targetProtein)*100)}% białka, ${Math.round((eatenC/profile.targetCarbs)*100)}% węgli i ${Math.round((eatenF/profile.targetFat)*100)}% tłuszczów. Twój Garmin wskazuje na ${garminLatest.steps || '0'} kroków. 

W czym mogę Ci dzisiaj doradzić? Mogę przeanalizować Twój bilans, pomóc w wymianie dań, lub wygenerować gotowy raport dezygnacyjny dla Twojego dedykowanego Gema w Gemini Advanced!`;
    }

    res.json({
      success: true,
      responseText: reply,
      realAI: false
    });
  }, 1000);
});

// ==========================================
// 8. ZARZĄDZANIE TRENINGAMI (GOOGLE SHEETS) & HOLISTYCZNY COACH AI
// ==========================================

const DEFAULT_WORKOUT_PLANS = {
  gora_a: {
    id: "gora_a",
    name: "Góra A",
    exercises: [
      { id: "ex_1", name: "Wyciskanie sztangi na ławce skośnej dodatniej", targetSets: 4, targetReps: "6-8", lastLog: "102*8885", history: [{ date: "27.07", log: "100*8886" }, { date: "03.08", log: "100*88/102,5*8" }, { date: "10.08", log: "102,5*8888" }, { date: "20.08", log: "100*8887" }, { date: "24.08", log: "100*8888" }, { date: "31.08", log: "102*8885" }] },
      { id: "ex_2", name: "Wyciskanie żołnierskie na maszynie Smitha", targetSets: 4, targetReps: "8", lastLog: "27,5*8885", history: [{ date: "27.07", log: "27*5*8886" }, { date: "03.08", log: "27,5*8888" }, { date: "10.08", log: "27*5*8/28,5*8/30" }, { date: "20.08", log: "28,5*75/28,5*88" }, { date: "24.08", log: "25*8888" }, { date: "31.08", log: "27,5*8885" }] },
      { id: "ex_3", name: "Wiosłowanie sztangą w opadzie tułowia", targetSets: 4, targetReps: "8", lastLog: "79*8/79+2,5*886", history: [{ date: "27.07", log: "85*88/80*88" }, { date: "03.08", log: "85*8888" }, { date: "10.08", log: "85*8888" }, { date: "20.08", log: "66*88/73*88" }, { date: "24.08", log: "73*8/79*888" }, { date: "31.08", log: "79*8/79+2,5*886" }] },
      { id: "ex_4", name: "Face pulls", targetSets: 4, targetReps: "12", lastLog: "24,8*12121212", history: [{ date: "27.07", log: "27*5*88/24,8*88" }, { date: "03.08", log: "24,8*12121212" }, { date: "10.08", log: "24,8*12121212" }, { date: "20.08", log: "24,8*12121212" }, { date: "24.08", log: "24,8*12121212" }, { date: "31.08", log: "24,8*12121212" }] },
      { id: "ex_5", name: "Francuskie wyciskanie sztangi łamanej leżąc (za głowę)", targetSets: 4, targetReps: "8-12", lastLog: "44*10888", history: [{ date: "27.07", log: "42*5*121288" }, { date: "03.08", log: "42,5*12121212" }, { date: "10.08", log: "42,5*121298" }, { date: "20.08", log: "42,5*" }, { date: "24.08", log: "43*1010108" }, { date: "31.08", log: "44*10888" }] },
      { id: "ex_6", name: "Uginanie ramion ze sztangą stojąc", targetSets: 4, targetReps: "8", lastLog: "40*8887", history: [{ date: "27.07", log: "40*8888" }, { date: "03.08", log: "40*8888" }, { date: "10.08", log: "40*8888" }, { date: "20.08", log: "40*" }, { date: "24.08", log: "40*8888" }, { date: "31.08", log: "40*8887" }] }
    ]
  },
  dol_a: {
    id: "dol_a",
    name: "Dół A",
    exercises: [
      { id: "da_1", name: "Wypychanie na suwnicy (stopy srodek)", targetSets: 4, targetReps: "8", lastLog: "260*8888", history: [{ date: "28.07", log: "260*8/265*888" }, { date: "04.08", log: "265*8886" }, { date: "11.08", log: "265*88" }, { date: "25.08", log: "260*8888" }, { date: "01.09", log: "260*8888" }] },
      { id: "da_2", name: "Uginanie podudzi na maszynie siedząc", targetSets: 4, targetReps: "10-12", lastLog: "54*101088", history: [{ date: "28.07", log: "54*121212" }, { date: "04.08", log: "54*812128" }, { date: "11.08", log: "54*" }, { date: "25.08", log: "54*1010109" }, { date: "01.09", log: "54*101088" }] },
      { id: "da_3", name: "Ławka rzymska!!", targetSets: 4, targetReps: "10-12", lastLog: "25*1210108", history: [{ date: "28.07", log: "25*121212128" }, { date: "04.08", log: "25*121212" }, { date: "11.08", log: "25*12121212" }, { date: "25.08", log: "25*10101010" }, { date: "01.09", log: "25*1210108" }] },
      { id: "da_4", name: "Wspięcia na palce stojąc", targetSets: 4, targetReps: "14", lastLog: "285*14141414", history: [{ date: "28.07", log: "285*141414" }, { date: "04.08", log: "285*14141414" }, { date: "11.08", log: "285*14141414" }, { date: "25.08", log: "285*121212" }, { date: "01.09", log: "285*14141414" }] }
    ]
  },
  gora_b: {
    id: "gora_b",
    name: "Góra B",
    exercises: [
      { id: "gb_1", name: "podciąganie", targetSets: 4, targetReps: "8", lastLog: "59+2,5*8888", history: [{ date: "30.07", log: "59+2,5*88/66*88" }, { date: "06.08", log: "66*86/59+2,5*88" }, { date: "20.08", log: "59+2,5*8888" }, { date: "27.08", log: "59+2,5*8888" }, { date: "03.09", log: "59+2,5*8888" }] },
      { id: "gb_2", name: "klata płaska hantle", targetSets: 4, targetReps: "8", lastLog: "117*8/120*8/124*4/144*1", history: [{ date: "30.07", log: "112,5*8888" }, { date: "06.08", log: "113*8/115*8/118*86" }, { date: "20.08", log: "116*8886" }, { date: "27.08", log: "115*8/116,5*" }, { date: "03.09", log: "117*8/120*8/124*4/144*1" }] },
      { id: "gb_3", name: "wiosłowanie na szeroko siedząc", targetSets: 4, targetReps: "8-12", lastLog: "66+2,5*8888", history: [{ date: "30.07", log: "66+2,5*8888" }, { date: "06.08", log: "66+2,5*12121212" }, { date: "20.08", log: "66+2,5*8888" }, { date: "27.08", log: "66+2,5*8887" }, { date: "03.09", log: "66+2,5*8888" }] },
      { id: "gb_4", name: "Wznosy ramion w bok w oparciu o ławkę skośną", targetSets: 4, targetReps: "12", lastLog: "6,8*12121212", history: [{ date: "30.07", log: "6,8*12121212" }, { date: "06.08", log: "6,8*12/9*998" }, { date: "27.08", log: "6,8*12121210" }, { date: "03.09", log: "6,8*12121212" }] },
      { id: "gb_5", name: "Uginanie ramion z hantlami na ławce skośnej", targetSets: 4, targetReps: "8-12", lastLog: "łamany 40*10888", history: [{ date: "30.07", log: "30*12121212" }, { date: "06.08", log: "30*121212" }, { date: "20.08", log: "30*121288" }, { date: "27.08", log: "30*1212128" }, { date: "03.09", log: "łamany 40*10888" }] },
      { id: "gb_6", name: "brama gryf łamany", targetSets: 4, targetReps: "10-12", lastLog: "38,8*12/40*12118", history: [{ date: "30.07", log: "38,8*1212119" }, { date: "06.08", log: "38,8*" }, { date: "20.08", log: "38,8*12128" }, { date: "27.08", log: "38,8*128108" }, { date: "03.09", log: "38,8*12/40*12118" }] }
    ]
  },
  dol_b: {
    id: "dol_b",
    name: "Dół B",
    exercises: [
      { id: "db_1", name: "Wyprosty podudzi na maszynie", targetSets: 4, targetReps: "8", lastLog: "99*8/104*888", history: [{ date: "28.08", log: "95*8/99*8" }, { date: "04.09", log: "99*8/104*888" }] },
      { id: "db_2", name: "Uginanie podudzi na maszynie siedząc", targetSets: 4, targetReps: "10", lastLog: "25*12101010", history: [{ date: "28.08", log: "25*10101010" }, { date: "04.09", log: "25*12101010" }] },
      { id: "db_3", name: "Wykroki", targetSets: 4, targetReps: "8-10", lastLog: "12,5*1288", history: [{ date: "28.08", log: "12,5*1088" }, { date: "04.09", log: "12,5*1288" }] }
    ]
  }
};

// Pobierz plany treningowe
app.get('/api/workout', (req, res) => {
  const db = readDB();
  if (!db.workouts) {
    db.workouts = DEFAULT_WORKOUT_PLANS;
    writeDB(db);
  }
  res.json({ success: true, workouts: db.workouts });
});

// Zapisz sesję treningową (format kompatybilny z Google Sheets)
app.post('/api/workout/log', async (req, res) => {
  const { planId, date, logs } = req.body;
  const db = readDB();
  if (!db.workouts) db.workouts = DEFAULT_WORKOUT_PLANS;
  
  const plan = db.workouts[planId];
  if (!plan) return res.status(404).json({ error: "Nie znaleziono planu treningowego" });

  const sessionDate = date || new Date().toLocaleDateString('pl-PL', { day: '2-digit', month: '2-digit' });

  plan.exercises.forEach(ex => {
    if (logs[ex.id]) {
      const logVal = logs[ex.id].trim();
      ex.lastLog = logVal;
      if (!ex.history) ex.history = [];
      // Usuń dzisiejszy duplikat jeśli istnieje i dodaj nowy
      ex.history = ex.history.filter(h => h.date !== sessionDate);
      ex.history.push({ date: sessionDate, log: logVal });
    }
  });

  writeDB(db);

  // Synchronizacja z zewnętrznym Arkuszem Google (jeśli skonfigurowano Webhook)
  let sheetSyncStatus = null;
  const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL || 'https://script.google.com/macros/s/AKfycbzulHfqCSdXB8da3_PrVD_5Yc7MdR9ej5gOgzNEjh-BnU9tbuekYhMFzieaItSGyZbb/exec';
  if (webhookUrl && webhookUrl.startsWith('http')) {
    try {
      console.log(`Wysyłanie danych treningu ${plan.name} (${sessionDate}) do Arkusza Google...`);
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: planId,
          date: sessionDate,
          logs: logs
        }),
        redirect: 'follow'
      });
      const respText = await response.text();
      console.log("Odpowiedź z Arkusza Google:", respText);
      let sheetDetail = "";
      try {
        const parsed = JSON.parse(respText);
        if (parsed.success) {
          sheetDetail = `(kolumna ${parsed.columnLetter || parsed.column || 'AT'})`;
        } else if (parsed.error) {
          sheetDetail = `(błąd: ${parsed.error})`;
        }
      } catch (e) {}
      sheetSyncStatus = `Wysłano do Arkusza Google ${sheetDetail}!`;
    } catch (sheetErr) {
      console.error("Błąd synchronizacji z Arkuszem Google:", sheetErr.message);
      sheetSyncStatus = `Błąd synchronizacji: ${sheetErr.message}`;
    }
  }

  res.json({
    success: true,
    message: `Zapisano trening ${plan.name} (${sessionDate})! ${sheetSyncStatus || ''}`,
    sheetSyncStatus: sheetSyncStatus,
    updatedPlan: plan
  });
});

// Holistyczny AI Coach (Garmin + Trening Sheets + Respo)
app.get('/api/ai/holistic-coach', async (req, res) => {
  const db = readDB();
  const activeUser = db.activeUser || 'husband';
  const profile = db.profiles[activeUser] || {};
  const garmin = profile.garminLatest || { steps: 8420, activeCalories: 540, restingHeartRate: 58, sleepMinutes: 440, bodyBattery: 68, hrvStatus: 'Zrównoważone' };
  const todayStr = new Date().toISOString().split('T')[0];
  const meals = (db.meals && db.meals[activeUser] && db.meals[activeUser][todayStr]) || [];
  
  const eatenKcal = meals.filter(m => m.eaten).reduce((sum, m) => sum + m.kcal, 0);
  const waterMl = (profile.hydration && profile.hydration[todayStr]) ? profile.hydration[todayStr].totalMl : 2660;
  
  const sleepHrs = garmin.sleepMinutes ? (garmin.sleepMinutes / 60).toFixed(1) : "7.3";
  const rhr = garmin.restingHeartRate || 58;
  const targetKcal = profile.targetCalories || 2500;
  const bodyBattery = garmin.bodyBattery || 68;
  const hrvStatus = garmin.hrvStatus || 'Zrównoważone';

  // Harmonogram tygodniowy Karola: Poniedziałek, Wtorek, Czwartek, Piątek
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 = Niedziela, 1 = Poniedziałek, ... 6 = Sobota
  const dayNames = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
  const currentDayName = dayNames[dayOfWeek];
  const scheduledDays = [1, 2, 4, 5]; // Poniedziałek, Wtorek, Czwartek, Piątek
  const isScheduledTrainingDay = scheduledDays.includes(dayOfWeek);

  const nextTrainingDayMap = {
    0: "poniedziałek", // Niedziela -> Poniedziałek
    1: "wtorek",       // Poniedziałek -> Wtorek
    2: "czwartek",     // Wtorek -> Czwartek
    3: "czwartek",     // Środa -> Czwartek
    4: "piątek",       // Czwartek -> Piątek
    5: "poniedziałek", // Piątek -> Poniedziałek
    6: "poniedziałek"  // Sobota -> Poniedziałek
  };
  const nextTrainingDay = nextTrainingDayMap[dayOfWeek];

  // Pora treningu (Rano 6:00 vs Wieczorem po 16:00/17:00) - dotyczy tylko dni treningowych
  const querySlot = req.query.timeSlot; // 'morning' | 'evening'
  const timeSlot = (querySlot === 'morning' || querySlot === 'evening') 
    ? querySlot 
    : (now.getHours() < 12 ? 'morning' : 'evening');
  const timeSlotLabel = timeSlot === 'morning' ? 'Rano (ok. 6:00)' : 'Wieczorem (po 16:00, zwykle 17:00)';

  // Analiza stanu gotowości CNS (Układu Nerwowego)
  let readiness = 85;
  if (parseFloat(sleepHrs) < 6.5) readiness -= 15;
  if (rhr > 62) readiness -= 10;
  if (waterMl < 2000) readiness -= 10;
  if (bodyBattery < 50) readiness -= 15;
  if (bodyBattery >= 75) readiness += 10;
  readiness = Math.max(30, Math.min(100, readiness));

  const summary = isScheduledTrainingDay
    ? `Dzień: ${currentDayName} (Treningowy), Pora: ${timeSlotLabel}. Sen: ${sleepHrs}h, RHR: ${rhr} bpm, Body Battery: ${bodyBattery}/100, HRV: ${hrvStatus}, Woda: ${(waterMl/1000).toFixed(1)}L / 2.8L, Dieta: ${eatenKcal} / ${targetKcal} kcal.`
    : `Dzień: ${currentDayName} (Dzień Regeneracji & Naprawy). Kolejny trening: ${nextTrainingDay}. Sen: ${sleepHrs}h, RHR: ${rhr} bpm, Body Battery: ${bodyBattery}/100, HRV: ${hrvStatus}, Woda: ${(waterMl/1000).toFixed(1)}L / 2.8L, Dieta: ${eatenKcal} / ${targetKcal} kcal.`;
  
  let recommendation = "";
  
  // Jeśli jest skonfigurowany klucz Gemini API, generuj poradę przez model AI
  if (process.env.GEMINI_API_KEY) {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      const modelName = process.env.GEMINI_MODEL || "gemini-3.5-flash";

      let prompt = "";

      if (!isScheduledTrainingDay) {
        // ==========================================
        // PROMPT DLA DNI NIETRENINGOWYCH (REGENERACJA & NAPRAWA)
        // ==========================================
        prompt = `Jesteś ekspertem fizjologii wysiłku i odnowy biologicznej (AI Recovery Specialist) dla Karola.
Oto profil i aktualny stan organizmu Karola:
- DZISIAJ JEST: ${currentDayName}.
- HARMONOGRAM TYGODNIOWY: Karol trenuje siłowo 4 razy w tygodniu: w Poniedziałki, Wtorki, Czwartki i Piątki. Dni wolne: Środy, Soboty i Niedziele.
- DZISIEJSZY STATUS: ${currentDayName.toUpperCase()} TO PLANOWY DZIEŃ WOLNY (REGENERACJA). Karol dzisiaj NIE TRENUJE na siłowni.
- NAJBLIŻSZY TRENING: ${nextTrainingDay.toUpperCase()}.
- CEL NA DZIŚ (${currentDayName}): 100% biologiczna odnowa układu nerwowego (CNS), ładowanie Body Battery przed treningiem w ${nextTrainingDay}, wyciszenie, nawodnienie i regeneracyjny sen.

DANE BIOMETRYCZNE I ŻYWIENIOWE NA DZIŚ:
- Sen z nocy: ${sleepHrs}h (faza głęboka: ${garmin.deepMinutes || 82}m, płytka: ${garmin.lightMinutes || 300}m, REM: ${garmin.remMinutes || 57}m, ocena: ${garmin.sleepScore || 80}/100)
- Tętno spoczynkowe: ${rhr} bpm
- Body Battery: ${bodyBattery}/100
- Status HRV: ${hrvStatus}
- Woda z aplikacji Respo: ${waterMl} ml / 2800 ml
- Posiłki z Respo: ${eatenKcal} kcal / ${targetKcal} kcal
- Poziom gotowości OUN: ${readiness}%

ZASADY ODPOWIEDZI (BARDZO WAŻNE):
- NIE MYL DNI TYGODNIA. Pamiętaj: dzisiaj jest ${currentDayName}. Kolejny trening siłowy odbędzie się dopiero w ${nextTrainingDay}.
- Nie sugeruj żadnych serii, powtórzeń ani ćwiczeń siłowych na dzisiaj.
- Wydaj zwięzłą (maksymalnie 2-3 zdania) poradę na DZIŚ (${currentDayName}):
  1. Jak aktywować układ przywspółczulny i obniżyć kortyzol (np. spacer tlenowy, odpoczynek).
  2. Wskazówka żywieniowo-nawodnieniowa z Respo (uzupełnienie glikogenu i wody przed ${nextTrainingDay}).
  3. Wieczorne wyciszenie na głęboki sen.
Pisz bezpośrednio do Karola po polsku. Zwięźle, konkretnie, bez zbędnych wstępów.`;

      } else {
        // ==========================================
        // PROMPT DLA DNI TRENINGOWYCH (TRENING SIŁOWY)
        // ==========================================
        prompt = `Jesteś elitarnym trenerem przygotowania motorycznego (AI Performance Coach) dla Karola.
Oto dzisiejsze dane i plan:
- DZISIAJ JEST: ${currentDayName} - PLANOWY DZIEŃ TRENINGU SIŁOWEGO.
- ZAPLANOWANA PORA TRENINGU NA DZIŚ: ${timeSlotLabel} (${timeSlot === 'morning' ? 'trening poranny o 6:00' : 'trening popołudniowo-wieczorny po 16:00 / 17:00'}).
- BIOMETRIA: Sen: ${sleepHrs}h, RHR: ${rhr} bpm, Body Battery: ${bodyBattery}/100, HRV: ${hrvStatus}, Gotowość CNS: ${readiness}%.
- DIETA RESPO: Woda: ${waterMl} ml / 2800 ml, Posiłki: ${eatenKcal} kcal / ${targetKcal} kcal.

ZASADY ODPOWIEDZI (BARDZO WAŻNE):
- Pamiętaj: dzisiaj jest ${currentDayName} i dziś wykonujemy trening. Nie myl dni tygodnia.
- Wydaj zwięzłą (maksymalnie 2-3 zdania), precyzyjną poradę treningową na DZIŚ:
  1. Zalecenie pod kątem pory (${timeSlotLabel}): aktywacja przed sesją lub zarządzanie zmęczeniem popołudniowym.
  2. Zalecenie obciążeniowe: progresywne przeciążenie (+kg/powtórzenia) czy autoregulacja RPE na podstawie HRV i Body Battery.
  3. Wskazówka żywieniowo-nawodnieniowa okołotreningowa z Respo.
Pisz bezpośrednio do Karola po polsku, konkretnie i zwięźle. Bez zbędnych wstępów.`;
      }

      const apiRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const data = await apiRes.json();
      if (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts[0]) {
        recommendation = data.candidates[0].content.parts[0].text.trim().replace(/^"|"$/g, '');
      } else if (data.error) {
        console.error("[Gemini Coach] Błąd API:", data.error.message);
      }
    } catch (apiErr) {
      console.error("[Gemini Coach] Błąd wywołania modelu Gemini:", apiErr.message);
    }
  }

  // Fallback regułowy gdy brak klucza lub błąd API
  if (!recommendation) {
    if (!isScheduledTrainingDay) {
      recommendation = `Dziś jest ${currentDayName} – Twój planowy dzień regeneracji i odbudowy. Skup się na naładowaniu Body Battery (${bodyBattery}/100) przed treningiem w ${nextTrainingDay}: dopij wodę do 2.8L z Respo, zjedz pełnowartościowe posiłki białkowo-węglowodanowe i postaw na lekki spacer oraz wczesny sen.`;
    } else if (readiness < 70) {
      recommendation = `Trening ${timeSlotLabel.toLowerCase()}: poziom regeneracji OUN jest obniżony (Body Battery: ${bodyBattery}, sen: ${sleepHrs}h). W dzisiejszym treningu siłowym zachowaj zapas 1-2 powtórzeń (RPE 7.5-8) i unikaj upadku mięśniowego. Zadbaj o posiłek przedtreningowy.`;
    } else {
      recommendation = `Trening ${timeSlotLabel.toLowerCase()}: świetna regeneracja OUN (Body Battery: ${bodyBattery}/100)! Możesz śmiało realizować progresywne przeciążenie ciężaru w dzisiejszym planie siłowym.`;
    }
  }

  res.json({
    success: true,
    dayOfWeek: currentDayName,
    isScheduledTrainingDay: isScheduledTrainingDay,
    nextTrainingDay: nextTrainingDay,
    timeSlot: timeSlot,
    timeSlotLabel: timeSlotLabel,
    readinessScore: readiness,
    bodyBattery: bodyBattery,
    hrvStatus: hrvStatus,
    metricsSummary: summary,
    coachAdvice: recommendation,
    modelUsed: process.env.GEMINI_API_KEY ? (process.env.GEMINI_MODEL || "gemini-3.5-flash") : "rule-engine"
  });
});

// ==========================================
// 10. SYNCHRONIZACJA CENTRUM RESPO (API)
// ==========================================

async function syncRespoData() {
  const db = readDB();
  const activeUser = db.activeUser || 'husband';
  const profile = db.profiles[activeUser] || {};
  const todayStr = new Date().toISOString().split('T')[0];

  let token = profile.respoApiToken || process.env.RESPO_API_TOKEN || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1aWQiOjk5NzY5LCJpYXQiOjE3ODg2MDk1OTh9.EBYW-5_HOAWSQIYDBuJ4b-inEkoBUzA9aQJJVoLXJIs";

  async function fetchPlansAndDiary(apiTok) {
    const plansRes = await fetch('https://api.centrumrespo.pl/user/v1/plans', {
      headers: {
        'Cookie': `api.token=${apiTok}`,
        'Origin': 'https://centrumrespo.pl',
        'Referer': 'https://centrumrespo.pl/',
        'User-Agent': 'Mozilla/5.0'
      }
    });
    if (!plansRes.ok) throw new Error(`Plans returned HTTP ${plansRes.status}`);
    const plans = await plansRes.json();
    if (!Array.isArray(plans) || plans.length === 0) throw new Error("Brak aktywnych planów na koncie Respo.");
    const currentPlan = plans.find(p => p.current) || plans[0];

    const diaryRes = await fetch(`https://api.centrumrespo.pl/user/v1/plans/${currentPlan.id}/diary`, {
      headers: {
        'Cookie': `api.token=${apiTok}`,
        'Origin': 'https://centrumrespo.pl',
        'Referer': 'https://centrumrespo.pl/',
        'User-Agent': 'Mozilla/5.0'
      }
    });
    if (!diaryRes.ok) throw new Error(`Diary returned HTTP ${diaryRes.status}`);
    const diaryData = await diaryRes.json();
    return { currentPlan, diaryData };
  }

  try {
    let result;
    try {
      result = await fetchPlansAndDiary(token);
    } catch (apiErr) {
      console.log("[Respo Sync] Próba odświeżenia tokenu przez dashboard:", apiErr.message);
      const cookieName = process.env.RESPO_COOKIE_NAME;
      const cookieVal = process.env.RESPO_COOKIE_VALUE;
      if (cookieName && cookieVal) {
        const dashRes = await fetch('https://centrumrespo.pl/konto-dashboard/diet/', {
          headers: {
            'Cookie': `${cookieName}=${cookieVal}`,
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        });
        const setCookies = dashRes.headers.getSetCookie ? dashRes.headers.getSetCookie() : [dashRes.headers.get('set-cookie')];
        for (const c of setCookies) {
          const m = c && c.match(/api\.token=([^;]+)/);
          if (m) {
            token = m[1];
            profile.respoApiToken = token;
            writeDB(db);
            break;
          }
        }
        result = await fetchPlansAndDiary(token);
      } else {
        throw apiErr;
      }
    }

    const { currentPlan, diaryData } = result;
    const targetDiary = (diaryData.diary && diaryData.diary[todayStr]) || {};

    // Mapuj nawodnienie z listy zarejestrowanych napojów (hdr)
    const rawDrinks = targetDiary.hdr || [];
    const mappedDrinks = rawDrinks.map(d => {
      let displayName = d.name || 'Woda';
      if (displayName === 'Global.water') displayName = 'Woda';
      return {
        name: displayName,
        amount: d.v || 250,
        volume: d.v || 250,
        time: d.m || (d.addedTimestamp ? d.addedTimestamp.substring(11, 16) : '12:00')
      };
    });

    const hdrSum = mappedDrinks.reduce((sum, d) => sum + d.amount, 0);
    const consumedSum = (targetDiary.consumed && typeof targetDiary.consumed.water === 'number') ? targetDiary.consumed.water : 0;
    const waterConsumed = Math.max(hdrSum, consumedSum);
    const waterTarget = (targetDiary.toConsume && targetDiary.toConsume.water) || 2800;

    // Mapuj posiłki
    const mealTypes = ["Śniadanie", "II Śniadanie", "Obiad", "Przekąska", "Kolacja"];
    const mappedMeals = (targetDiary.meals || []).map((rm, idx) => ({
      id: `respo_${rm.id || idx}`,
      respoId: rm.id,
      recipeId: rm.recipeId,
      name: rm.name || rm.n || `Posiłek ${idx + 1}`,
      type: mealTypes[idx] || "Posiłek",
      kcal: (rm.nutris && rm.nutris.kcal) || rm.cal || 500,
      protein: (rm.nutris && rm.nutris.protein) || rm.p || 35,
      carbs: (rm.nutris && rm.nutris.carbo) || rm.c || 50,
      fat: (rm.nutris && rm.nutris.fat) || rm.f || 15,
      eaten: !!rm.eaten,
      time: typeof rm.eaten === 'string' ? rm.eaten : (rm.eaten ? "Zjedzone" : null),
      isRespo: true
    }));

    if (!db.meals) db.meals = {};
    if (!db.meals[activeUser]) db.meals[activeUser] = {};
    if (mappedMeals.length > 0) {
      db.meals[activeUser][todayStr] = mappedMeals;
    }

    if (!profile.hydration) profile.hydration = {};
    profile.hydration[todayStr] = {
      totalMl: waterConsumed,
      targetMl: waterTarget,
      drinks: mappedDrinks
    };

    profile.respoSync = {
      lastSync: new Date().toISOString(),
      planName: currentPlan.name || "Męska Budowa",
      cpm: currentPlan.cpm || 2912,
      targetSteps: targetDiary.stodo || 10000,
      waterConsumed,
      waterTarget
    };
    profile.respoSessionExpired = false;
    writeDB(db);

    console.log(`[Respo Sync LIVE] Zsynchronizowano na żywo! Woda: ${waterConsumed}/${waterTarget} ml, Posiłki: ${mappedMeals.length}`);

    return {
      success: true,
      liveData: true,
      fromCache: false,
      sessionExpired: false,
      message: "Zsynchronizowano na żywo z Centrum Respo!",
      date: todayStr,
      hydration: { totalMl: waterConsumed, targetMl: waterTarget, drinks: profile.hydration[todayStr].drinks },
      meals: mappedMeals,
      respoSync: profile.respoSync
    };

  } catch (err) {
    console.error("[Respo Sync] Używam bazy podręcznej:", err.message);
    const meals = (db.meals && db.meals[activeUser] && db.meals[activeUser][todayStr]) || [];
    const hydration = (profile.hydration && profile.hydration[todayStr]) || { totalMl: 0, targetMl: 2800, drinks: [] };
    return {
      success: true,
      fromCache: true,
      liveData: false,
      sessionExpired: false,
      warning: "Załadowano jadłospis z bazy podręcznej.",
      hydration,
      meals,
      respoSync: profile.respoSync
    };
  }
}

// Pobierz najświeższe dane Respo z lokalnej bazy (szybka odpowiedź <1ms)
app.get('/api/respo/latest', (req, res) => {
  const db = readDB();
  const activeUser = db.activeUser || 'husband';
  const todayStr = new Date().toISOString().split('T')[0];
  const profile = db.profiles[activeUser] || {};
  const meals = (db.meals && db.meals[activeUser] && db.meals[activeUser][todayStr]) || [];
  const hydration = (profile.hydration && profile.hydration[todayStr]) || { totalMl: 2660, targetMl: 2800, drinks: [] };
  res.json({
    success: true,
    sessionExpired: !!profile.respoSessionExpired,
    hydration,
    meals,
    respoSync: profile.respoSync
  });
});

// Zapisz nowe ciastko sesyjne Respo (gdy sesja wygaśnie)
app.post('/api/respo/cookie', async (req, res) => {
  const { cookieInput } = req.body;
  if (!cookieInput || typeof cookieInput !== 'string') {
    return res.status(400).json({ success: false, error: "Brak wartości ciastka" });
  }

  let cookieName = process.env.RESPO_COOKIE_NAME || "wordpress_logged_in_4a354a53f7ffe67f2df096601183390b";
  let cookieVal = cookieInput.trim();

  // Obsługa wklejenia pełnego ciastka "wordpress_logged_in_...=xyz"
  if (cookieVal.includes('=')) {
    const parts = cookieVal.split(';')[0].split('=');
    if (parts[0].includes('wordpress_logged_in')) {
      cookieName = parts[0].trim();
      cookieVal = parts.slice(1).join('=').trim();
    }
  }

  process.env.RESPO_COOKIE_NAME = cookieName;
  process.env.RESPO_COOKIE_VALUE = cookieVal;

  const db = readDB();
  if (!db.profiles.husband) db.profiles.husband = {};
  db.profiles.husband.respoCookieName = cookieName;
  db.profiles.husband.respoCookieValue = cookieVal;
  db.profiles.husband.respoSessionExpired = false;
  writeDB(db);

  // Aktualizacja w .env
  try {
    const envPath = path.join(__dirname, '.env');
    if (fs.existsSync(envPath)) {
      let envContent = fs.readFileSync(envPath, 'utf8');
      if (envContent.includes('RESPO_COOKIE_VALUE=')) {
        envContent = envContent.replace(/RESPO_COOKIE_VALUE=.*/g, `RESPO_COOKIE_VALUE=${cookieVal}`);
      } else {
        envContent += `\nRESPO_COOKIE_VALUE=${cookieVal}`;
      }
      if (envContent.includes('RESPO_COOKIE_NAME=')) {
        envContent = envContent.replace(/RESPO_COOKIE_NAME=.*/g, `RESPO_COOKIE_NAME=${cookieName}`);
      }
      fs.writeFileSync(envPath, envContent, 'utf8');
    }
  } catch (e) {
    console.warn("Błąd zapisu do .env:", e.message);
  }

  const syncResult = await syncRespoData();
  const isOk = syncResult.success && !syncResult.fromCache;
  res.json({
    success: isOk,
    sessionExpired: !isOk,
    message: isOk ? "Pomyślnie połączono z Centrum Respo i zaktualizowano dane!" : "Zapisano ciastko, lecz serwer Respo jeszcze nie odpowiedział autoryzacją.",
    syncResult
  });
});

// Endpoint do ręcznego / automatycznego wywołania synchronizacji z Respo
app.get('/api/respo/sync', async (req, res) => {
  const result = await syncRespoData();
  res.json(result);
});

// Automatyczna synchronizacja Respo w tle co 10 minut
setInterval(() => {
  syncRespoData();
}, 10 * 60 * 1000);

// Początkowa synchronizacja przy starcie serwera
setTimeout(() => {
  syncRespoData();
}, 2000);

// ==========================================
// 11. WEB PUSH NOTIFICATIONS (ANDROID PWA)
// ==========================================
let webPush = null;
try {
  webPush = require('web-push');
} catch (e) {
  console.log("web-push not loaded yet");
}

function initVapidKeys() {
  if (!webPush) return null;
  const db = readDB();
  if (!db.vapidKeys) {
    db.vapidKeys = webPush.generateVAPIDKeys();
    writeDB(db);
    console.log("[Web Push] Wygenerowano nowe klucze VAPID dla powiadomień Android.");
  }
  webPush.setVapidDetails(
    'mailto:karol.nowinski01@gmail.com',
    db.vapidKeys.publicKey,
    db.vapidKeys.privateKey
  );
  return db.vapidKeys;
}

// Pobierz publiczny klucz VAPID dla przeglądarki
app.get('/api/push/public-key', (req, res) => {
  const keys = initVapidKeys();
  if (!keys) return res.status(500).json({ error: "Moduł web-push niedostępny" });
  res.json({ publicKey: keys.publicKey });
});

// Zapisz subskrypcję push z telefonu
app.post('/api/push/subscribe', (req, res) => {
  const subscription = req.body;
  if (!subscription || !subscription.endpoint) {
    return res.status(400).json({ error: "Nieprawidłowy obiekt subskrypcji" });
  }

  const db = readDB();
  if (!db.pushSubscriptions) db.pushSubscriptions = [];
  db.pushSubscriptions = db.pushSubscriptions.filter(s => s.endpoint !== subscription.endpoint);
  db.pushSubscriptions.push(subscription);
  writeDB(db);

  console.log(`[Web Push] Zarejestrowano subskrypcję z Androida. Łącznie aktywnych: ${db.pushSubscriptions.length}`);
  res.json({ success: true, count: db.pushSubscriptions.length });
});

// Funkcja wysyłki powiadomienia do wszystkich zarejestrowanych urządzeń Karola
async function sendPushNotification(title, body, url = '/') {
  if (!webPush) return { success: false, error: "Brak web-push" };
  const keys = initVapidKeys();
  if (!keys) return { success: false, error: "Brak kluczy VAPID" };

  const db = readDB();
  const subs = db.pushSubscriptions || [];
  if (subs.length === 0) {
    console.log("[Web Push] Brak zarejestrowanych urządzeń do wysyłki.");
    return { success: false, message: "Brak zarejestrowanych urządzeń" };
  }

  const payload = JSON.stringify({
    title: title || 'Health & Training OS',
    body: body || 'Nowe powiadomienie',
    icon: '/icons/icon-192.svg',
    url: url || '/'
  });

  const staleEndpoints = [];
  let sentCount = 0;

  for (const sub of subs) {
    try {
      await webPush.sendNotification(sub, payload);
      sentCount++;
    } catch (err) {
      console.error(`[Web Push] Błąd wysyłki: ${err.statusCode || err.message}`);
      if (err.statusCode === 404 || err.statusCode === 410) {
        staleEndpoints.push(sub.endpoint);
      }
    }
  }

  if (staleEndpoints.length > 0) {
    db.pushSubscriptions = db.pushSubscriptions.filter(s => !staleEndpoints.includes(s.endpoint));
    writeDB(db);
  }

  return { success: true, sent: sentCount };
}

// Endpoint testowy do wysłania natychmiastowego powiadomienia
app.post('/api/push/test', async (req, res) => {
  const result = await sendPushNotification(
    '⚡ Health & Training OS',
    'Powiadomienia na Twoim telefonie działają perfekcyjnie! Raporty snu i wody będą przychodzić tutaj.',
    '/'
  );
  res.json(result);
});

// ==========================================
// 12. AUTOMATYCZNY HARMONOGRAM POWIADOMIEŃ
// ==========================================
setInterval(async () => {
  try {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const hour = now.getHours();
    const minute = now.getMinutes();
    const dayOfWeek = now.getDay();
    const isTrainingDay = [1, 2, 4, 5].includes(dayOfWeek);

    const db = readDB();
    if (!db.notificationsSent) db.notificationsSent = {};
    if (!db.notificationsSent[todayStr]) db.notificationsSent[todayStr] = {};
    const sentToday = db.notificationsSent[todayStr];

    const activeUser = db.activeUser || 'husband';
    const profile = db.profiles[activeUser] || {};
    const garmin = profile.garminLatest || {};
    const hydration = (profile.hydration && profile.hydration[todayStr]) || { totalMl: 0, targetMl: 2800 };

    // 1. Poranny Raport Snu & Gotowości OUN (między 7:30 a 8:15 rano)
    if (hour === 7 && minute >= 30 && !sentToday.morningReport) {
      const sleepHrs = garmin.sleepMinutes ? (garmin.sleepMinutes / 60).toFixed(1) : "7.3";
      const bb = garmin.bodyBattery || 72;
      const title = '🔋 Poranny Raport Gotowości & Snu';
      const body = isTrainingDay 
        ? `Sen: ${sleepHrs}h (Body Battery: ${bb}/100). Dziś dzień treningowy – sprawdź zalecenie na dzisiejszą sesję!`
        : `Sen: ${sleepHrs}h (Body Battery: ${bb}/100). Dziś dzień regeneracji – zobacz dzisiejszy protokół naprawczy.`;
      
      await sendPushNotification(title, body, '/');
      sentToday.morningReport = true;
      writeDB(db);
    }

    // 2. Południowy Strażnik Nawodnienia Respo (godz. 12:30 - 13:00)
    if (hour === 12 && minute >= 30 && !sentToday.hydration12) {
      const consumed = hydration.totalMl || 0;
      if (consumed < 1200) {
        await sendPushNotification(
          '💧 Centrum Respo • Czas na wodę',
          `Wypiłeś dotąd ${consumed} ml z 2 800 ml. Wypij szklankę wody przed popołudniem!`,
          '/'
        );
      }
      sentToday.hydration12 = true;
      writeDB(db);
    }

    // 3. Popołudniowy Alert Przedtreningowy (w dni treningowe o 16:00)
    if (isTrainingDay && hour === 16 && minute >= 0 && !sentToday.preWorkout16) {
      await sendPushNotification(
        '🏋️ Alert Przedtreningowy (17:00)',
        'Za godzinę trening! Pamiętaj o posiłku węglowodanowym z Respo i nawodnieniu.',
        '/'
      );
      sentToday.preWorkout16 = true;
      writeDB(db);
    }

    // 4. Popołudniowy Strażnik Nawodnienia (w dni regeneracji o 16:30)
    if (!isTrainingDay && hour === 16 && minute >= 30 && !sentToday.hydration16) {
      const consumed = hydration.totalMl || 0;
      if (consumed < 2000) {
        await sendPushNotification(
          '💧 Respo • Nawodnienie regeneracyjne',
          `Stan wody: ${consumed} ml / 2 800 ml. Dobicie wody przed wieczorem oczyści tkanki po całym tygodniu!`,
          '/'
        );
      }
      sentToday.hydration16 = true;
      writeDB(db);
    }

  } catch (err) {
    console.error("[Scheduler Error]:", err.message);
  }
}, 60 * 1000); // Sprawdzaj co 1 minutę

// Uruchomienie serwera
app.listen(PORT, () => {
  console.log(`Serwer Wellness Duo działa pod adresem http://localhost:${PORT}`);
});
