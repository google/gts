/**
 * Copyright 2026 The GTS Authors
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import * as assert from 'assert';
import * as path from 'path';
import {ESLint} from 'eslint';
import {describe, it} from 'mocha';

describe('TypeScript ESLint configuration', () => {
  const options = {
    cwd: path.resolve(__dirname, '../..'),
    overrideConfigFile: true,
    overrideConfig: require('../src/index.js'),
  } as const;
  const eslint = new ESLint(options);
  const filePath = 'test/test-eslint.ts';

  it('requires one variable per declaration', async () => {
    const [result] = await eslint.lintText('let a = 1, b = 2;\n', {filePath});
    assert.ok(result.messages.some(message => message.ruleId === 'one-var'));
  });

  it('preserves both exports when fixing a declaration', async () => {
    const fixer = new ESLint({...options, fix: true});
    const [result] = await fixer.lintText('export const a = 1, b = 2;\n', {
      filePath,
    });
    assert.strictEqual(
      result.output,
      'export const a = 1;\nexport const b = 2;\n',
    );
  });

  it('allows separate declarations and destructuring', async () => {
    const [result] = await eslint.lintText(
      'export const a = 1;\nexport const {b, c} = {b: 2, c: 3};\n',
      {filePath},
    );
    assert.deepStrictEqual(
      result.messages.filter(message => message.severity === 2),
      [],
    );
  });
});
