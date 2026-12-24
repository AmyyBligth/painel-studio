import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createClient } from 'npm:@supabase/supabase-js@2.120.0'

// Cria o unico acesso ao CRM. So funciona com um codigo de uso unico e com prazo.
const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
const H = { 'access-control-allow-origin': 'https://amyybligth.github.io', 'access-control-allow-headers': 'authorization, apikey, content-type, x-client-info', 'access-control-allow-methods': 'POST', vary: 'origin' }
const R = (status: number, erro = '') => new Response(JSON.stringify(erro ? { erro } : { ok: true }), { status, headers: { ...H, 'content-type': 'application/json' } })

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: H })
  if (req.method !== 'POST') return R(405, 'Método não aceito')
  const b = await req.json().catch(() => ({}))
  const codigo = String(b.codigo ?? '').toUpperCase().replace(/[^A-Z0-9]/g, ''), email = String(b.email ?? '').trim().toLowerCase(), senha = String(b.senha ?? '')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return R(400, 'Confira o e-mail.')
  if (senha.length < 12 || senha.length > 72) return R(400, 'A senha precisa ter de 12 a 72 caracteres.')
  if (codigo.length !== 16) return R(403, 'Código inválido ou vencido.')
  const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(codigo)))).map((x) => x.toString(16).padStart(2, '0')).join('')
  const { data, error } = await sb.rpc('usa_convite', { p_hash: hash })
  if (error || data !== true) return R(403, 'Código inválido ou vencido.')
  try {
    let page = 1
    while (true) {
      const { data: u, error: e } = await sb.auth.admin.listUsers({ page, perPage: 200 })
      if (e) throw e
      for (const x of u.users) if (x.email?.toLowerCase() === email) { const { error: d } = await sb.auth.admin.deleteUser(x.id); if (d) throw d }
      if (u.users.length < 200) break
      page++
    }
    const { data: n, error: e } = await sb.auth.admin.createUser({ email, password: senha, email_confirm: true })
    if (e) throw e
    const { error: d } = await sb.rpc('define_dono', { p_user: n.user.id })
    if (d) throw d
    return R(200)
  } catch (e) {
    console.error((e as Error)?.message)
    await sb.rpc('devolve_convite', { p_hash: hash })
    return R(500, 'Não consegui criar o acesso. Tente outra senha ou espere um minuto.')
  }
})
