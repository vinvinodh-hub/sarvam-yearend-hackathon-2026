import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const path = new URL('../package.json', import.meta.url);
const packageData = JSON.parse(readFileSync(path, 'utf8'));
const parentCount = Number(execFileSync('git', ['rev-list', '--count', 'HEAD'], {encoding:'utf8'}).trim());
if (!Number.isSafeInteger(parentCount) || parentCount < 1) throw Error('Unable to derive Git commit count.');
packageData.build = parentCount + 1;
writeFileSync(path, JSON.stringify(packageData, null, 2) + '\n');
console.log('Stamped numeric build', packageData.build, 'for the next commit.');
