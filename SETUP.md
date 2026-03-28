# HerpLog - Guide de mise en service

## Architecture

```
┌─────────────┐     ┌─────────────────┐     ┌──────────────┐
│  Web App    │────▶│   Supabase      │◀────│  Mobile App  │
│  (Next.js)  │     │  (PostgreSQL +  │     │  (Expo)      │
│  Port 3333  │     │   Auth + Storage)│     │  Expo Go     │
└─────────────┘     └─────────────────┘     └──────────────┘
```

## Étape 1 : Créer le projet Supabase (5 min)

1. Va sur https://supabase.com et crée un compte gratuit
2. Clique "New Project"
3. Nom : `herplog`, mot de passe DB : choisis-en un fort
4. Région : choisir la plus proche (eu-west-1 pour la France)
5. Attends que le projet soit provisionné (~2 min)

## Étape 2 : Créer les tables (2 min)

1. Dans le dashboard Supabase, va dans **SQL Editor**
2. Clique "New Query"
3. Copie-colle tout le contenu de `supabase/schema.sql`
4. Clique "Run" (le bouton vert)
5. Vérifie dans **Table Editor** que les 7 tables sont créées

## Étape 3 : Récupérer les clés API

1. Va dans **Settings > API**
2. Copie :
   - `Project URL` (ex: https://abcdefgh.supabase.co)
   - `anon public` key (la clé publique, PAS la service_role)

## Étape 4 : Configurer le projet Web

```bash
cd ~/Desktop/herplog
```

Édite `.env.local` :
```
NEXT_PUBLIC_SUPABASE_URL=https://TON_PROJET.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=ta_clé_anon_ici
```

Lance le serveur :
```bash
npm run dev
```

## Étape 5 : Configurer le projet Mobile

```bash
cd ~/Desktop/herplog-mobile
```

Édite `.env` :
```
EXPO_PUBLIC_SUPABASE_URL=https://TON_PROJET.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=ta_clé_anon_ici
```

Lance le serveur :
```bash
npx expo start
```

Scanne le QR code avec Expo Go sur ton téléphone.

## Étape 6 : Tester

1. Ouvre http://localhost:3000 (web) ou l'app Expo Go (mobile)
2. Clique "Create one" pour créer un compte
3. Entre ton email + mot de passe
4. Vérifie ton email (Supabase envoie un lien de confirmation)
5. Connecte-toi
6. Ajoute ton premier reptile !

## Structure des fichiers

### Web (Next.js)
```
src/
├── app/           # 16 pages (routes)
├── components/    # Sidebar, Header
├── hooks/         # useAuth, useReptiles, useActivities, useReminders
└── lib/           # supabase.ts, auth.ts, types.ts
```

### Mobile (Expo)
```
app/
├── (tabs)/        # Home, Logs, Settings
├── login.tsx      # Auth screens
├── signup.tsx
├── gallery/       # Feature screens
├── growth/
├── health/
├── reminders/
└── reptile/
hooks/             # useAuth, useReptiles, useActivities
lib/               # supabase.ts, auth.ts, types.ts
```

## Déploiement en production

### Web → Vercel
```bash
cd ~/Desktop/herplog
npx vercel
```
Configure les variables d'environnement dans le dashboard Vercel.

### Mobile → App Store / Play Store
```bash
cd ~/Desktop/herplog-mobile
npx eas build --platform ios
npx eas build --platform android
npx eas submit
```

## Fonctionnalités connectées

| Fonctionnalité | Web | Mobile | Backend |
|---|---|---|---|
| Auth (login/signup/reset) | ✅ | ✅ | Supabase Auth |
| CRUD Reptiles | ✅ | ✅ | Supabase DB |
| Activity Logging | ✅ | ✅ | Supabase DB |
| Photo Upload | ✅ | ✅ | Supabase Storage |
| Reminders | ✅ | ✅ | Supabase DB |
| Health Records | ✅ | ✅ | Supabase DB |
| Equipment Tracking | ✅ | ✅ | Supabase DB |
| Row Level Security | ✅ | ✅ | Supabase RLS |
