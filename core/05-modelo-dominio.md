# 05 — Modelo de domínio

## Diagrama de classes
```mermaid
classDiagram
  direction LR

  class Edition {
    +id
    +year
    +name
    +description
  }
  class SubEvent {
    +id
    +type : SubEventType
    +name
    +description
    +startDate
    +endDate
    +location
  }
  class ScheduleItem {
    +id
    +date
    +scheduleTime
    +title
    +description
    +location
  }

  class Modality {
    +id
    +name
  }
  class Category {
    +id
    +name
    +gender : Gender
    +ageRange
  }
  class MatchGroup {
    +id
    +name
  }
  class Team {
    +id
    +name
    +photoUrl
  }
  class Match {
    +id
    +stage : Stage
    +round
    +scheduledAt
    +location : CourtLocation
    +status : MatchStatus
    +scoreA
    +scoreB
    +penaltiesA
    +penaltiesB
    +winnerId
    +finalizedById
  }
  class BestPlayer {
    +name
    +photoUrl
    +teamId
  }

  class LiveStream {
    +id
    +title
    +videoId
    +previewKey
    +startsAt
    +active
  }
  class Photo {
    +id
    +url
    +caption
    +sortOrder
  }
  class HistoryItem {
    +id
    +year
    +title
    +body
    +sortOrder
  }
  class User {
    +id
    +name
    +email
    +passwordHash
    +active
  }
  class Role {
    +id
    +name
    +system
  }
  class UserRole {
    +primary
  }
  class Permission {
    +code
    +description
  }
  class UserPermissionOverride {
    +effect : Effect
  }

  class SubEventType {
    <<enumeration>>
    JOCEV_HANDBALL
    JOCEV_FUTSAL
    JOCEV_BEACH_VOLLEYBALL
    CULTURAL_FESTIVAL
    EMANCIPATION_RUN
    ECOPEDAL
    EVANGELICAL_DAY
    FESTEJA_VICOSA
    OPENING_CEREMONY
  }
  class Stage {
    <<enumeration>>
    GROUP
    KNOCKOUT
  }
  class MatchStatus {
    <<enumeration>>
    SCHEDULED
    FINALIZED
  }
  class Effect {
    <<enumeration>>
    GRANTED
    REVOKED
  }
  class Gender {
    <<enumeration>>
    MALE
    FEMALE
  }

  Edition "1" *-- "*" SubEvent
  Edition "1" *-- "*" HistoryItem
  SubEvent "1" *-- "*" ScheduleItem
  SubEvent "1" o-- "*" Photo
  SubEvent "0..1" -- "0..1" Modality : campeonato de (só futsal e handebol)

  Modality "1" *-- "*" Category
  Category "1" *-- "*" MatchGroup
  Category "1" *-- "*" Team
  MatchGroup "0..1" o-- "*" Team
  Category "1" *-- "*" Match
  Match "*" --> "1" Team : teamA
  Match "*" --> "1" Team : teamB
  Match "1" *-- "0..1" BestPlayer
  BestPlayer "*" --> "1" Team : plays for

  User "1" *-- "1..*" UserRole
  UserRole "*" --> "1" Role
  Role "*" --> "*" Permission : pacote padrão
  User "1" *-- "*" UserPermissionOverride
  UserPermissionOverride "*" --> "1" Permission
  Match "*" --> "0..1" User : finalizedBy

  Team ..> Photo : photoUrl
```

## Decisões de modelagem (para validar)
1. **`Edition` como raiz**: o evento se repete todo ano; evita refazer a estrutura em 2027.
2. **Sem `Album` (decisão de 03/11/2026)**: a foto pertence direto a um sub-evento (galeria esporádica, sem dia nem partida). Não há mural da partida.
3. **Placar com pênaltis separados:** `scoreA/B` é o resultado do jogo; `penaltiesA/B` só é preenchido em mata-mata empatado. `winnerId` é derivado (gols; se empate, pênaltis) e guardado para facilitar o chaveamento.
4. **Vôlei de areia fora do modelo esportivo:** é só `SubEvent` + `Photo`. Sem `Modality`, `Team` ou `Match`.
5. **Permissões como dados, não como `if (role == ...)`:** o código verifica **permissão**, nunca papel. É isso que permite o admin ajustar um usuário específico sem mexer no código.
6. **`finalizedById`:** guarda quem lançou o resultado (por isso usuário é desativado, não excluído, RN-47).
7. **`BestPlayer` é um objeto embutido na `Match`, não uma entidade `Player`.** É opcional e aponta para um dos dois times (validar `teamId` ∈ {teamA, teamB}). O cliente não quer cadastro de elenco. Se um dia vier artilharia ou elenco, ele vira entidade.
8. **Classificação não é entidade**: é calculada a partir das partidas finalizadas (RN-19). Sem risco de ficar desatualizada ou divergente.
9. **`Team` pertence a uma `Category`** (RN-13).
10. **`Modality` não vira tabela** no banco: é 1:1 com o sub-evento, então `Category` aponta direto para `SubEvent` (ver [07-modelo-dados.md](07-modelo-dados.md)).
11. **Chaveamento do mata-mata**: a primeira rodada é sugerida a partir dos times classificados (RN-27) e as rodadas seguintes são sugeridas conforme os resultados (RN-28); em ambos os casos a partida só nasce quando a organização confirma. `Match` guarda só `bracket_position`; a partida de destino é calculada pela posição, sem referência de origem por lado.

## Permissões

**Efetivas = (grupos + concessões) − revogações** (RN-43). Calculadas no login/requisição, nunca gravadas.

Catálogo inicial (formato `recurso:ação`; o sistema define, ninguém cria novas):

| Permissão | Para quê |
|-----------|----------|
| `schedule:manage` | Sub-eventos e itens da programação |
| `team:manage` | Categorias, grupos e times |
| `match:create` | Criar/excluir partidas |
| `match:edit` | Editar os dados da partida: horário, local e times (só Admin) |
| `match:record-score` | Lançar, corrigir e finalizar placar, pênaltis, melhor jogador |
| `match:reset-scores` | Restaurar os placares de todas as partidas (só Admin) |
| `photo:upload` | Enviar fotos |
| `photo:delete` | Excluir/reordenar fotos da galeria |
| `live:manage` | Cadastrar lives, escolher a ativa e ligar/desligar a seção (só Admin) |
| `history:manage` | Linha do tempo da história |
| `user:manage` | Criar/desativar usuários |
| `user:manage-permissions` | Alterar permissões de papéis e de usuários |
| `report:download` | Baixar os relatórios em PDF da tabela de jogos e da classificação (Admin e Gerente) |
| `backup:manage` | Gerar o backup no S3 dos dados exibidos no site (só Admin) |

**Proposta inicial por papel (a confirmar com o cliente):**

| Permissão | Admin | Gerente | Assistente | Fotógrafo |
|-----------|:-----:|:-------:|:----------:|:---------:|
| `schedule:manage` | ✔ | ✔ | | |
| `team:manage` | ✔ | ✔ | | |
| `match:create` | ✔ | ✔ | | |
| `match:edit` | ✔ | | | |
| `match:record-score` | ✔ | ✔ | ✔ | |
| `match:reset-scores` | ✔ | | | |
| `photo:upload` | ✔ | ✔ | ✔ | ✔ |
| `photo:delete` | ✔ | ✔ | | ✔ |
| `live:manage` | ✔ | | | |
| `history:manage` | ✔ | ✔ | | |
| `user:manage` | ✔ | | | |
| `user:manage-permissions` | ✔ | | | |
| `report:download` | ✔ | ✔ | | |
| `backup:manage` | ✔ | | | |

## Volume estimado (ordem de grandeza)
10 categorias com campeonato (6 handebol + 4 futsal); o vôlei de areia é só galeria. Com grupos e mata-mata, a edição deve ter algumas dezenas a poucas centenas de partidas, volume pequeno para qualquer banco relacional.
