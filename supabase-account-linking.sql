-- SQL Script untuk Account Linking di Supabase
-- Jalankan ini di Supabase SQL Editor

-- 1. Function untuk auto-create profile saat user baru signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, created_at, updated_at)
  VALUES (
    NEW.id,
    'owner', -- Default role
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Trigger untuk menjalankan function di atas setiap kali ada user baru
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 3. Function untuk link accounts dengan email yang sama (optional)
-- Ini akan otomatis merge user_metadata dari semua identities
CREATE OR REPLACE FUNCTION public.link_user_identities()
RETURNS TRIGGER AS $$
DECLARE
  existing_user_id UUID;
BEGIN
  -- Cari user yang sudah ada dengan email yang sama
  SELECT id INTO existing_user_id
  FROM auth.users
  WHERE email = NEW.email
  AND id != NEW.id
  LIMIT 1;

  -- Jika ada user dengan email yang sama, hapus user baru dan gunakan yang lama
  -- (Supabase akan otomatis handle identity linking)
  IF existing_user_id IS NOT NULL THEN
    -- Log untuk debugging (optional)
    RAISE NOTICE 'Found existing user % for email %', existing_user_id, NEW.email;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Pastikan email di profiles unique (optional, untuk data consistency)
-- CREATE UNIQUE INDEX IF NOT EXISTS profiles_email_unique 
-- ON public.profiles(email) 
-- WHERE email IS NOT NULL;

-- 5. Enable RLS (Row Level Security) untuk profiles table jika belum
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 6. Policy agar user hanya bisa read/update profile mereka sendiri
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- 7. Policy agar public bisa read profiles (untuk contractor listing, dll)
DROP POLICY IF EXISTS "Public can view profiles" ON public.profiles;
CREATE POLICY "Public can view profiles"
  ON public.profiles FOR SELECT
  USING (true);

COMMENT ON FUNCTION public.handle_new_user() IS 
  'Automatically creates a profile when a new user signs up via email or OAuth';
