# 06 — Arquitetura

Rascunho para validar. Itens marcados **(decidir)** dependem de resposta ainda aberta.

## Visão geral
```mermaid
flowchart LR
  U([Visitante / Admin<br/>navegador ou PWA])
  R53[Route 53<br/>DNS]
  subgraph Vercel
    WEB[Next.js<br/>jocevs.com.br e painel.jocevs.com.br]
  end
  subgraph EC2["AWS EC2 (docker-compose)"]
    PX[Caddy<br/>HTTPS]
    API[NestJS + TypeORM]
    DB[(PostgreSQL)]
  end
  CF[CloudFront<br/>cdn.jocevs.com.br]
  S3[(S3 privado<br/>bucket jocevs)]

  U -.->|DNS| R53
  U -->|HTTPS| WEB
  U -->|HTTPS, JSON e upload| PX
  U -->|HTTPS, só leitura de foto| CF
  PX --> API
  WEB -->|SSR / ISR| PX
  API --> DB
  API -->|grava e remove| S3
  CF -->|OAC| S3
  API -->|revalidar páginas| WEB
```

- `jocevs.com.br` → portal público e `painel.jocevs.com.br` → painel administrativo, ambos Next.js na Vercel · `api.jocevs.com.br` → API na EC2 (Caddy com certificado automático) · `cdn.jocevs.com.br` → fotos no S3 via CloudFront.
- Route 53 só resolve nomes: o apex e `painel` apontam para a Vercel, `api` para o IP elástico da EC2 e `cdn` (alias) para o CloudFront.
- O client **nunca** fala com o banco nem grava no S3. Só chama a API (ADR-02). A leitura de foto pela URL do CloudFront é a única exceção, e é só leitura de arquivo público.
- O navegador do admin **não fala com a API**: ele envia a foto para o servidor do painel (Server Action do Next.js na Vercel), que a repassa à API com o token de sessão, guardado em cookie e nunca entregue ao navegador. Só a API grava no S3.
- Antes de enviar, o navegador reduz a foto para no máximo 2000 px (JPEG, sem EXIF), abaixo de ~3,5 MB, para caber no limite de ~4,5 MB do corpo das funções da Vercel. O limite do Server Action está em 4 MB. A API continua aceitando até 10 MB.
- Como o navegador não chama a API, não há CORS a liberar para o painel. O `CORS_ORIGIN` só vale para quem chamar a API direto de um navegador.

## Stack
| Camada | Tecnologia | Observação |
|--------|-----------|------------|
| Front | Next.js (**App Router**, Cache Components) na **Vercel** | Já no repo. Páginas públicas renderizadas no servidor, **sem cache de dados** por enquanto (ver "Cache" abaixo); painel admin renderizado no navegador |
| API | NestJS + **TypeORM** | Já no repo. Roda em container na EC2 |
| Banco | **PostgreSQL** em container | Mesmo `docker-compose` da API; volume persistente + backup para o S3 (ADR-04) |
| Proxy/HTTPS | Caddy em container | Certificado Let's Encrypt automático para `api.jocevs.com.br` |
| Fotos | S3 + CloudFront | Bucket privado, só o CloudFront lê (OAC) |
| DNS | Route 53 | Zona hospedada + registros para o apex, painel, api e cdn |
| Certificados | ACM (só para o CloudFront, em us-east-1) | Vercel e Caddy emitem os seus sozinhos |

## Decisões (ADR curtos)

### ADR-01 — S3 + CloudFront + Route 53 para mídia e entrega
- **Decisão:** fotos no S3 privado, entregues pelo CloudFront em `cdn.jocevs.com.br`. Um único bucket, `jocevs`, com pastas por tipo de arquivo (ADR-06).
- **Por quê:** barato, escala no pico dos jogos sem trabalho extra, e a CDN reduz latência em rede móvel fraca.
- **Consequência:** URLs de foto nunca mudam; ao trocar uma foto, gera-se uma chave nova (evita cache velho).

### ADR-02 — Toda conexão parte da API
- **Decisão:** o client só conversa com a API. Banco e S3 só são acessados pela API.
- **Por quê:** credenciais AWS ficam só no servidor, as permissões (RN-40 a RN-47) são aplicadas num único ponto, e dá para validar tipo e tamanho do arquivo.
- **Consequência:** o upload passa pela API (multipart) em vez de URL pré-assinada direto para o S3. Fica mais simples e seguro, mas a API recebe os bytes. Com poucos uploads simultâneos (só a equipe do painel envia, RN-32) isso é tranquilo.
- **Alternativa descartada:** URL pré-assinada (client → S3). Quebraria a regra de que a conexão parte da API.
- **Alternativa descartada:** navegador enviando direto para a API. Exigiria entregar um token curto ao navegador (risco em caso de XSS) e liberar CORS. O envio pelo servidor do painel mantém o token só no servidor.

### ADR-03 — Hospedagem: Next.js na Vercel, API + banco numa EC2 (decidido)
- **Decisão:** um `docker-compose.yml` na raiz sobe **API, PostgreSQL e Caddy** numa única EC2. O Next.js vai para a Vercel.
- **Por quê:** é o desenho mais simples e barato para um evento de ~1 mês. O ISR funciona nativamente na Vercel, que já entrega CDN e HTTPS.
- **Consequências:**
  - Sem alta disponibilidade: se a EC2 cair, o painel e os dados novos param. As páginas já geradas continuam no ar na Vercel até expirarem.
  - Plano **Hobby** da Vercel é para uso não comercial. Se o evento tiver patrocínio ou for contratado, verificar se precisa do plano Pro.
  - Segurança da EC2: Security Group abre só 80/443 (e 22 restrito ao seu IP); a porta do Postgres **não** é publicada, só a rede interna do compose enxerga o banco.
  - Usar **IP elástico**, para o registro `api` no Route 53 não mudar ao reiniciar.
- **Alternativa descartada:** ECS/App Runner (mais caro e trabalhoso para o porte).

### ADR-04 — Banco de dados: PostgreSQL em container, com TypeORM (decidido)
- **Decisão:** PostgreSQL no mesmo compose da API, dados em volume Docker (ou diretório do host) em disco EBS.
- **TypeORM:** entidades por módulo, **migrations versionadas** (`synchronize: false` em produção).
- **Backup:** `pg_dump` diário agendado (cron na EC2 ou container) enviando para um bucket S3 separado, com retenção de ~14 dias. **Testar a restauração uma vez antes do evento.** Sem RDS, esse backup é a única proteção contra perda de dados.
- **Por quê:** volume minúsculo (algumas centenas de partidas); RDS custaria mais que a EC2 inteira.

### ADR-05 — Cache e atualização do placar (sem tempo real)
- Páginas públicas (home, jogos, classificação, galeria) buscam dados **no servidor**, **sem cache**: cada acesso consulta a API. Decisão de 25/10/2026 para que toda mudança do painel apareça na hora durante os testes. A falha da API é tratada dentro do serviço (lista vazia ou `null`) e a parte que depende dela fica em `<Suspense>`. **Pendência antes de 4/12:** medir a carga dos dias de jogo na API/EC2 e, se for preciso, voltar com cache curto (`use cache` + `cacheTag`, invalidado ao finalizar a partida) para cumprir o RNF-03.
- Ao **finalizar uma partida**, a API chama (com um segredo compartilhado) a rota de *on-demand revalidation* do Next na Vercel, que atualiza só as páginas afetadas (partida, time, jogos, classificação).
- Meta: resultado no ar em até ~1 min (RNF-04). Sem WebSocket e sem polling no client.
- Classificação calculada pela API na hora da requisição e cacheada. Não é gravada (RN-19).

### ADR-06 — Fotos: processamento no upload
- A API recebe a imagem, valida tipo (JPEG/PNG/WebP) e tamanho, corrige a rotação, remove os metadados, converte para **um único arquivo WebP** de até 1600 px de largura (qualidade 78) com `sharp` e grava no S3.
- Motivo: foto de celular tem vários MB; entregar o original no 4G de uma cidade do interior estraga a experiência (RNF-02).
- **Um bucket (`jocevs`), pastas legíveis por dono do arquivo.** Cada foto vira **um arquivo WebP** e é gravada assim:

  | Tipo | Pasta e nome (sem a variante) |
  |------|-------------------------------|
  | Foto do time | `teams/{categoria}/{time}/team-{chave}.webp` |
  | Foto do melhor jogador | `matches/{categoria}/{time-a}-x-{time-b}-{AAAA-MM-DD}-{HHmm}/best-player/best-player-{chave}.webp` |
  | Galeria do sub-evento | `sub-events/{sub-evento}/photo-{chave}.webp` |
  | História | `history/{ano}/{item}/photo-{chave}.webp` |

- **Pastas legíveis:** os nomes das pastas são slugs (minúsculas, números e hífens), sem espaços nem acentos. `{categoria}` é modalidade + nome + gênero (`futsal-sub-15-masculino`; o gênero não repete se o nome já o traz), `{time}` é o slug do time, `{sub-evento}` é o tipo (`jocev-futsal`) e o horário da partida é o de Fortaleza no momento do envio. Trocar a data da partida depois não move arquivos já enviados: a chave guardada no banco continua valendo.
- **Nome padronizado:** `{nome-padrão}-{chave}.webp`. O nome padrão depende do tipo (`team`, `photo`, `best-player`) e a `{chave}` são 24 caracteres hexadecimais aleatórios (12 bytes). O nome que o arquivo tinha no celular nunca é usado nem gravado.
- O banco guarda a **chave do arquivo** (a coluna `photo_key`/`storage_key`, já com `.webp`). A URL pública é `https://cdn.jocevs.com.br/{chave}`. Fotos enviadas antes desta mudança, em três tamanhos, têm chave sem extensão e continuam sendo lidas e apagadas pelos três arquivos `{chave}-{thumb|medium|large}.webp`.
- **Download:** a foto é guardada em WebP, mas o botão de baixar entrega **PNG**. A rota `/galeria/download` do client busca o WebP na CDN e converte com `sharp`. O PNG foi preferido ao JPG porque o WebP já tem perda: o PNG guarda os pixels decodificados sem perder mais nada (o JPG recomprimiria), ao custo de um arquivo maior.
- Cada arquivo sobe com `Cache-Control: public, max-age=31536000, immutable`: como a chave muda a cada troca, o cache nunca fica velho.
- A API lê JPG, PNG ou WebP, corrige a rotação do celular e **descarta os metadados** (EXIF, localização).
- **Não guardar o original**, só o arquivo reduzido (decisão para economizar disco e custo; avisar a equipe para manter as fotos originais no celular/Drive). Decisão de 25/10/2026: um arquivo só por foto, no lugar de três tamanhos, para simplificar o bucket; a grade da galeria passa a carregar o mesmo arquivo do visualizador.
- Limites: até 10 MB por foto; processamento com no máximo 2 fotos por vez para não travar a instância pequena; o painel envia as fotos da galeria em fila, até 4 por vez, cada uma reduzida no navegador antes do envio. Falha de conexão é tentada de novo até 3 vezes; o que ainda falhar pode ser reenviado pelo botão "Reenviar as que falharam", sem repetir as que já subiram. O painel avisa antes de fechar a aba durante o envio e atualiza a galeria só ao fim de cada rodada. A API grava as fotos simultâneas com a ordem sequencial garantida (trava por sub-evento no banco).
- **Volume estimado:** ~2.500 fotos × ~0,3 a 0,5 MB (WebP de 1600 px) ≈ **0,8 a 1,3 GB**. Premissa: tamanhos típicos de WebP; confirmar com fotos reais. Ficam folgados no S3 e no tráfego gratuito do CloudFront.

### ADR-07 — Autenticação e autorização
- Login por e-mail e senha (hash com `scrypt`) ou por conta Google. O Google só autentica quem **já tem usuário ativo** com o mesmo e-mail (verificado pelo Google); o login não cria usuário.
- **Token de acesso** JWT de curta duração (15 min), enviado pelo client à API. **Token de renovação** opaco (7 dias), guardado na API só como hash SHA-256. Cada renovação gira o token (o antigo deixa de valer, com tolerância de 10 s para requisições paralelas); reusar um token já girado encerra a sessão inteira.
- O client guarda os dois em cookies `httpOnly`; o `proxy.ts` renova o acesso sozinho quando falta menos de 1 minuto para expirar. Usuário desativado perde o acesso na hora (a API confere o usuário a cada requisição).
- Login com Google: o client conduz o fluxo (código de autorização com PKCE, `state` e `nonce`); a API valida o `id_token` com a biblioteca oficial do Google (assinatura, emissor, público e validade).
- As **permissões efetivas** são resolvidas na API (papel + concessões − revogações) e verificadas por *guard* em cada rota (`@RequirePermission('match:record-score')`).
- O client usa a lista de permissões só para **esconder botões**; quem barra é sempre a API (RF-32).

### ADR-08 — PWA
- Manifesto (`app/manifest.ts`) e service worker escrito à mão em `public/sw.js`, sem biblioteca: ele é pequeno e a regra principal é *não* guardar páginas. Ícones gerados do emblema do JOCEV'S sobre fundo branco (192, 512 e maskable); a abertura do app usa esse fundo e o azul da marca como cor do tema.
- Estratégia: **páginas nunca são guardadas** (cada visita pede à rede; sem internet, mostra `public/offline.html`). Arquivos do build (`/_next/static/`) vão para o cache e saem de lá; imagens da marca (`/brand/`, `/icons/`) aparecem do cache e são atualizadas em segundo plano. Requisições que não são GET, de outro domínio ou de dados da página passam direto. Evita mostrar resultado desatualizado.
- O registro só acontece em produção, e `/sw.js` é servido sem cache (`next.config.ts`).
- Notificações push ficam **fora do MVP**.

### ADR-09 — Compartilhamento por link (RF-11)
- A partida (`/jogos/:id`) e a galeria do sub-evento (`/galeria/:subEventId`) têm `generateMetadata` com título, descrição e imagem para a prévia do WhatsApp (Open Graph e Twitter card).
- Foto da galeria: o link leva `?foto=<id>`; a galeria do sub-evento abre o visualizador nessa foto e usa **a própria foto** como imagem da prévia. Sem `?foto=`, a partida usa o **cartão do placar** gerado em `/jogos/:id/cartao` (imagem 1200x630 com `ImageResponse`, só texto) e a galeria não tem imagem.
- O botão usa o compartilhamento nativo do aparelho (`navigator.share`) e, onde não existe (desktop), abre o WhatsApp com o texto e o link.
- As URLs absolutas da prévia vêm de `metadataBase`, calculado de `SITE_URL` **no build**: defina `SITE_URL` (domínio público do site) no ambiente de build da Vercel.

### ADR-10 — Backup do site no S3 para desligar a API
- **Decisão:** o painel gera, por entidade, um backup em JSON no bucket (`backup/{entidade}/page-{n}.json`), no mesmo formato paginado das respostas da API, com 100 itens por arquivo. Com `LANDING_DATA_SOURCE=s3`, os serviços das páginas públicas leem esses arquivos pelo CloudFront e aplicam no servidor do Next os mesmos filtros que a API aplicaria (sub-evento, categoria, situação, fase, página de fotos). Com `api` (padrão), nada muda.
- **Por quê:** permite desligar a EC2 por alguns dias sem tirar o site do ar. O formato igual ao da API deixa os componentes intocados: só os serviços escolhem a fonte.
- **Consequências:**
  - Continua valendo o ADR-02: só a API grava no S3. O client só **lê** arquivos públicos pelo CloudFront, como já faz com as fotos, e não recebe credencial da AWS.
  - O backup é uma foto do momento: depois de mudar algo no painel, refaça o backup da entidade. Os arquivos sobem com `Cache-Control: no-cache`, então o CloudFront mostra a versão nova em segundos.
  - No modo `s3`, as páginas públicas não chamam a API (nem a da transmissão, que some), para não esperarem por um servidor desligado. O painel sempre usa a API.
  - A classificação vai calculada no backup dos grupos; ela não é recalculada a partir das partidas salvas.
  - O usuário IAM da API passa a precisar de `s3:ListBucket` restrito ao prefixo `backup/`.
  - O mesmo backup serve de recuperação do banco: o comando `restore:backup` lê os arquivos do bucket e grava tudo numa transação, casando sub-eventos e categorias com os que as migrations criam (pelo tipo e pelo nome) e mantendo os demais ids. Nesse caso a API lê o bucket (`s3:GetObject`), como única exceção ao "só grava e apaga".

## Estrutura de pastas sugerida
```
api/src/
  config/ database/          # variáveis de ambiente, conexão e migrations
  resources/                 # um resource por entidade (ver CLAUDE.md)
    edition/ sub-event/ category/ team/ match/ photo/ history-item/
    user/ role/ auth/ health/
    <resource>/{controllers,services,repository,dto,entities,...}/ e <resource>.module.ts
client/src/
  app/              # só rotas finas e layouts (App Router)
    (public)/       # /, /jogos, /times/[id], /galeria, /historia (layout público)
    (admin)/admin/  # painel (layout neutro, renderizado no navegador)
  features/         # home, schedule, jogos, galeria, admin: components/, data/, hooks/, lib/, services/
  components/       # compartilhados: layout/, motion/ (animações), ui/
  lib/              # cliente da API, configuração, fontes
  styles/           # tokens.css e surfaces.css: identidade visual trocável (RNF-06)
```

## Riscos
| Risco | Mitigação |
|-------|-----------|
| Identidade visual atrasa | Design tokens trocáveis; construir com visual neutro |
| Pico de acesso no dia das finais | Hoje sem cache de dados: cada visita consulta a API na EC2. Testar carga antes do dia 4/12 e, se preciso, voltar com cache curto no servidor + CloudFront nas fotos |
| EC2 cair no meio do evento | Alarme no CloudWatch, `restart: unless-stopped` no compose, AMI/snapshot antes do evento |
| Placar errado lançado no celular | Confirmação antes de finalizar; correção permitida (RN-23); registro de quem finalizou |
| Custo de nuvem surpresa | Alerta de orçamento no AWS Budgets; instância única e AWS Budgets com alerta |
| Perda de dados | `pg_dump` diário para o S3 + restauração testada; snapshot EBS antes do evento |
