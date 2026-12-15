import { readFile, writeFile } from 'node:fs/promises';
const filename = new URL('./dist/index.html', import.meta.url);
let html = await readFile(filename, 'utf8');
for (const m of html.matchAll(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g)) {
  const script = await readFile(new URL('.' + m[1], filename), 'utf8');
  html = html.replace(m[0], () => '<script type="module">' + script.replaceAll('</script', '<\\/script') + '</script>');
}
for (const m of html.matchAll(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g)) {
  const styles = await readFile(new URL('.' + m[1], filename), 'utf8');
  html = html.replace(m[0], () => '<style>' + styles + '</style>');
}
await writeFile(new URL('./sticky-axis-probe.html', import.meta.url), html);
