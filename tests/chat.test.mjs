import test from 'node:test'
import assert from 'node:assert/strict'
import { chat } from '../src/config/chat.js'

const messages = [{ role: 'user', text: 'hi' }, { role: 'model', text: 'hello' }, { role: 'user', text: 'more' }]
const send = () => chat(messages, 'test', new AbortController().signal, () => {})

test('cloud chat sends structured roles and accepts plain text', async t => {
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    const body = JSON.parse(options.body)
    assert.deepEqual(body.messages.map(m => m.role), ['user','assistant','user'])
    assert.equal(body.model, 'openrouter/free')
    return Response.json({ choices: [{ message: { content: ' answer ' } }] })
  })
  assert.equal(await send(), 'answer')
})

for (const [status, message] of [[401, /key/], [429, /limit/], [500, /could not/], [200, /No answer/]]) {
  test('rejects unusable response ' + status, async t => {
    t.mock.method(globalThis, 'fetch', async () => Response.json({}, {status}))
    await assert.rejects(send, message)
  })
}
