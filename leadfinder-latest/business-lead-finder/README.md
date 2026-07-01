# 🎯 LeadFinder

Encuentra empresas locales que necesitan página web y conviértelas en clientes de desarrollo web.

## ✨ Funcionalidades

- **Búsqueda por ciudad, código postal, provincia o país** usando Google Places API
- **Análisis automático de sitios web**: HTTPS, responsive, moderno, velocidad, errores
- **Lead Scoring inteligente (0-100)**: prioriza las mejores oportunidades
- **Filtros avanzados**: categoría, presencia web, email, teléfono, valoración
- **Exportación**: CSV, Excel (XLS), JSON
- **Panel de estadísticas** con desglose por categoría
- **Modo oportunidad**: ordena automáticamente las empresas más interesantes
- **Modo oscuro** nativo, responsive, animaciones fluidas

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Lenguaje**: TypeScript
- **Estilos**: TailwindCSS
- **Componentes**: shadcn/ui (Radix primitives)
- **Animaciones**: Framer Motion
- **Iconos**: Lucide Icons

## 📦 Instalación

```bash
# 1. Clonar
cd business-lead-finder

# 2. Instalar dependencias
npm install

# 3. Configurar API key de Google Places
# Edita .env.local y añade tu clave:
# GOOGLE_PLACES_API_KEY=tu_clave_aqui

# 4. Iniciar desarrollo
npm run dev
```

## 🔑 Configurar Google Places API

1. Ve a [Google Cloud Console](https://console.cloud.google.com)
2. Crea un proyecto (o usa uno existente)
3. Habilita la API **Places API (New)**
4. Ve a Credenciales → Crear credenciales → API Key
5. Restringe la clave por API (Places API) y por dominio/referrer
6. Copia la clave en `.env.local`:

```
GOOGLE_PLACES_API_KEY=AIzaSy...
```

## 🏗️ Estructura del proyecto

```
src/
├── app/
│   ├── api/
│   │   ├── search/route.ts    # Búsqueda de negocios + análisis
│   │   └── export/route.ts    # Exportación CSV/Excel/JSON
│   ├── globals.css            # Estilos globales + tema oscuro
│   ├── layout.tsx             # Layout principal
│   └── page.tsx               # Página principal
├── components/
│   ├── ui/                    # Componentes shadcn/ui
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── badge.tsx
│   │   ├── input.tsx
│   │   ├── progress.tsx
│   │   ├── separator.tsx
│   │   └── skeleton.tsx
│   ├── search-bar.tsx         # Barra de búsqueda principal
│   ├── business-card.tsx      # Tarjeta de negocio con análisis
│   ├── filter-bar.tsx         # Filtros de resultados
│   ├── stats-panel.tsx        # Panel lateral de estadísticas
│   ├── export-button.tsx      # Botón de exportación
│   └── results-skeleton.tsx   # Esqueleto de carga
├── lib/
│   ├── types.ts               # Tipos TypeScript
│   ├── utils.ts               # Utilidades generales
│   ├── places.ts              # Wrapper de Google Places API
│   ├── website-checker.ts     # Analizador de sitios web
│   ├── lead-scoring.ts        # Algoritmo de puntuación
│   └── filters.ts             # Filtros y estadísticas
└── hooks/                     # Hooks personalizados (futuro)
```

## 🧠 Algoritmo de Lead Scoring

El sistema puntúa cada negocio de 0 a 100 según:

| Factor | Puntos |
|---|---|
| Sin página web | +40 |
| Web rota/inaccesible | +35 |
| Web de mala calidad (<30/100) | +25 |
| Web mediocre (<50/100) | +18 |
| Web aceptable (<70/100) | +10 |
| Buenas reseñas (≥4★, ≥10) | +10 |
| Malas reseñas (<3.5★) | +5 |
| Teléfono disponible | +10 |
| Web excelente (≥85/100) | -10 |

**Ejemplo**: Restaurante sin web, 4.5★ con 50 reseñas, teléfono disponible = 40 + 10 + 10 = **60/100** 🔥

## 📊 Análisis de sitios web

El analizador comprueba:

1. ✅ Accesibilidad (HTTP status)
2. 🔒 HTTPS / SSL
3. 📱 Diseño responsive (viewport meta, media queries, frameworks)
4. 🎨 Tecnologías modernas (React, Next.js, Tailwind, etc.)
5. ⚡ Velocidad de carga
6. 🐛 Errores visibles (WordPress errors, 500, etc.)

## ⚖️ Legal

- Usa exclusivamente la API oficial de Google Places
- No realiza scraping ilegal
- Cumple con los Términos de Servicio de Google
- Los datos se obtienen de fuentes públicas

## 📝 Licencia

Privado — Uso personal.
