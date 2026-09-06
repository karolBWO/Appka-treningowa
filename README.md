# 🏥 Wellness Duo - Prywatny Dietetyk Pary (Klon Respo)

Witaj w **Wellness Duo**! Jest to lokalna, dwuosobowa aplikacja do zarządzania dietą kliniczną, planowaniem posiłków, monitorowaniem postępów (waga, obwody ciała, zdjęcia sylwetki) oraz pełnej integracji z wearables Garmin oraz Twoim dedykowanym Gemem w Gemini Advanced.

Projekt został stworzony z myślą o zachowaniu pełnej prywatności i prostocie wdrożenia (dane zapisywane są lokalnie w pliku `data.json`).

---

## 🚀 Szybki Start

Aplikacja jest gotowa do uruchomienia bezpośrednio na Twoim komputerze. Upewnij się, że masz zainstalowany Node.js (wersja >= 16).

1.  **Zainstaluj zależności:**
    ```bash
    npm install
    ```
2.  **Uruchom serwer deweloperski:**
    ```bash
    npm run dev
    ```
3.  **Otwórz aplikację w przeglądarce:**
    Otwórz adres: [http://localhost:3000](http://localhost:3000)

---

## 🛠️ Konfiguracja Integracji (.env)

Otwórz plik `.env` znajdujący się w głównym katalogu aplikacji i uzupełnij wybrane pola, aby aktywować potężne funkcje integracyjne:

### 1. Most Kontekstowy dla Twojego Gema 🧠
*   **`MY_GEM_URL`**: Wklej link udostępniania lub bezpośredni adres do swojego dedykowanego Gema (np. `https://gemini.google.com/gems/share/...`).
*   **`GEM_SYSTEM_INSTRUCTIONS`**: Wklej instrukcje systemowe (styl i ton), w jaki sposób ma odpowiadać wbudowany asystent AI (GEM).
*   **`GEMINI_API_KEY`**: (Opcjonalnie) Dodaj klucz API Gemini, aby aktywować prawdziwy czat AI wbudowany w aplikację!

### 2. Synchronizacja z Zegarkiem Garmin (⌚)
Możesz podać swoje dane logowania Garmin Connect w `.env` lub wpisać je bezpośrednio w zakładce **Stats** w aplikacji:
*   `GARMIN_HUSBAND_EMAIL` & `GARMIN_HUSBAND_PASSWORD` (dla Karola)
*   `GARMIN_WIFE_EMAIL` & `GARMIN_WIFE_PASSWORD` (dla Karoliny)

### 3. Zapis zdjęć w Google Zdjęcia (📸)
Aby włączyć automatyczny upload zdjęć sylwetki do Twojej chmury Google:
1.  Przejdź do [Google Cloud Console](https://console.cloud.google.com/).
2.  Utwórz nowy projekt i włącz w nim **Google Photos Library API**.
3.  W sekcji **OAuth consent screen** dodaj siebie jako użytkownika testowego i ustaw zakresy (scopes) na `https://www.googleapis.com/auth/photoslibrary`.
4.  W sekcji **Credentials** utwórz identyfikator klienta OAuth 2.0 (Application type: *Web application*).
5.  Ustaw **Authorized redirect URIs** na: `http://localhost:3000/api/auth/google/callback`.
6.  Skopiuj wygenerowane dane do pliku `.env` w aplikacji:
    ```env
    GOOGLE_CLIENT_ID=twoj_client_id
    GOOGLE_CLIENT_SECRET=twoj_client_secret
    GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback
    ```
7.  W zakładce **Stats** w aplikacji kliknij przycisk **"Połącz z Google Zdjęcia"** i zaloguj się. Gotowe!

---

## 📱 Główne Widoki i Logika Aplikacji

1.  **Dashboard (Home):**
    *   Dynamiczny podgląd zapotrzebowania (animowane koła makroskładników).
    *   Wybór posiłków na dziś. Kliknięcie w lewy róg karty dania oznacza je jako zjedzone i automatycznie przelicza koła makro w czasie rzeczywistym!
    *   Możliwość natychmiastowej wymiany dań na dowolne inne z bazy.
2.  **Plan Posiłków (Kalendarz):**
    *   Widok tygodniowy z podsumowaniem dobowym.
    *   Przycisk **"Kopiuj do Partnera"** – automatycznie kopiuje jadłospis z wybranego dnia drugiemu partnerowi, przeliczając i skalując gramatury oraz makro proporcjonalnie do jego celów kalorycznych!
3.  **Wspólna Lista Zakupów:**
    *   Agregacja wszystkich składników z planu posiłków w wybranym przedziale dat (Od-Do).
    *   Filtrowanie: "Dla mnie" (produkty tylko dla aktywnej osoby lub wspólne) oraz "Dla pary" (pełna lista z etykietami JA, Ż, WSPÓLNE).
    *   Kategoryzacja produktów (Owoce i warzywa, nabiał, mięso, produkty suche).
4.  **Baza Przepisów:**
    *   Prywatna biblioteka dietetyczna pary z wyszukiwarką, tagami i **Wbudowanym Kreatorem Przepisów** do szybkiego ręcznego dodawania dań.
    *   Szczegółowe modale z gramaturami, makro i pełnym opisem przygotowania krok po kroku z wbudowanym dynamicznym przeskalowywaniem wartości i składników pod zdefiniowany slot.
5.  **Statystyki i Integracje (Stats):**
    *   Prawdziwy panel **Garmin Connect Sync** (pobiera kroki, spalone aktywne kalorie, sen, spoczynkowe tętno i wagę ze sparowanego zegarka).
    *   Logowanie obwodów klatki, talii i bioder oraz upload 3 zdjęć (przód/bok/tył).
    *   **Most Kontekstowy GEM:** Przycisk, który zbiera wszystkie Twoje parametry, dzisiejsze zjedzone makro i dane z zegarka do jednego Markdowna, automatycznie kopiuje go do schowka i odpala Twojego prywatnego Gema na gemini.google.com! Wystarczy kliknąć Ctrl+V u Gema i cieszyć się natychmiastową, głęboką analizą!

---

## 📱 Wydanie Mobilne na Androida i iOS (Capacitor)

Aplikacja Wellness Duo posiada pełne, natywne wsparcie dla telefonów z systemem Android oraz iOS przy użyciu platformy **Capacitor**. Działa to jako wrapper na Twoje lokalne pliki frontendowe z możliwością bezpiecznego łączenia się z Twoim domowym serwerem przez sieć Wi-Fi!

### 1. Prerequisite: Instalacja Capacitora w projekcie
Aby przygotować paczkę mobilną na swoim komputerze, zainstaluj CLI i core Capacitora:
```bash
npm install @capacitor/core @capacitor/cli
```

### 2. Inicjalizacja platform mobilnych
Zainstaluj dedykowane integracje platform:
```bash
# Dla systemu Android
npm install @capacitor/android
npx cap add android

# Dla systemu iOS
npm install @capacitor/ios
npx cap add ios
```

### 3. Budowanie i Kopiowanie Zmian
Po każdorazowej modyfikacji plików w folderze `public/`, zsynchronizuj kod z projektami natywnymi:
```bash
npx cap sync
```

### 4. Otwarcie w Android Studio / Xcode
Uruchom dedykowane środowiska deweloperskie, z poziomu których zainstalujesz aplikację na swoim telefonie oraz telefonie partnera:
```bash
# Otwórz projekt w Android Studio (dla Androida)
npx cap open android

# Otwórz projekt w Xcode (dla iOS)
npx cap open ios
```

### 5. Połączenie z domowym serwerem przez Wi-Fi (Premium UX)
1. Sprawdź lokalny adres IP swojego komputera w sieci domowej (np. w systemie Windows uruchom `cmd` i wpisz `ipconfig` - poszukaj pola `IPv4 Address`, np. `192.168.1.100`).
2. Upewnij się, że Twój telefon i komputer są połączone z tą samą siecią Wi-Fi.
3. W aplikacji na telefonie wejdź w zakładkę **Stats** (Statystyki).
4. W sekcji **Połączenie Mobilne** wpisz lokalny adres swojego komputera: `http://192.168.1.100:3000` i kliknij **Zapisz**.
5. Od tej pory aplikacja na telefonie będzie bezpiecznie przesyłać i pobierać dane bezpośrednio z Twojego domowego komputera!
