import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activities } from '../src/data/activities.ts'
import { emotions } from '../src/data/emotions.ts'
import { stories } from '../src/data/stories.ts'
import { startBreathingClock } from '../src/features/breathingClock.ts'
import { areas, collectionMessage, getGardenRoute } from '../src/features/navigation.ts'
import { splitStoryReading } from '../src/features/storyReading.ts'
import { createStorySpeech, type SpeechStatus } from '../src/features/storySpeech.ts'
import { createGardenProgressService } from '../src/services/gardenProgress.ts'

test('四個區域及十五個活動入口接受有效路徑，空路徑回首頁', () => {
  for (const { id } of areas) assert.equal(getGardenRoute(`#/${id}`), id)
  for (const [area, items] of [['emotions', emotions], ['stories', stories], ['activities', activities]] as const) {
    for (const { id } of items) assert.equal(getGardenRoute(`#/${area}/${id}`), `${area}/${id}`)
  }
  for (const hash of ['', '#/', '#/stories/invalid', '#/activities/first-presentation']) {
    assert.equal(getGardenRoute(hash), '')
  }
})

test('收藏訊息在規定的收藏數切換', () => {
  for (const [ids, expected] of [
    [[0], '花園等待探索'],
    [[1, 5], '花園開始有了新生命'],
    [[6, 10], '花園逐漸豐富'],
    [[11, 14], '花園越來越熱鬧'],
    [[15], '完成小小情緒研究所植物收藏'],
  ] as const) {
    for (const count of ids) assert.equal(collectionMessage(count), expected)
  }
})

test('六篇故事具三段閱讀內容及獨立結尾', () => {
  for (const story of stories) {
    const sections = splitStoryReading(story)
    assert.equal(sections.length, story.stages.length + 1)
    assert.ok(sections.every((section) => section.length > 20 && section.endsWith('。')))
    assert.equal(new Set(sections).size, sections.length)
  }
})

test('活動計時採用實際時間差，清除後不再回呼', () => {
  let time = 100
  let tick: () => void = () => {}
  let cleared = 0
  const deltas: number[] = []
  const stop = startBreathingClock((delta) => deltas.push(delta), {
    now: () => time,
    schedule(callback) {
      tick = callback
      return () => { cleared += 1 }
    },
  })
  time = 210
  tick()
  time = 550
  tick()
  stop()
  time = 800
  tick()
  assert.deepEqual(deltas, [110, 340])
  assert.equal(cleared, 1)
})

test('朗讀優先臺灣語音，重播取消舊音訊，離開會清空佇列', () => {
  const calls: string[] = []
  const statuses: SpeechStatus[] = []
  const utterances: SpeechSynthesisUtterance[] = []
  const voice = { lang: 'zh-TW', voiceURI: 'tw', name: 'Taiwan', localService: true, default: false }
  const controller = createStorySpeech({
    paused: false,
    cancel: () => calls.push('cancel'),
    getVoices: () => [{ ...voice, lang: 'en-US' }, voice],
    pause: () => calls.push('pause'),
    resume: () => calls.push('resume'),
    speak: (utterance) => { calls.push('speak'); utterances.push(utterance) },
  }, (text) => Object.assign(new EventTarget(), {
    text, lang: '', rate: 1, pitch: 1, volume: 1, voice: null,
    onend: null, onerror: null, onpause: null, onresume: null, onmark: null, onstart: null, onboundary: null,
  }), (status) => statuses.push(status))
  controller.play('你好', 0.75)
  assert.equal(utterances[0].voice, voice)
  assert.equal(utterances[0].rate, 0.75)
  controller.pause()
  controller.resume()
  controller.play('再讀一次', 1)
  assert.equal(utterances[0].onend, null)
  controller.stop()
  controller.play('第三次', 1)
  controller.dispose()
  assert.equal(utterances[2].onerror, null)
  assert.deepEqual(calls, ['speak', 'pause', 'resume', 'cancel', 'speak', 'cancel', 'speak', 'cancel'])
  assert.deepEqual(statuses, ['playing', 'paused', 'playing', 'playing', 'idle', 'playing'])
})

test('進度服務可告知介面已從 LocalStorage 降級', () => {
  const service = createGardenProgressService({
    getItem: () => null,
    setItem: () => { throw new Error('write blocked') },
  })
  assert.equal(service.isPersistent(), true)
  service.completeTask('emotion.happy')
  assert.equal(service.isPersistent(), false)
  assert.equal(service.readProgress().earnedSeedIds[0], 'sunflower')
})
