import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { selectedSources } from '../../src/commands/options';
import { loadSourceStatuses } from '../../src/lib/db/ingestion-status';
import { adapterFor } from '../../src/lib/ingestion/adapters';
import { planIngestion } from '../../src/lib/ingestion/plan';
import { runIngestion } from '../../src/lib/ingestion/run';
import { sqliteContract } from '../helpers/sqlite-contract';

const sqlite = new DatabaseSync(':memory:');
for (const file of readdirSync('migrations').sort()) {
  if (file.endsWith('.sql'))
    sqlite.exec(readFileSync('migrations/' + file, 'utf8'));
}
const db = sqliteContract(sqlite);
const libraries = selectedSources({}).filter(
  (s) => s.platform === 'diba-biblioteques',
);
const ids = libraries.map((s) => s.id);
assert(ids.length > 0);
const plan = async () =>
  planIngestion(await loadSourceStatuses(db, ids), {
    now: new Date(),
    minAgeHours: 20,
    maxSources: ids.length,
    batchSize: 16,
  });
assert.equal((await plan()).planned, ids.length);

// The adapter shares one paginated download across all libraries and both passes.
async function refresh() {
  let total = 0;
  for (const source of libraries) {
    const { count } = await runIngestion(db, adapterFor(source), source);
    total += count;
  }
  const records = sqlite
    .prepare(
      'SELECT source_id, external_id, edition_id, first_seen_at FROM source_records ORDER BY source_id, external_id',
    )
    .all();
  assert(total > 0, 'No upcoming courses across the province');
  assert.equal(records.length, total);
  console.info(
    `Verified ${total} courses across ${libraries.length} libraries`,
  );
  return records;
}

const first = await refresh();
assert.equal((await plan()).planned, 0);
assert.deepEqual(await refresh(), first);
sqlite.close();
