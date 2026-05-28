# BarberLink

SaaS premium para gestão de barbearias, com **multi-tenant real** (isolamento por barbearia) e permissões por papel.

- **Admin da barbearia**: controla equipe, serviços, clientes, agenda e métricas **somente do seu tenant**.
- **Barbeiro**: vê apenas a própria agenda/agendamentos **sem acesso ao financeiro geral**.
- **Booking público por slug**: cada barbearia tem um link no formato `/:slug/agendar`.

## Stack

- **React 19** + **Vite** + **TypeScript**
- **Tailwind CSS 4** + componentes UI (Radix/Shadcn customizado)
- **Supabase**: Postgres, Auth, RLS e RPCs
- **TanStack Query**, **React Router**

## Requisitos

- Node.js (recomendado: LTS)
- Um projeto no Supabase

## Configuração de ambiente

Copie `.env.example` para `.env` e configure:

```env
VITE_SUPABASE_URL=https://<seu-projeto>.supabase.co
VITE_SUPABASE_ANON_KEY=<sua-anon-key>
VITE_APP_URL=http://localhost:3000
```

Opcional:

```env
VITE_WHATSAPP_BARBEARIA=5511999999999
```

## Banco de dados (Supabase)

As migrations ficam em `supabase/migrations/`. A ordem atual inclui:

- `001_initial_schema.sql`
- `002_rls_policies.sql`
- `003_rpc_booking.sql`
- `004_cron_reminders.sql`
- `005_barber_individual_access.sql`
- `006_fix_barber_auth_login.sql`
- `007_multitenant_core.sql`
- `008_multitenant_rls_policies.sql`
- `009_fix_profiles_tenant_nullable.sql`
- `010_signup_create_tenant_rpc.sql`
- `011_multitenant_booking_rpcs.sql`
- `012_multitenant_dashboard_rpcs.sql`
- `013_admin_create_barber_account_tenant.sql`
- `014_barbershop_id_defaults.sql`

Você pode aplicar via Supabase CLI (recomendado) ou pelo SQL Editor.

## Rodar o projeto

Instalar dependências:

```bash
npm install
```

Rodar em desenvolvimento:

```bash
npm run dev
```

Build de produção:

```bash
npm run build
```

Lint:

```bash
npm run lint
```

## Rotas

- **Público (SaaS)**:
  - `/` (landing)
  - `/:slug/agendar` (wizard)
  - `/:slug/agendamento/:code` (gerenciar/cancelar)
- **Painel**:
  - `/admin/login`
  - `/admin/*`

## Estrutura (resumo)

```
src/
  app/                 # router e bootstrap
  components/          # UI, layout e branding
  features/
    admin/             # painel (admin/barbeiro)
    booking/           # fluxo público por slug
  hooks/               # hooks (auth, settings, escopo)
  services/            # RPCs/requests
  types/               # tipos TS
supabase/
  migrations/          # schema + RLS + RPCs
  seed.sql             # opcional (dev)
```

## Segurança (GitHub)

- **Nunca commitar `.env`** (já está no `.gitignore`).
- Evite inserir chaves/tokens no código/README. Use variáveis `VITE_*`.

## Deploy

Projeto é SPA. O arquivo `vercel.json` pode ser usado para fallback de rotas.
