// Verifica en el CI dos convenciones de la Definición de Terminado (Avance 2, sección 2.1):
// 1. Nombres de archivo: kebab-case; componentes y páginas de React en PascalCase.
// 2. Mensajes de commit del Pull Request: tipo(alcance): descripción [UR-n].
// Uso: node .github/scripts/check-conventions.mjs [--self-test]
import { readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { execSync } from 'node:child_process';

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*(\.test)?\.(js|jsx|mjs|css)$/;
const PASCAL = /^[A-Z][A-Za-z0-9]*\.jsx$/;
const COMMIT = /^(feat|fix|test|docs|refactor|chore)\([a-z0-9-]+\): .+ \[UR-\d+\]$/;
const SOURCE_DIRS = ['backend/src', 'backend/tests', 'frontend/src'];

const isComponent = (path) =>
  /frontend\/src\/(components|pages)\//.test(path) || path.endsWith('frontend/src/App.jsx');

export const isValidFileName = (path) =>
  isComponent(path) ? PASCAL.test(basename(path)) : KEBAB.test(basename(path));

export const isValidCommit = (subject) => subject.startsWith('Merge ') || COMMIT.test(subject);

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });

const commitsOfPullRequest = () => {
  const { BASE_SHA: base, HEAD_SHA: head } = process.env;
  if (!base || !head) {
    return [];
  }
  return execSync(`git log --no-merges --format=%s ${base}..${head}`, { encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);
};

const selfTest = () => {
  const cases = [
    [isValidFileName('backend/src/services/space-service.js'), true],
    [isValidFileName('backend/src/services/spaceService.js'), false],
    [isValidFileName('backend/tests/unit/auth-service.test.js'), true],
    [isValidFileName('frontend/src/pages/SearchPage.jsx'), true],
    [isValidFileName('frontend/src/pages/search-page.jsx'), false],
    [isValidFileName('frontend/src/Dates.js'), false],
    [isValidCommit('feat(api): add search endpoint [UR-8]'), true],
    [isValidCommit('fix(ui): clear stale alert [UR-42]'), true],
    [isValidCommit('style(api): name handlers [UR-16]'), false],
    [isValidCommit('docs: update readme [UR-31]'), false],
    [isValidCommit('feat(api): add endpoint'), false],
  ];
  const failed = cases.filter(([actual, expected]) => actual !== expected);
  console.log(`Autoprueba: ${cases.length - failed.length} de ${cases.length} casos correctos.`);
  return failed.length === 0;
};

const main = () => {
  if (!selfTest()) {
    process.exit(1);
  }
  if (process.argv.includes('--self-test')) {
    return;
  }
  const badFiles = SOURCE_DIRS.flatMap(walk).filter((path) => !isValidFileName(path));
  const badCommits = commitsOfPullRequest().filter((subject) => !isValidCommit(subject));
  badFiles.forEach((path) => console.error(`Nombre fuera de la convención: ${path}`));
  badCommits.forEach((subject) => console.error(`Commit fuera de la convención: ${subject}`));
  if (badFiles.length || badCommits.length) {
    process.exit(1);
  }
  console.log('Nombres de archivo y mensajes de commit cumplen la convención.');
};

main();
