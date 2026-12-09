// Reuse the established isolated-cluster runner. Never uses application DB configuration.
const {execFileSync}=require('node:child_process');
process.env.RESCHEDULE_PG_BIN ||= process.env.RELEASE_PG_BIN || execFileSync('pg_config',['--bindir'],{encoding:'utf8'}).trim();
require('../test-reschedule-database.cjs');
