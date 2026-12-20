# 09 — Endpoints da API

Endpoints já implementados. Toda rota exige `Authorization: Bearer <token>`, exceto as marcadas como públicas.

## Formato das respostas
Toda resposta segue o padrão definido por `ResponseInterceptor` e `HttpExceptionFilter` (registrados globalmente em `app.setup.ts`).

**Sucesso (um item ou ação):**
```json
{ "status": "success", "result": { "id": 1, "name": "Ana" } }
```

**Sucesso (lista, com paginação por `?offset=0&limit=100`):**
```json
{
  "status": "success",
  "count": 25,
  "currentPage": 1,
  "totalPages": 1,
  "next": null,
  "previous": null,
  "results": []
}
```
`next` e `previous` são links completos, já com os demais filtros da consulta. Respostas `204` não têm corpo.

**Erro:**
```json
{
  "status": "error",
  "message": "Conflito de dados",
  "data": null,
  "errors": {
    "code": "EMAIL_ALREADY_EXISTS",
    "field": "email",
    "detail": "Já existe um usuário com este e-mail."
  }
}
```
- `detail`: uma frase em português, pronta para exibir ao usuário.
- `field`: nome do campo que falhou (ex.: `email`, `password`); o client mostra o `detail` junto ao campo. Vazio quando o erro não é de um campo.
- `code`: identificador estável para o client decidir comportamento (ex.: `INVALID_CREDENTIALS`, `LAST_PERMISSIONS_MANAGER`, `VALIDATION_ERROR`).
- Erros inesperados (500) nunca expõem a mensagem interna; ficam só no log do servidor.

**Como lançar erros no código:** `throw new ConflictException(apiError('CODIGO', 'Frase para o usuário.', 'campo'))` (`common/errors/api-error.ts`). Mensagens de validação dos DTOs ficam em `common/validation/validation-messages.ts`.

## Identificadores e filtros
- **IDs são UUID v4** (ex.: `a3bb189e-8bf9-4888-9912-ace4e6543002`), gerados pelo banco. Um `:id` que não seja UUID v4 devolve 400 (`INVALID_ID`, campo `id`).
- **Toda listagem aceita filtros pela query string**, combinados com `E`, além da paginação `?offset=0&limit=100`. Parâmetro desconhecido ou valor inválido devolve 400 (`VALIDATION_ERROR`, com o `field` do parâmetro). Os links `next` e `previous` preservam os filtros.
- **`search`** faz busca parcial, sem diferenciar maiúsculas de minúsculas, no nome (máx. 120 caracteres). Em `/users` busca no nome ou no e-mail.

| Listagem | Filtros |
|----------|---------|
| `GET /editions` | `year`, `search` |
| `GET /editions/:editionId/sub-events` | `type` |
| `GET /sub-events/:subEventId/categories` | `gender` (`MALE`/`FEMALE`), `search` |
| `GET /categories/:categoryId/groups` | `search` |
| `GET /categories/:categoryId/teams` | `groupId`, `city` (parcial), `search` |
| `GET /users` | `active` (`true`/`false`), `roleId`, `search` |
| `GET /matches` | `categoryId`, `subEventId` e todos os filtros da linha abaixo |
| `GET /categories/:categoryId/matches` | `stage`, `groupId`, `round`, `status`, `teamId` (time de qualquer lado), `scheduledFrom`, `scheduledTo` (data e hora ISO 8601) |

Exemplo: `GET /categories/<id>/teams?city=viçosa&search=cen&limit=20`.

## Autenticação
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| POST | `/auth/login` | pública | Recebe `email` e `password`; devolve `{ accessToken, accessTokenExpiresAt, refreshToken, refreshTokenExpiresAt }`. Limite de 5 tentativas por minuto (429 depois disso) |
| POST | `/auth/google` | pública | Recebe `idToken` e `nonce` do login com Google; devolve os mesmos tokens do login. 403 `GOOGLE_EMAIL_NOT_AUTHORIZED` se o e-mail não tem usuário ativo; 401 `GOOGLE_TOKEN_INVALID`, `GOOGLE_NONCE_MISMATCH` ou `GOOGLE_EMAIL_UNVERIFIED`; 503 `GOOGLE_LOGIN_UNAVAILABLE` sem `GOOGLE_CLIENT_ID`. Mesmo limite do login |
| POST | `/auth/refresh` | pública | Recebe `refreshToken`; devolve um novo par de tokens e invalida o recebido (tolerância de 10 s para requisições paralelas). 401 `INVALID_REFRESH_TOKEN` se desconhecido, expirado ou já reutilizado (reuso encerra a sessão inteira); 401 `USER_INACTIVE` se o usuário foi desativado |
| POST | `/auth/logout` | pública | Recebe `refreshToken` e encerra a sessão dele. 204, mesmo se o token já não existir |
| GET | `/auth/me` | qualquer usuário logado | Usuário atual com as permissões efetivas (o client usa para esconder botões; a API é quem barra) |
| GET | `/health` | pública | Estado da API e do banco (200 ou 503) |

## Usuários (RF-30)
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| GET | `/users` | `user:manage` | Lista usuários com `roles` (`id`, `name`, `primary`); nunca devolve a senha |
| GET | `/users/:id` | `user:manage` | Um usuário. 404 `USER_NOT_FOUND` |
| POST | `/users` | `user:manage` | Cria usuário: `name`, `email`, `password` (mínimo de 6 caracteres), `roleId` (vira o grupo principal). 409 se o e-mail já existe |
| PATCH | `/users/:id` | `user:manage` | Edita parcialmente `name`, `email` e `password` (todos opcionais). 409 se o e-mail é de outro usuário |
| DELETE | `/users/:id` | `user:manage` | Exclui (204). 403 `CANNOT_DELETE_SELF`; 409 `LAST_PERMISSIONS_MANAGER` (RN-46); 409 `USER_HAS_HISTORY` se já lançou resultado ou enviou foto (RN-47: desative em vez de excluir) |
| PATCH | `/users/:id/activate` | `user:manage` | Reativa o usuário |
| PATCH | `/users/:id/deactivate` | `user:manage` | Desativa. 409 se for o último gestor de permissões (RN-46) |
| PUT | `/users/:id/roles` | `user:manage-permissions` | Troca todos os grupos: `{ "roleIds": [...], "primaryRoleId": "..." }`. 400 `PRIMARY_ROLE_NOT_ASSIGNED` se o principal não está na lista; 404 `ROLE_NOT_FOUND`; 403 se for o próprio usuário (RN-45); 409 pela RN-46 |

## Permissões individuais (RF-31)
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| GET | `/users/:id/permissions` | `user:manage` | Permissões efetivas e concessões/revogações do usuário |
| PUT | `/users/:id/permissions/:permission` | `user:manage-permissions` | Define `{ "effect": "GRANTED" \| "REVOKED" }`. 204 |
| DELETE | `/users/:id/permissions/:permission` | `user:manage-permissions` | Remove a concessão/revogação. 204 |

`:permission` é um dos códigos do catálogo (ex.: `photo:delete`). Regras: ninguém altera as **próprias** permissões (RN-45, 403) e a mudança nunca pode deixar o sistema sem um usuário ativo com `user:manage-permissions` (RN-46, 409).

## Edições e sub-eventos (RF-21)
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| GET | `/editions` | pública | Lista as edições (ano mais recente primeiro) |
| GET | `/editions/:id` | pública | Uma edição |
| POST | `/editions` | `schedule:manage` | Cria edição: `year` (2000–2100), `name`, `description?`. 409 se o ano já existe |
| PATCH | `/editions/:id` | `schedule:manage` | Altera os campos informados |
| GET | `/editions/:editionId/sub-events` | pública | Sub-eventos da edição, por data de início |
| GET | `/sub-events/:id` | pública | Um sub-evento |
| POST | `/editions/:editionId/sub-events` | `schedule:manage` | Cria: `type`, `name`, `startDate`, `endDate` (`AAAA-MM-DD`), `description?`, `location?`. 409 se a edição já tem o tipo; 400 se `endDate` < `startDate` |
| PATCH | `/sub-events/:id` | `schedule:manage` | Altera nome, descrição, datas e local (o `type` não muda) |

A edição **2026** e os 8 sub-eventos do calendário (abertura 4/12, handebol 4–6/12, festival cultural 8/12, futsal 9–19/12, vôlei de areia e corrida 13/12, ecopedal 20/12, festa 27–28/12) vêm do seed da migration.

## Categorias, grupos e times (RF-22)
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| GET | `/sub-events/:subEventId/categories` | pública | Categorias do sub-evento |
| GET | `/categories/:id` | pública | Uma categoria |
| POST | `/sub-events/:subEventId/categories` | `team:manage` | Cria: `name`, `gender` (`MALE`/`FEMALE`), `ageRange?`. 400 se o sub-evento não é futsal nem handebol (RN-03); 409 se o nome já existe no sub-evento |
| PATCH | `/categories/:id` | `team:manage` | Altera nome, gênero e faixa etária |
| GET | `/categories/:categoryId/groups` | pública | Grupos da categoria, por nome |
| GET | `/groups/:id` | pública | Um grupo |
| POST | `/categories/:categoryId/groups` | `team:manage` | Cria: `name`. 409 se o nome já existe na categoria |
| PATCH | `/groups/:id` | `team:manage` | Renomeia |
| DELETE | `/groups/:id` | `team:manage` | Exclui o grupo; os times dele ficam sem grupo. 204 |
| GET | `/categories/:categoryId/teams` | pública | Times da categoria, por nome |
| GET | `/teams/:id` | pública | Um time |
| POST | `/categories/:categoryId/teams` | `team:manage` | Cria: `name`, `city`, `slug?`, `abbreviation?` (2 a 10 caracteres), `photoKey?`, `groupId?`. Sem `slug`, ele é gerado do nome. 409 se o nome ou o slug já existem na categoria; 400 se o grupo é de outra categoria (RN-13) |
| PATCH | `/teams/:id` | `team:manage` | Altera os campos informados (`groupId: null` tira o time do grupo; `abbreviation: null` e `photoKey: null` limpam o campo). O slug não muda sozinho quando o nome muda |
| DELETE | `/teams/:id` | `team:manage` | Exclui o time. 204 |
| PUT | `/teams/:id/photo` | `team:manage` | Troca a foto do time. `multipart/form-data` com o arquivo no campo `file` (JPG, PNG ou WebP, até 10 MB). A API converte para um único WebP de até 1600 px, grava no S3 em `teams/{categoria}/{time}/team-{chave}.webp`, atualiza `photoKey` e apaga o arquivo antigo. Devolve o time. Erros: 400 `FILE_REQUIRED`, `FILE_TYPE_INVALID` e `IMAGE_UNREADABLE` (campo `file`), 413 `PAYLOAD_TOO_LARGE`, 503 `STORAGE_NOT_CONFIGURED` e `STORAGE_UNAVAILABLE`. Limite de 20 envios por minuto |
| DELETE | `/teams/:id/photo` | `team:manage` | Tira a foto do time (`photoKey` vira nulo) e apaga os arquivos do S3. Devolve o time |
| POST | `/team-imports` | `team:manage` | Cadastra grupos e times de várias categorias de uma vez (RN-55): `{ rows: [{ categoryId, group, name, city, abbreviation? }] }`, de 1 a 300 linhas. Reaproveita os grupos que já existem na categoria e cria os demais, tudo em uma transação. Devolve `{ groupsCreated, teamsCreated }`. 409 `TEAM_NAME_TAKEN` ou `TEAM_SLUG_TAKEN` e 400 `TEAM_NAME_INVALID` com `detail` iniciado por `Linha N:` e `field` `rows.<índice>.name`; nada é gravado em caso de erro |
| POST | `/match-imports` | `match:create` | Cadastra partidas da fase de grupos de várias categorias de uma vez (RN-56): `{ rows: [{ categoryId, teamAId, teamBId, scheduledAt, location? }] }`, de 1 a 300 linhas. O grupo é o dos dois times; tudo em uma transação. Devolve `{ matchesCreated }`. 400 (`SAME_TEAM`, `TEAM_NOT_IN_CATEGORY`, `TEAM_WITHOUT_GROUP`, `TEAM_NOT_IN_GROUP`) ou 409 `FIXTURE_DUPLICATED` com `detail` iniciado por `Linha N:` e `field` `rows.<índice>.<campo>`; nada é gravado em caso de erro |

As 11 categorias da edição 2026 (RN-11: 7 de handebol e 4 de futsal) vêm do seed da migration. O time guarda só a chave do arquivo da foto (`photoKey`), e a URL é `https://cdn.jocevs.com.br/{photoKey}`. O bloqueio de excluir time com partidas (RN-33) já vale.

## Partidas e resultados (RF-04, RF-05, RF-23)
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| GET | `/categories/:categoryId/matches` | pública | Partidas da categoria, por data |
| GET | `/matches` | pública | Partidas de **todas as categorias**, por data, já com `teamA`, `teamB` e `category` embutidos (sem chamadas extras para descobrir nomes). Filtros: os de `/categories/:categoryId/matches` mais `categoryId` e `subEventId` (a modalidade é o sub-evento: futsal ou handebol). `subEventId` e `categoryId` juntos só devolvem partidas se a categoria for do sub-evento. 404 se o sub-evento ou a categoria não existe |
| GET | `/matches/slug/:slug` | pública | A mesma partida de `/matches/:id`, buscada pelo `slug` (usado nas URLs públicas `/jogos/<slug>`). 404 `MATCH_NOT_FOUND` se não existe |
| GET | `/matches/:id` | pública | Uma partida, com placar, pênaltis, vencedor e melhor jogador quando finalizada |
| POST | `/categories/:categoryId/matches` | `match:create` | Cria (sempre `SCHEDULED`): `stage` (`GROUP`/`KNOCKOUT`), `scheduledAt`, `teamAId`, `teamBId`, `location?` (`SQUARE_1`, `SQUARE_2` ou `GYMNASIUM`, RN-50), `groupId` (fase de grupos) ou `round` (mata-mata) |
| PATCH | `/matches/:id` | `match:edit` (só Admin) | Altera `scheduledAt`, `location`, `teamAId`, `teamBId`. `location: null` limpa o local; qualquer valor fora do enum devolve 400 (`VALIDATION_ERROR`, campo `location`). Trocar time só em partida `SCHEDULED` (409 `MATCH_ALREADY_FINALIZED`) |
| PUT | `/matches/:id/result` | `match:record-score` | Lança o resultado (jogado, W.O. ou W.O. dos dois times) e finaliza a partida; chamar de novo **corrige o resultado** (RN-23) |
| POST | `/match-result-resets` | `match:reset-scores` | Restaura os placares (RN-57): todas as partidas finalizadas voltam a `SCHEDULED` sem resultado, pênaltis, vencedor nem melhor jogador, em uma única operação. Sem corpo. Devolve `{ matchesReset }` |
| DELETE | `/matches/:id` | `match:create` | Exclui a partida. 204 |
| GET | `/groups/:groupId/fixture-suggestions` | `match:create` | Sugere os confrontos todos contra todos do grupo que ainda não têm partida (RN-30): `{ round, teamAId, teamBId }`. Não grava nada |
| POST | `/categories/:categoryId/bracket/suggestion` | `match:create` | Sugere a primeira rodada do mata-mata (RN-27): `teamIds` (2, 4, 8, 16 ou 32 times, do melhor para o pior cabeça de chave). Devolve `{ round, bracketPosition, teamAId, teamBId }`. Não grava nada |
| GET | `/categories/:categoryId/bracket/next-matches` | `match:create` | Sugere as partidas das próximas rodadas (RN-28): `{ round, bracketPosition, teamAId, teamBId, scheduledAt, matchId }`. `matchId` preenchido indica partida agendada a atualizar (`PATCH /matches/:id`); nulo, partida a criar. Não grava nada |
| POST | `/categories/:categoryId/matches/batch` | `match:create` | Cria de uma vez as partidas revisadas pela organização (até 64), em uma transação: os campos de `POST /categories/:categoryId/matches` mais `bracketPosition` (obrigatório no mata-mata, proibido na fase de grupos). Devolve as partidas criadas |

**Sugestões e criação em lote (RN-27, RN-28, RN-30):** a sugestão do chaveamento devolve `BRACKET_SIZE_INVALID` e `BRACKET_TEAMS_DUPLICATED` (campo `teamIds`) e `TEAM_NOT_IN_CATEGORY`. Finalizar uma partida (`PUT /matches/:id/result`) não cria nem altera outras partidas. A criação em lote valida cada partida como a criação individual e recusa, com 400, `BRACKET_POSITION_REQUIRED`, `BRACKET_POSITION_NOT_ALLOWED`, `BRACKET_POSITION_OUT_OF_RANGE`, `BRACKET_SLOT_TAKEN` (posição já ocupada), `FIXTURE_DUPLICATED` (confronto já existente no grupo) e `BRACKET_FIRST_ROUND_INVALID` (primeira rodada incompleta: precisa de 1, 2, 4, 8 ou 16 partidas com posições de 0 em diante). Erros de campo de um item vêm como `matches.<índice>.<campo>`.

**Criação (RN-15):** os dois times são diferentes (`SAME_TEAM`) e da categoria da partida (`TEAM_NOT_IN_CATEGORY`). Na fase de grupos exige `groupId` e proíbe `round` (`GROUP_REQUIRED`, `ROUND_NOT_ALLOWED`) e os dois times têm de ser do grupo (`TEAM_NOT_IN_GROUP`). No mata-mata exige `round` e proíbe `groupId` (`ROUND_REQUIRED`, `GROUP_NOT_ALLOWED`). Rodadas: `ROUND_OF_16`, `QUARTER_FINAL`, `SEMI_FINAL`, `THIRD_PLACE`, `FINAL`.

**Resultado:** `resultType` (`PLAYED`, padrão; `WALKOVER`; `DOUBLE_WALKOVER`). Jogado: `scoreA` e `scoreB` (0 a 999) obrigatórios (`SCORE_REQUIRED`); a resposta traz `winnerId` calculado (nulo no empate da fase de grupos, que vale 1 ponto, RN-20).
- **Pênaltis (RN-22, RN-24):** `penaltiesA` e `penaltiesB` só no mata-mata e só quando o jogo empata; neles são obrigatórios e precisam definir um vencedor (`PENALTIES_REQUIRED`, `PENALTIES_TIED`, `PENALTIES_NOT_ALLOWED`, `PENALTIES_INCOMPLETE`). O placar do jogo não muda.
- **Melhor jogador (RN-18), opcional:** `bestPlayerName`, `bestPlayerTeamId` (um dos dois times da partida, `BEST_PLAYER_TEAM_INVALID`) e `bestPlayerPhotoKey?`. Sem nome, os outros dois também não podem vir (`BEST_PLAYER_NAME_REQUIRED`). Um novo `PUT` substitui tudo o que foi lançado antes.
- **W.O. (RN-25, RN-26):** `resultType: WALKOVER` com `walkoverWinnerId` (o time que compareceu, um dos dois da partida; `WALKOVER_WINNER_REQUIRED`, `WALKOVER_WINNER_INVALID`). `DOUBLE_WALKOVER` não tem vencedor (`DOUBLE_WALKOVER_WITH_WINNER`) e não existe no mata-mata (`DOUBLE_WALKOVER_IN_KNOCKOUT`). Em ambos o placar, os pênaltis e o melhor jogador são recusados (`WALKOVER_HAS_NO_PLAY`) e a resposta traz `scoreA`/`scoreB` nulos.
- Quem finalizou e quando fica gravado (RN-47); a API pública só devolve `finalizedAt`.

**Exclusões bloqueadas (RN-33):** excluir um time ou um grupo que tenha partidas devolve 409 (`TEAM_HAS_MATCHES`, `GROUP_HAS_MATCHES`); apague as partidas antes. 
## Classificação (RF-06)
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| GET | `/categories/:categoryId/standings` | pública | Tabela de cada grupo da categoria: `[{ groupId, groupName, rows }]` |
| GET | `/groups/:id/standings` | pública | Tabela de um grupo |
| GET | `/categories/:categoryId/seeding` | pública | Classificados confirmados de todos os grupos na ordem sugerida de cabeças de chave: `[{ seed, teamId, teamName, groupId, groupName, qualifiedPosition }]` (RN-29). Vazio enquanto nenhum grupo confirmou |
| PUT | `/groups/:id/qualified` | `team:manage` | Confirma os classificados do grupo: `{ teamIds }` do 1º ao último colocado, só times do grupo e sem repetir (`TEAM_NOT_IN_GROUP`, `QUALIFIED_TEAMS_DUPLICATED`). Substitui a lista anterior; lista vazia limpa a confirmação. Devolve `[{ teamId, position }]` |

A classificação é **calculada na hora** a partir das partidas `FINALIZED` da fase de grupos (RN-16, RN-19), nunca gravada. Cada linha traz `position`, `teamId`, `teamName`, `played`, `wins`, `draws`, `losses`, `goalsFor`, `goalsAgainst`, `goalDifference`, `points`, `walkoverLosses`, `tied` (os critérios não separaram o time de outro, RN-21) e `qualifiedPosition` (posição confirmada pela equipe técnica, ou nulo, RN-29). Vitória vale 3, empate 1 e derrota 0 (RN-20); o W.O. dá vitória e vale 2x0 no saldo (RN-25) e o W.O. dos dois times conta derrota para ambos (RN-26). Times sem jogo aparecem zerados. Desempate pelo edital (RN-21). A tabela não calcula quem classifica: a equipe técnica confirma os classificados de cada grupo (RN-29).

## Relatórios em PDF (RF-38)
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| GET | `/reports/matches` | `report:download` | PDF da tabela de jogos (A4 paisagem), partidas separadas por dia (RN-59) |
| GET | `/reports/standings` | `report:download` | PDF da classificação de cada grupo, por categoria (RN-59) |

Parâmetros: `editionId` (obrigatório) e `categoryIds` (opcional, identificadores separados por vírgula, até 200). Sem `categoryIds`, o relatório traz todas as categorias de futsal e handebol da edição. Uma categoria que não é da edição devolve 400 `REPORT_CATEGORY_NOT_IN_EDITION` (campo `categoryIds`). A resposta é o próprio arquivo (`Content-Type: application/pdf`, `Content-Disposition: attachment; filename="tabela-de-jogos-AAAA-MM-DD.pdf"` ou `classificacao-dos-grupos-AAAA-MM-DD.pdf`), **sem** o envelope `status`/`result`: o `ResponseInterceptor` deixa passar arquivos (`StreamableFile`). Os erros seguem o formato padrão. No painel, o navegador baixa pela rota `/admin/relatorios/{jogos|classificacao}?categorias=...` do client, que busca a edição do ano e repassa o PDF com o token da sessão.

## Backup do site no S3 (RF-39)
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| GET | `/backups` | `backup:manage` | Situação do backup de cada entidade: `entity`, `files` (quantos arquivos há no bucket) e `updatedAt` (data da primeira página, ou nulo se nunca foi feito) |
| POST | `/backups` | `backup:manage` | Gera o backup de uma entidade da edição (RN-60). Corpo: `editionId` e `entity` (`sub-events`, `categories`, `teams`, `groups`, `matches` ou `galleries`). Devolve `entity`, `count` (itens salvos), `files` e `updatedAt` |

Os arquivos ficam em `backup/{entity}/page-{n}.json` no bucket `jocevs` e são lidos pelo CloudFront (`https://cdn.jocevs.com.br/backup/...`). Cada arquivo é uma **página da lista no formato da API**, com 100 itens: `status`, `count`, `currentPage`, `totalPages`, `next` e `previous` (endereço público do arquivo vizinho, ou nulo) e `results`. Sem itens, grava-se só `page-1.json` com `results` vazio. Os itens seguem o DTO da rota pública correspondente:

| Entidade | Itens | Rota de origem |
|----------|-------|----------------|
| `sub-events` | sub-evento | `/editions/:id/sub-events` |
| `categories` | categoria | `/sub-events/:id/categories` |
| `teams` | time | `/teams/:id` |
| `groups` | grupo (`id`, `categoryId`, `name`) com `rows`, as linhas da classificação | `/categories/:id/standings` |
| `matches` | partida com `teamA`, `teamB` e `category` | `/matches` |
| `galleries` | foto (`id`, `subEventId`, `photoKey`, `sortOrder`, `createdAt`) | `/sub-events/:id/photos` |

Os arquivos sobem com `Content-Type: application/json` e `Cache-Control: no-cache` (o CloudFront confere de novo a cada leitura). A primeira página é gravada por último, depois das demais. Sem armazenamento configurado: 503 `STORAGE_NOT_CONFIGURED`; falha do S3: 503 `STORAGE_UNAVAILABLE`.

## Galeria de fotos (RF-03, RF-26)
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| GET | `/sub-events/:subEventId/photos` | pública | Fotos do sub-evento, na ordem da galeria, **no máximo 100 por página** (`?offset=0&limit=100`; `limit` acima de 100 ou abaixo de 1 devolve 400 `VALIDATION_ERROR` no campo `limit`). Lista vazia se não há fotos. `count` traz o total e `next` aponta a página seguinte (use `?limit=1` para só contar e pegar a capa) |
| POST | `/sub-events/:subEventId/photos` | `photo:upload` | Envia uma foto (`multipart/form-data`, campo `file`, mesmas regras da foto do time) para o fim da galeria do sub-evento. Limite de 300 envios por minuto (o painel envia lotes grandes, até 4 fotos por vez) |
| PUT | `/photos/order` | `photo:delete` | Reordena as **primeiras fotos** da galeria: `{ photoIds }` (até 2000) com exatamente as N primeiras fotos do sub-evento, na nova ordem, que é o que o painel já carregou. As fotos depois delas não mudam de lugar (400 `PHOTO_ORDER_INVALID` se falta, repete, pula ou sobra alguma). Devolve essas fotos na nova ordem |
| DELETE | `/photos/:id` | `photo:delete` | Exclui a foto e apaga o arquivo do S3. 204 |

Cada foto vem como `{ id, subEventId, photoKey, sortOrder, createdAt }`; a URL é `https://cdn.jocevs.com.br/{photoKey}`. A galeria é só por sub-evento: não há foto por dia nem por partida (decisão de 03/11/2026). A foto do melhor jogador continua na partida (`/matches/:id/best-player/photo`).

## Transmissão ao vivo (RF-15, RF-33)
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| GET | `/live-streams/active` | pública | A transmissão ligada na home: `{ id, title, videoId, previewKey, startsAt }`. 404 `NO_ACTIVE_LIVE_STREAM` quando não há nenhuma |
| GET | `/live-streams` | `live:manage` | Todas as transmissões, a mais recente primeiro |
| GET | `/live-streams/:id` | `live:manage` | Uma transmissão. 404 `LIVE_STREAM_NOT_FOUND` |
| POST | `/live-streams` | `live:manage` | Cria (sempre desligada): `title`, `url` (link do YouTube ou o identificador do vídeo) e `startsAt` (data e hora ISO 8601). 400 `YOUTUBE_URL_INVALID` (campo `url`) se o link não for de um vídeo do YouTube |
| PATCH | `/live-streams/:id` | `live:manage` | Altera `title`, `url` e `startsAt`; só o que for enviado muda |
| PATCH | `/live-streams/:id/activate` | `live:manage` | Liga na home e desliga a que estava ligada (no máximo uma ligada, RN-51) |
| PATCH | `/live-streams/:id/deactivate` | `live:manage` | Desliga; a seção some da home |
| PUT | `/live-streams/:id/preview` | `live:manage` | Troca a arte de preview (`multipart/form-data`, campo `file`, mesmas regras da foto do time); apaga a arte antiga |
| DELETE | `/live-streams/:id/preview` | `live:manage` | Remove a arte de preview |
| DELETE | `/live-streams/:id` | `live:manage` | Exclui a transmissão e a arte de preview. 204 |

O site embute o vídeo pelo domínio `youtube-nocookie.com`. Para a transmissão aparecer no player, a live precisa permitir a incorporação no YouTube Studio.

## Indicadores (painel)
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| GET | `/indicators/overview` | usuário logado | Totais para o início do painel: `categories`, `teams`, `matches` (`total`, `scheduled`, `finalized`, `today`, `overdue`, `walkovers`, `completionRate`) e `goals` (`total`, `perMatch`) |
| GET | `/indicators/matches-by-day` | usuário logado | Partidas por dia (`date`, `scheduled`, `finalized`), em ordem de data |
| GET | `/indicators/categories-progress` | usuário logado | Por categoria: `teams`, `matches`, `finalized`, `completionRate`, `goals`, `goalsPerMatch` e o nome do sub-evento |
| GET | `/indicators/recent-results` | usuário logado | Últimos resultados lançados, com `finalizedByName` (no máximo 20; `limit` pagina como nas outras listas) |

Os indicadores são calculados na hora a partir das partidas, sem gravar nada. O dia de "hoje" e o agrupamento por dia usam o horário de Fortaleza (UTC-3). `completionRate` é a porcentagem inteira de partidas finalizadas; `perMatch` e `goalsPerMatch` são a média de gols por partida **jogada** (W.O. não entra), com duas casas. `overdue` conta partidas ainda `SCHEDULED` cujo horário já passou.

## Grupos e catálogo de permissões
| Método | Rota | Permissão | Descrição |
|--------|------|-----------|-----------|
| GET | `/permissions` | `user:manage` | Catálogo fixo de permissões: `code` e `description` (RN-40) |
| GET | `/roles` | `user:manage` | Grupos com `permissions`, `userCount` e `system` |
| GET | `/roles/:id` | `user:manage` | Um grupo. 404 `ROLE_NOT_FOUND` |
| POST | `/roles` | `user:manage-permissions` | Cria grupo: `name` e `permissions`. 409 `ROLE_NAME_ALREADY_EXISTS` |
| PATCH | `/roles/:id` | `user:manage-permissions` | Renomeia: `name` |
| PUT | `/roles/:id/permissions` | `user:manage-permissions` | Troca o pacote de permissões do grupo (RN-44): `{ "permissions": [...] }`. 403 se o usuário logado pertence ao grupo (RN-45); 409 pela RN-46 |
| DELETE | `/roles/:id` | `user:manage-permissions` | Exclui (204). 409 `SYSTEM_ROLE_PROTECTED` nos grupos padrão; 409 `ROLE_IN_USE` se ainda tem usuários (RN-49) |
