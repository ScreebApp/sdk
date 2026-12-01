import fs from 'fs'

import typescript from '@rollup/plugin-typescript';
import terser from '@rollup/plugin-terser';

const pkg = () => JSON.parse(fs.readFileSync('package.json', 'utf8'))

const { dependencies = {}, peerDependencies = {} } = pkg()
const externals = Object.keys({ ...dependencies, ...peerDependencies })

const updateVersion = () => ({
  renderStart (outputOptions) {
    outputOptions.footer = () => `CONSTANTS.version = '${pkg().version}'`
  }
})

// Keep the `CONSTANTS` binding intact (the updateVersion footer reassigns
// CONSTANTS.version at runtime) and avoid constant-folding its reads.
const minify = () => terser({
  mangle: { reserved: ['CONSTANTS'] },
  compress: { evaluate: false, reduce_vars: false },
})

export default {
    input: "src/index.ts",
    external: (id) => externals.some((name) => id === name || id.startsWith(`${name}/`)),
    output: [
        {
            plugins: [
                updateVersion(),
                minify(),
            ],
            file: "dist/es/index.mjs",
            format: "esm"
        }, {
            plugins: [
                updateVersion(),
                minify(),
            ],
            file: "dist/cjs/index.cjs",
            format: "cjs"
        },
    ],
    plugins: [
        { buildStart () { this.addWatchFile('package.json') } },
        typescript({ tsconfig: './tsconfig.json' }),
    ]
};
