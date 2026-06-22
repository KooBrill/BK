# ✅ Quick Auth Setup Checklist

## Dokploy - Next.js App
- [ ] `NEXT_PUBLIC_SUPABASE_URL`
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Restart app

## Dokploy - Supabase App
- [ ] `SITE_URL`
- [ ] `ADDITIONAL_REDIRECT_URLS`
- [ ] SMTP configuration (5 vars)
- [ ] GitHub OAuth (3 vars)
- [ ] `GOTRUE_SECURITY_MANUAL_LINKING_ENABLED=false`
- [ ] Restart app

## GitHub Settings
- [ ] Create OAuth App
- [ ] Set Homepage URL
- [ ] Set Callback URL: `[SUPABASE_URL]/auth/v1/callback`
- [ ] Copy Client ID & Secret

## Supabase Database
- [ ] Run `supabase-account-linking.sql` di SQL Editor
- [ ] Verify trigger created

## Testing
- [ ] Test email signup → verify → login
- [ ] Test GitHub OAuth login
- [ ] Test account linking (same email)

---

**Email yang sama = 1 akun** ✨
