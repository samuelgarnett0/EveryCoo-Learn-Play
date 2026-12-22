# Linking EveryCoo and Learn & Play (same device)

Learn & Play keeps play history on the device. EveryCoo reads it on the same phone or tablet, shows play time
and progress per child, and carries it to the family's other phones with EveryCoo's own Google Drive sync.
Learn & Play never signs in and never goes online. It reads EveryCoo's children so parents set them up once.

There is no network in any of this: both directions are Android `ContentProvider`s guarded by one
**signature-level permission**, so only apps signed with the same key can read them.

## The permission

```xml
<permission android:name="${familyPerm}" android:protectionLevel="signature"
    android:label="Share children and play history between EveryCoo apps" />
<uses-permission android:name="${familyPerm}" />
<!-- and android:readPermission="${familyPerm}" on the provider -->
```

with, in `build.gradle`:

```groovy
buildTypes {
    debug   { manifestPlaceholders = [familyPerm: 'app.everycoo.permission.FAMILY_DATA_SIDELOAD'] }
    release { manifestPlaceholders = [familyPerm: 'app.everycoo.permission.FAMILY_DATA'] }
}
```

| build | signed with | permission name |
|---|---|---|
| debug (the APKs installed by hand, OG and Play preview) | the sideload key | `app.everycoo.permission.FAMILY_DATA_SIDELOAD` |
| release (Google Play) | upload key, then Play app signing | `app.everycoo.permission.FAMILY_DATA` |

**Both apps declare it**, word for word, so it doesn't matter which is installed first. Android grants it only
when the apps are signed with the same certificate. The name differs per build because Android refuses to install
an app that declares a permission another installed app already declares under a different signing key
("duplicate permission"), and a tester may have hand-installed and Play builds of both apps on one phone.

### Signing: the part that has to be right

- **Google Play:** Play re-signs apps with its *app signing key*. A signature permission works only if both apps
  have the **same app signing key**. When creating Learn & Play in Play Console, under *App integrity → App
  signing*, choose **"Use the same key as another app in this developer account"** and pick EveryCoo. This
  can only be chosen **before the first release is uploaded**. The upload key can be EveryCoo's too.
- **APKs installed by hand (CI builds):** sign Learn & Play with the same key as EveryCoo's own APKs (CI secrets
  `SIDELOAD_*`). Builds signed with different keys install fine but can't see each other's data.
- Mixing doesn't work: a Play-installed EveryCoo can't read a hand-installed Learn & Play, and the other way
  round, unless both happen to use the same key.

### Package visibility (Android 11+)

Learn & Play's manifest has `<queries>` for `app.eyebaby.tracker` and `app.eyebaby.tracker.store`.
**EveryCoo needs the same the other way:** `<queries>` with `<package android:name="app.everycoo.learnplay" />` and `<package android:name="app.everycoo.learnplay.og" />`.

## Learn & Play → EveryCoo: play history

Authority: **`app.everycoo.learnplay.play`** for the Google Play app, **`app.everycoo.learnplay.og.play`** for
the personal OG build (same contract). EveryCoo should read whichever is installed (both, if both are).
Read only; `insert`/`update`/`delete` throw. EveryCoo's OG build tries the OG app first, its store build the Play app
first, and uses whichever answers.
Every query ignores `selection`, `selectionArgs` and `sortOrder`: paging uses the query parameters below only.
`limit` is 1 to 500, default 200.

### `content://app.everycoo.learnplay.play/meta`

One row.

| column | type | meaning |
|---|---|---|
| `db_id` | text | Random id for this history. **It changes when the parent clears play history.** If it differs from the one you saved, delete what you imported from this device and start again from 0. |
| `schema_version` | int | 3 (2 added `kind`, `item_count`, `finished` to sessions; 3 added `/coins`). Columns are only ever added, never renamed or removed. |
| `seq` | int | The highest `seq` given to a session so far. |
| `last_answer_id` | int | The highest answer `_id` so far. |

### `content://app.everycoo.learnplay.play/sessions?since=<seq>&limit=<n>`

One row per game played, **ordered by `seq` ascending**, only rows with `seq > since`. A session row is written
when a game opens and **updated** while it's played and when it closes. Each write gives it a new, higher
`seq`, so the same `session_id` can appear again: **upsert by `session_id`**.

| column | type | meaning |
|---|---|---|
| `_id` | int | row id (don't page by this; use `seq`) |
| `seq` | int | change number: page by this |
| `session_id` | text | stable id of the session: upsert key |
| `child_id` | text | **EveryCoo's child id** when `linked` = 1, else Learn & Play's own child id |
| `child_name` | text | the name at the time of play |
| `linked` | int | 1 if the child came from EveryCoo |
| `game` | text | game id: `look`, `photos`, `rhymes`, `find`, `sounds`, `feel`, `count`, `pairs`, `colours`, `opposites`, `order`, `letters`, `colouring`, `race`, `trace`, `gadgets`; `story` for a book (more may be added) |
| `game_label` | text | the game's name to show, e.g. "Find it"; for a book, its title, e.g. "Goodnight, Coo" |
| `started_at` | int | ms since 1970 (UTC) |
| `ended_at` | int | ms since 1970 (UTC); still-open sessions show the last time they were saved |
| `duration_ms` | int | `ended_at - started_at` |
| `correct` | int | right answers |
| `wrong` | int | "not yet" answers |
| `avg_answer_ms` | int | average time to a **right** answer, ms (0 if none) |
| `kind` | text | `game` or `story` (schema 2) |
| `item_count` | int | for a story, its number of pages; 0 for games (schema 2) |
| `finished` | int | 1 if the book was read to the end (or the game finished), else 0 (schema 2) |

### `content://app.everycoo.learnplay.play/answers?after=<_id>&limit=<n>`

Every answer, **ordered by `_id` ascending**, only rows with `_id > after`. Rows never change once written.

| column | type | meaning |
|---|---|---|
| `_id` | int | page by this |
| `session_id` | text | the session it belongs to |
| `child_id` | text | as in sessions |
| `game` | text | game id |
| `at` | int | ms since 1970 (UTC) |
| `item` | text | what was asked, e.g. `dog`, `count 4 ducks`, `pair cat`, `Bedtime: bath`, `trace a`, `gadget level 2`; in books: `find: …`, `sounds: 3 animals`, `count 5` |
| `correct` | int | 1 right, 0 not yet |
| `answer_ms` | int | ms from the question to this answer (0 where it doesn't apply, e.g. pairs) |

### `content://app.everycoo.learnplay.play/children`

The children set up in Learn & Play: `child_id`, `name`, `birth` (`YYYY-MM-DD` or null), `colour` (`#rrggbb`),
`linked` (1 = `child_id` is EveryCoo's id). Use it to match unlinked children by name.

### Reading it: suggested loop for EveryCoo

```
meta = query(/meta); if (meta.db_id != saved.db_id) { forget imported rows from this device; saved = {db_id, seq: 0, ans: 0} }
do { rows = query(/sessions?since=saved.seq&limit=200); upsert each by session_id; saved.seq = last row's seq } while (rows.count == 200)
do { rows = query(/answers?after=saved.ans&limit=500); insert each; saved.ans = last row's _id } while (rows.count == 500)
```

Do this when EveryCoo opens and when it comes to the foreground. A `SecurityException` means the apps aren't
signed with the same key; a `null` cursor means Learn & Play isn't installed. Hide the feature quietly in both cases.

### What EveryCoo's parent view can work out (all on EveryCoo's side, by grouping)

- **Time played and read, per child per day and week:** sum `duration_ms` by `child_id` and day of `started_at`, split by `kind`.
- **Right vs "not yet", per game:** sum `correct` and `wrong` by `game`.
- **Average answer time:** `avg_answer_ms` weighted by `correct`.
- **Favourite games:** most total `duration_ms`, and most sessions, by `game` (books by `game_label` where `kind` = `story`).
- **Books finished:** sessions with `kind` = `story` and `finished` = 1.
- **What needs practice:** `/answers` grouped by `item` where `correct` = 0, most first (ignore rows with `answer_ms` = 0
  for timing). Rhymes and colouring have time but no answers.

Learn & Play keeps about 120 days in the app's own view, and everything in the database until the parent clears it.

## EveryCoo → Learn & Play: children

Learn & Play reads the first of these that answers. The OG (test) build tries EveryCoo's own hand-installed
build first; the Play build tries EveryCoo from the Play Store first:

| Learn & Play build | first | then |
|---|---|---|
| OG (`app.everycoo.learnplay.og`) | `content://app.eyebaby.tracker.family/children` | `content://app.eyebaby.tracker.store.family/children` |
| Play (`app.everycoo.learnplay`) | `content://app.eyebaby.tracker.store.family/children` | `content://app.eyebaby.tracker.family/children` |

So EveryCoo provides authority **`${applicationId}.family`**, path `/children`, protected by the same
permission (`android:readPermission="app.everycoo.permission.FAMILY_DATA"`, `exported="true"`), read only, with:

| column | type | meaning |
|---|---|---|
| `id` | text | EveryCoo's stable child id (Learn & Play sends it back as `child_id` with `linked` = 1) |
| `name` | text | the child's name |
| `birth` | text | `YYYY-MM-DD`, or null |
| `colour` | text | `#rrggbb`, or null |

Nothing else (no health or feeding data) should be exposed to Learn & Play.

## EveryCoo → Learn & Play: coins for chores

EveryCoo's chore table can reward a child with coins to spend in Learn & Play (on things for their picture,
Coo's outfits and extra levels). EveryCoo **inserts** into Learn & Play's provider; this is the only thing it
may write:

`content://<learn & play package>.play/coins` (schema 3 and later; check `/meta` `schema_version` ≥ 3)

| value | type | meaning |
|---|---|---|
| `grant_id` | text, required, ≤ 100 chars | unique per reward (e.g. EveryCoo's chore-completion id). Inserting the same `grant_id` again is ignored, so retrying is safe |
| `child_id` | text, required | EveryCoo's child id (the `id` from `.family/children`), or Learn & Play's own child id |
| `amount` | int, required | 1 to 500 |
| `reason` | text, optional | shown to nobody yet; kept for a future "where coins came from" list (≤ 80 chars) |

```java
ContentValues v = new ContentValues();
v.put("grant_id", completionId); v.put("child_id", childId); v.put("amount", 5); v.put("reason", "Tidied toys");
getContentResolver().insert(Uri.parse("content://app.everycoo.learnplay.og.play/coins"), v);   // the OG build; Play: app.everycoo.learnplay.play
```

Learn & Play adds waiting rewards to the matching child when it opens or comes back to the front, then marks
them added. A reward for a child Learn & Play doesn't have yet waits until that child is brought in from
EveryCoo. A query of `/coins` lists the latest rewards with `applied_at` (null until added), so EveryCoo can
show "waiting" or "added".

## EveryCoo → Learn & Play: chore badges (the trophy cabinet)

EveryCoo's chore badges show in Learn & Play's trophy cabinet, redrawn as cartoon trophies for children.
Learn & Play **reads** them from EveryCoo's family provider, with the same permission and signature rule as
`/children`. It reads on launch and when it comes back to the front:

`content://<everycoo package>.family/badges` (query only). There is one row per badge per child, earned or not:

| column | type | meaning |
|---|---|---|
| `child_id` | text | EveryCoo's child id (the `id` from `/children`) |
| `badge_id` | text | stable id, e.g. `total-10`, `perfect-7`, `chore-<choreId>-30`, `weekends-4`, `coins-100` |
| `group`, `title`, `emoji`, `desc` | text | as in EveryCoo's `badgesFor()` |
| `tier` | text | `bronze` `silver` `gold` `rose` `teal` `violet` `sky` (sets the trophy's colour) |
| `shape` | text | `circle` → a medal, `hex` → a cup, `oct` → a rosette |
| `earned` | text | `YYYY-MM-DD`, or null if not won yet |
| `progress` | real | 0 to 1 |
| `have`, `need` | int | progress counts |

Learn & Play shows every badge that has been won, plus the 3 closest to being won as dotted shadows with a
progress bar. A badge won since the cabinet was last opened gets a cheer. A missing path (an older EveryCoo)
just leaves the cabinet empty. Learn & Play checks and trims every value, and never writes anything back.

## Later

A child playing on a different tablet (not the parent's phone) is not covered yet. It's an open question for the user.
