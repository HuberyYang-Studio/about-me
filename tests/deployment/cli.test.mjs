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

test('手动只检查，主分支按站串行发布已校验的制品', () => {
  for (const config of [ci, workflow])
    assert.deepEqual(config.permissions, { contents: 'read' })

  assert.doesNotMatch(JSON.stringify(workflow), /secrets|upload-artifact|environment/)
  for (const job of [ci.jobs.classify, ci.jobs.verify, ci.jobs['studio-verify']])
    assert.doesNotMatch(JSON.stringify(job), /secrets|SERVER_SSH|appleboy|environment|activate\.py/)

  const release = ci.jobs.release
  assert.deepEqual(release.needs, ['classify', 'studio-verify', 'verify'])
  assert.equal(release.environment, `production-\${{ matrix.site }}`)
  assert.equal(release.strategy['max-parallel'], 1)
  assert.equal(release.strategy['fail-fast'], true)
  assert.equal(release.concurrency['cancel-in-progress'], false)
  assert.equal(release.strategy.matrix.site, `\${{ fromJSON(needs.classify.outputs.targets) }}`)
  assert.equal(release.steps[1].env.DIGEST, `\${{ needs.verify.outputs[matrix.site] }}`)
  assert.equal(release.steps[1]['working-directory'], `\${{ matrix.site }}`)
  const upload = ci.jobs.verify.steps.find(s => s.uses?.startsWith('actions/upload-artifact@'))
  for (const condition of [release.if, upload.if]) {
    assert.match(condition, /github\.event_name == 'push'/)
    assert.match(condition, /github\.ref == 'refs\/heads\/main'/)
    assert.match(condition, /github\.run_attempt == '1'/)
    assert.match(condition, /needs\.classify\.outputs\.targets != '\[\]'/)
  }
  assert.equal(upload.with['retention-days'], 1)
  for (const job of [ci.jobs.classify, ci.jobs.verify]) {
    const checkout = job.steps.find(step => step.uses?.startsWith('actions/checkout@'))
    assert.equal(checkout.with['persist-credentials'], false)
    assert.equal(checkout.with.ref, undefined)
  }
})
