import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { parse } from 'yaml'

const workflow = parse(readFileSync('.github/workflows/deploy.yml', 'utf8'))
const apps = ['html', 'react', 'vue3']

function stubCommand(t, name) {
  const bin = mkdtempSync(join(tmpdir(), 'about-dispatch-'))
  t.after(() => rmSync(bin, { recursive: true, force: true }))
  writeFileSync(join(bin, name), '#!/bin/sh\necho "$*"\n', { mode: 0o755 })
  return (script, env) => execFileSync('/bin/sh', ['-ec', script], {
    env: { PATH: bin, ...env },
    encoding: 'utf8',
  }).trim()
}

const ci = parse(readFileSync('.github/workflows/ci.yml', 'utf8'))

test('每次推送和 PR 都验证，手动选择复用同一套检查', () => {
  assert.equal(ci.on.push, null)
  assert.equal(ci.on.pull_request, null)
  assert.deepEqual(Object.keys(workflow.on), ['workflow_dispatch'])
  assert.deepEqual(Object.keys(workflow.jobs), ['checks'])
  assert.equal(workflow.jobs.checks.uses, './.github/workflows/ci.yml')
  assert.equal(workflow.jobs.checks.with.target, `\${{ inputs.target }}`)
  assert.equal(ci.on.workflow_call.inputs.target.required, true)
  assert.deepEqual(ci.jobs['studio-verify'].needs, ['classify', 'verify'])
  assert.equal(ci.jobs['studio-verify'].if, 'always()')
})

test('三个单站入口各自请求一次主仓 main 检查', (t) => {
  const run = stubCommand(t, 'gh')
  assert.deepEqual(workflow.on.workflow_dispatch.inputs.target.options, apps)
  for (const app of apps) {
    const { scripts } = JSON.parse(readFileSync(`apps/${app}/package.json`, 'utf8'))
    assert.equal(run(scripts.deploy), `workflow run deploy.yml --repo HuberyYang-Studio/about-me --ref main -f target=${app}`)
  }
})

test('按站验证，未指定站点时验证全部应用，拒绝未知站点', (t) => {
  const run = stubCommand(t, 'pnpm')
  const step = ci.jobs.verify.steps.find(item => item.name === '构建并验证')
  assert.equal(step.env.CHECK_SITE, `\${{ inputs.target || 'all' }}`)
  assert.equal(run(step.run, { CHECK_SITE: 'all' }), 'run verify')
  for (const app of apps)
    assert.equal(run(step.run, { CHECK_SITE: app }), `--filter @about-me/${app} run verify`)
  assert.throws(() => run(step.run, { CHECK_SITE: 'unknown' }))
})

test('检查工作流不取得发布凭据，不上传制品，不连接服务器', () => {
  for (const config of [ci, workflow]) {
    assert.deepEqual(config.permissions, { contents: 'read' })
    assert.doesNotMatch(JSON.stringify(config), /secrets|SERVER_SSH|appleboy|upload-artifact|environment|activate\.py/)
  }
  assert.deepEqual(Object.keys(ci.jobs).sort(), ['classify', 'studio-verify', 'verify'])
  for (const job of [ci.jobs.classify, ci.jobs.verify]) {
    const checkout = job.steps.find(step => step.uses?.startsWith('actions/checkout@'))
    assert.equal(checkout.with['persist-credentials'], false)
    assert.equal(checkout.with.ref, undefined)
  }
})
