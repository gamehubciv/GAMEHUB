# Lucky Jet Predictor Pro

Expo SDK 54, React Native et TypeScript. Node 22 : `npm ci`, `npm run check`, `npm run web` ou `npm start` pour Android. SQLite sur mobile, localStorage sur le Web. Les données restent sur l’appareil.

Saisir les manches successives ou configurer un endpoint HTTPS autorisé sans authentification dans Paramètres. Format attendu : `{"roundConfig":{"id":"123"},"stopCoefficients":[1.42]}`. L’identifiant doit correspondre au résultat final. Le serveur doit autoriser CORS sur le Web. Ne pas mélanger les sources. Le sondage au premier plan peut manquer des manches : les horizons portent sur les enregistrements, pas nécessairement les manches réelles.

Les estimations exponentielles sont comparées aux fréquences cumulées lissées (Brier). Aucun avantage prédictif établi. Les fenêtres se chevauchent. Pas de service de fond ni d’APK fourni.

## APK de test depuis Android

À chaque push sur la branche de développement ou main, GitHub Actions génère un APK ARM autonome (clé de test du modèle Expo, pas pour la publication). Sur Chrome, connecté à GitHub, ouvrir Actions → APK Android → exécution réussie → Artifacts → LuckyJet-Android. Décompresser le ZIP avec Fichiers puis ouvrir l’APK. Conservation : 14 jours. Ne pas désinstaller une ancienne version sans sauvegarder les données.
