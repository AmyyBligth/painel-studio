import 'jsr:@supabase/functions-js/edge-runtime.d.ts'
import { createMcpHandler, McpServer } from 'npm:@modelcontextprotocol/server@2.4.0'
import { createClient } from 'npm:@supabase/supabase-js@2.120.0'
import { z } from 'npm:zod@4.3.6'
// @ts-ignore modulo em JS
import { ferramentas, INSTRUCOES } from './luz.js'

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })
const ok = <X>({ data, error }: { data: X; error: unknown }) => { if (error) { console.error(error); throw new Error('falha no banco') } return data }
const db = {
  todos: async () => (ok(await sb.from('leads').select('id,d').limit(2000)) ?? []).map((r) => ({ ...r.d, id: r.id })),
  um: async (id: string) => { const r = ok(await sb.from('leads').select('id,d').eq('id', id).maybeSingle()); return r && { ...r.d, id: r.id } },
  muda: async (id: string, p: unknown) => ok(await sb.rpc('muda_lead', { p_id: id, p })),
  modelos: async () => Object.fromEntries((ok(await sb.from('estudo').select('d').like('id', 'm-%')) ?? []).map((r) => [r.d.k, r.d.t])),
  novo: async (id: string, d: unknown) => ok(await sb.from('leads').insert({ id, d })),
}
const handler = createMcpHandler(() => {
  const s = new McpServer({ name: 'crm-amity-luna', version: '1.1.0' }, { instructions: INSTRUCOES })
  ferramentas(s, z, db)
  return s
})
const nao = () => new Response(JSON.stringify({ error: 'chave invalida' }), { status: 401, headers: { 'content-type': 'application/json', 'www-authenticate': 'Bearer' } })

Deno.serve(async (req) => {
  if (req.headers.has('origin')) return new Response(null, { status: 403 })
  const k = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '') || req.headers.get('x-api-key') || ''
  if (!/^luz_[0-9a-f]{64}$/.test(k)) return nao()
  const h = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(k)))).map((b) => b.toString(16).padStart(2, '0')).join('')
  const { data, error } = await sb.rpc('confere_chave_luz', { p_hash: h })
  if (error || data !== true) return nao()
  return handler.fetch(req)
})
