# Synap Kid — Cuidar, compreender e desenvolver.

Plataforma web (MVP) de apoio a crianças com TEA, responsáveis e profissionais.
Stack: Next.js 14 · React · TypeScript · Tailwind · PostgreSQL · Prisma · Zod.

## Como rodar
```bash
cp .env.example .env        # ajuste DATABASE_URL, APP_URL, ADMIN_EMAIL/ADMIN_PASSWORD
npm install
npx prisma migrate dev --name init
npm run db:seed             # planos, cartões, categorias, admin (se informado) e 3 atividades demo (só fora de produção)
npm run dev
npm test                    # unitários
npm run test:int            # integração (exige banco de TESTE migrado: DATABASE_URL=.../synapkid_test)
```
Variáveis: `DATABASE_URL`, `APP_URL` (origem permitida/CSRF e links), `ADMIN_EMAIL`/`ADMIN_PASSWORD` (admin inicial pelo seed).

## O que está implementado
- **Auth:** cadastro de responsável/profissional (consentimento registrado), login, logout, recuperação/redefinição de senha, sessão com cookie HttpOnly e token com hash, CSRF por Origin, rate limit, auditoria.
- **Responsável:** várias crianças (limite por plano), perfil editável, conquistas, observações, atividades, rotina (ordenar, concluir), cartões de comunicação + personalizados (Premium), biblioteca de atividades com registro, biblioteca de conteúdos, diretório + solicitar contato, convites/permissões por tipo de informação com revogação, notificações, plano, exportação JSON completa, exclusão de conta.
- **Área infantil** (`/crianca/[id]`, a partir da conta do responsável): rotina, cartões com sequência e voz (Web Speech), atividades; opções de som e botões maiores; respeita `prefers-reduced-motion`.
- **Profissional:** perfil, solicitação de verificação, aceitar/recusar convites, ver somente o que foi liberado (checado no servidor), registrar observações quando autorizado.
- **Admin:** indicadores, verificações, usuários (suspender, trocar plano), conteúdos, atividades, categorias, auditoria. Sem acesso a registros privados das crianças.
- Testes unitários (validação, planos, rate limit).

## Pendências conhecidas (honestas)
- Rodado pelo usuário: instalação, migration, seed e servidor. **Fluxos completos ainda precisam de teste manual** (cadastro → criança → registros → convite → profissional → admin).
- `npm run test:int` (isolamento entre famílias e permissões de profissional) foi escrito, mas **não pôde ser executado onde foi criado**; rode com um banco de teste.
- **Upload de imagens/S3 não implementado:** imagens entram por link https.
- **E-mail não integrado:** link de redefinição de senha aparece no console em dev (ponto marcado com TODO).
- **Pagamentos não integrados:** Premium é atribuído pelo admin; admin ajusta limites dos planos. Não há tela de "configurações" gerais.
- Rate limit em memória (usar Redis com várias instâncias); exclusão é lógica — falta job de retenção/remoção definitiva.
- Termos e Política de Privacidade são **rascunhos** e precisam de revisão jurídica; conteúdos devem ser revisados por profissionais antes de publicar.
- Falta auditoria de segurança formal, testes de acessibilidade (WCAG 2.2 AA) e de responsividade em dispositivos reais; revisar `npm audit` antes de produção.
