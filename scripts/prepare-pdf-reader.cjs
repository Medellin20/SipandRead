const { copyFileSync, cpSync, mkdirSync } = require('node:fs');
const { dirname, join } = require('node:path');

const manifest = require.resolve('pdfjs-dist/package.json');
const library = dirname(manifest);
const destination = join(__dirname, '..', 'public', 'pdfjs', require(manifest).version);

mkdirSync(destination, { recursive: true });
copyFileSync(join(library, 'legacy', 'build', 'pdf.worker.min.mjs'), join(destination, 'pdf.worker.min.mjs'));
copyFileSync(join(library, 'LICENSE'), join(destination, 'LICENSE'));
for (const directory of ['cmaps', 'iccs', 'standard_fonts', 'wasm']) {
  cpSync(join(library, directory), join(destination, directory), { recursive: true });
}
