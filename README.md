# 🎯 Trello Clone

Un clon completo de Trello construido con tecnologías modernas. Permite crear tableros, listas y tarjetas con funcionalidad de drag & drop para organizar tus proyectos de manera visual.

![Trello Clone](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-3178C6?logo=typescript)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4.17-38B2AC?logo=tailwind-css)

## ✨ Características

- ✅ **Autenticación completa** - Login con email/password y Google OAuth
- ✅ **Gestión de tableros** - Crear, editar, eliminar y personalizar tableros
- ✅ **Listas y tarjetas** - Organiza tus tareas en listas personalizables
- ✅ **Drag & Drop** - Arrastra tarjetas entre listas de manera intuitiva
- ✅ **Colores personalizables** - 10 colores predefinidos para tus tableros
- ✅ **Responsive** - Funciona perfectamente en dispositivos móviles y desktop
- ✅ **Tiempo real** - Sincronización instantánea con Supabase
- ✅ **Interfaz moderna** - UI/UX inspirada en Trello con animaciones suaves

## 🛠️ Tecnologías

### Frontend
- **React 18** - Biblioteca de UI
- **TypeScript** - Tipado estático
- **Vite** - Build tool ultra-rápido
- **Tailwind CSS** - Estilos utility-first
- **React Router** - Navegación entre páginas
- **@dnd-kit** - Drag and drop moderno
- **Zustand** - State management ligero
- **Lucide React** - Iconos SVG optimizados
- **React Hot Toast** - Notificaciones elegantes

### Backend & Database
- **Supabase** - Backend as a Service
  - PostgreSQL database
  - Authentication (Email + Google OAuth)
  - Row Level Security (RLS)
  - Real-time subscriptions

## 📦 Instalación

### Prerrequisitos

- Node.js 18+ instalado
- pnpm (recomendado) o npm
- Cuenta de Supabase

### 1. Clonar el repositorio

```bash
git clone https://github.com/LOAD-13/Trello-Clone.git
cd Trello-Clone
```

### 2. Instalar dependencias

```bash
pnpm install
# o
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
VITE_SUPABASE_URL=tu_supabase_url
VITE_SUPABASE_ANON_KEY=tu_supabase_anon_key
```

### 4. Configurar Supabase

#### A. Crear las tablas

Ejecuta este SQL en Supabase SQL Editor:

```sql
-- Tabla de perfiles
CREATE TABLE profiles (
  id UUID REFERENCES auth.users PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de tableros
CREATE TABLE boards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  background_color TEXT DEFAULT '#0079BF',
  user_id UUID REFERENCES auth.users NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de listas
CREATE TABLE lists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  board_id UUID REFERENCES boards ON DELETE CASCADE NOT NULL,
  position INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de tarjetas
CREATE TABLE cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  list_id UUID REFERENCES lists ON DELETE CASCADE NOT NULL,
  position INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE boards ENABLE ROW LEVEL SECURITY;
ALTER TABLE lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE cards ENABLE ROW LEVEL SECURITY;

-- Políticas para profiles
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Políticas para boards
CREATE POLICY "Users can view own boards"
  ON boards FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create own boards"
  ON boards FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own boards"
  ON boards FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own boards"
  ON boards FOR DELETE
  USING (auth.uid() = user_id);

-- Políticas para lists
CREATE POLICY "Users can view lists in own boards"
  ON lists FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM boards
      WHERE boards.id = lists.board_id
      AND boards.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create lists in own boards"
  ON lists FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM boards
      WHERE boards.id = lists.board_id
      AND boards.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update lists in own boards"
  ON lists FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM boards
      WHERE boards.id = lists.board_id
      AND boards.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete lists in own boards"
  ON lists FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM boards
      WHERE boards.id = lists.board_id
      AND boards.user_id = auth.uid()
    )
  );

-- Políticas para cards
CREATE POLICY "Users can view cards in own boards"
  ON cards FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM lists
      JOIN boards ON boards.id = lists.board_id
      WHERE lists.id = cards.list_id
      AND boards.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create cards in own boards"
  ON cards FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM lists
      JOIN boards ON boards.id = lists.board_id
      WHERE lists.id = cards.list_id
      AND boards.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update cards in own boards"
  ON cards FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM lists
      JOIN boards ON boards.id = lists.board_id
      WHERE lists.id = cards.list_id
      AND boards.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete cards in own boards"
  ON cards FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM lists
      JOIN boards ON boards.id = lists.board_id
      WHERE lists.id = cards.list_id
      AND boards.user_id = auth.uid()
    )
  );

-- Función para crear perfil automáticamente
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para crear perfil al registrarse
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

#### B. Configurar Google OAuth

1. Ve a [Google Cloud Console](https://console.cloud.google.com)
2. Crea un proyecto OAuth 2.0
3. Añade la URL de callback: `https://tu-proyecto.supabase.co/auth/v1/callback`
4. Copia Client ID y Client Secret
5. En Supabase → Authentication → Providers → Google, pega las credenciales

### 5. Ejecutar el proyecto

```bash
pnpm dev
# o
npm run dev
```

Abre [http://localhost:5173](http://localhost:5173) en tu navegador.

## 📁 Estructura del Proyecto

```
trello-clone/
├── src/
│   ├── components/
│   │   ├── auth/              # Componentes de autenticación
│   │   ├── board/             # Componentes del tablero
│   │   └── ui/                # Componentes UI reutilizables
│   ├── pages/                 # Páginas de la aplicación
│   ├── store/                 # Estado global (Zustand)
│   ├── lib/                   # Utilidades y configuración
│   ├── types/                 # Tipos de TypeScript
│   ├── App.tsx                # Componente principal
│   ├── main.tsx               # Punto de entrada
│   └── index.css              # Estilos globales
├── public/                    # Archivos estáticos
├── .env.local                 # Variables de entorno (no incluido)
├── index.html                 # HTML principal
├── package.json               # Dependencias
├── tsconfig.json              # Configuración de TypeScript
├── tailwind.config.js         # Configuración de Tailwind
└── vite.config.ts             # Configuración de Vite
```

## 🚀 Deployment

### Vercel (Recomendado)

1. Push tu código a GitHub
2. Ve a [vercel.com](https://vercel.com)
3. Importa tu repositorio
4. Añade las variables de entorno:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy! 🎉

### Netlify

```bash
# Build command
pnpm build

# Publish directory
dist
```

## 🔒 Seguridad

- ✅ Row Level Security (RLS) habilitado en todas las tablas
- ✅ Validación de permisos en backend
- ✅ Tokens JWT seguros con Supabase Auth
- ✅ Variables de entorno para credenciales sensibles
- ✅ CORS configurado correctamente

## 📝 Scripts Disponibles

```bash
# Desarrollo
pnpm dev

# Build para producción
pnpm build

# Preview del build
pnpm preview

# Limpiar caché
pnpm clean
```

## 🤝 Contribuir

Las contribuciones son bienvenidas! Si quieres mejorar este proyecto:

1. Fork el repositorio
2. Crea una rama: `git checkout -b feature/nueva-funcionalidad`
3. Commit tus cambios: `git commit -m 'Add: nueva funcionalidad'`
4. Push a la rama: `git push origin feature/nueva-funcionalidad`
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo [LICENSE](LICENSE) para más detalles.

## 👨‍💻 Autor

**Joaquín Loa Denegri**
- GitHub: [@LOAD-13](https://github.com/LOAD-13)
- Proyecto: [Trello Clone](https://github.com/LOAD-13/Trello-Clone)

## 🙏 Agradecimientos

- Inspirado en [Trello](https://trello.com)
- Construido con [Supabase](https://supabase.com)
- UI inspirada en los principios de diseño de Atlassian

---

⭐ Si te gustó este proyecto, dale una estrella en GitHub!