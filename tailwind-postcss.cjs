const { statSync } = require('node:fs');
const { dirname, resolve } = require('node:path');
const postcss = require('postcss');
const { compile, optimize } = require('@tailwindcss/node');
const { Scanner } = require('@tailwindcss/oxide');

/**
 * Plugin PostCSS CommonJS untuk mengompilasi Tailwind CSS v4 dengan @tailwindcss/node.
 */
function tailwindV4PostcssPlugin() {
  return {
    postcssPlugin: 'tailwindcss-v4-local',
    async Once(root, { result }) {
      const from = result.opts.from || resolve(process.cwd(), 'app/globals.css');
      const base = dirname(from);
      const rawCss = root.toString();

      if (!rawCss.includes('tailwindcss') && !rawCss.includes('@theme')) {
        return;
      }

      const compiler = await compile(rawCss, {
        from,
        base,
        onDependency: (depPath) => {
          result.messages.push({
            type: 'dependency',
            plugin: 'tailwindcss-v4-local',
            file: depPath,
          });
        },
      });

      const projectRoot = process.cwd();
      const sources = [
        { base: resolve(projectRoot, 'app'), pattern: '**/*', negated: false },
        { base: resolve(projectRoot, 'src'), pattern: '**/*', negated: false },
        { base: resolve(projectRoot, 'utils'), pattern: '**/*', negated: false },
      ].filter((s) => {
        try {
          return statSync(s.base).isDirectory();
        } catch {
          return false;
        }
      });

      const scanner = new Scanner({ sources });
      const candidates = new Set(Array.from(scanner.scan()));
      for (const file of scanner.files) {
        result.messages.push({
          type: 'dependency',
          plugin: 'tailwindcss-v4-local',
          file,
        });
      }

      const builtCss = compiler.build(Array.from(candidates));
      const finalCss =
        process.env.NODE_ENV === 'production'
          ? optimize(builtCss, { minify: true }).code
          : builtCss;

      const parsed = postcss.parse(finalCss, { from });
      root.removeAll();
      root.append(parsed.nodes);
    },
  };
}

tailwindV4PostcssPlugin.postcss = true;
module.exports = tailwindV4PostcssPlugin;
