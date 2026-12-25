// For cues without authored timings, leave enough time to read the last highlighted word.
function pageDuration(slide) {
  if (slide.type === 'member') return 2950
  const lines = slide.lines || [slide]
  const words = lines
    .map((line) => line.text || line.parts?.map((part) => part.text).join('') || '')
    .join(' ')
    .trim()
    .split(/\s+/).length
  const hold = Math.max(
    ...lines.map(
      (line) => (line.delay || 0) + (line.highlight?.duration || line.highlightDur || line.dur || 1000),
    ),
  )
  if (slide.exit === 'dissolve') {
    let exitAt = slide.exitAt
    for (const line of lines) {
      const highlight = line.highlight ?? slide.highlight
      if (!highlight) continue
      // Match autumn's buildLine: whitespace doesn't get a karaoke span.
      const letters = Array.from(line.text.replace(/\s/g, '')).length
      const duration = highlight.duration || 4000
      const lastFill = Math.max(140, (1.6 * duration) / Math.max(1, letters - 1))
      const start = (line.delay ?? slide.delay ?? 0) + 0.3 * (line.dur ?? slide.dur ?? 900)
      exitAt = Math.max(exitAt, start + duration + lastFill + 400)
    }
    return exitAt + slide.exitDur
  }
  return Math.max(hold + 1550, Math.min(5200, 2300 + 190 * words))
}

function mountReplay({ stage, slides, render, leaving, dissolve, leak, getTiming }) {
  const query = new URLSearchParams(location.search)
  const total = slides.length
  const lyrics = document.getElementById('lyrics')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  // One-based page numbers in the two original side screens.
  const chapters =
    stage.id === 'stage'
      ? [
          [1, '暖场'],
          [6, '歌名'],
          [7, '歌词'],
          [19, '副歌'],
          [24, '第二段'],
          [35, '副歌再现'],
          [50, '演职人员'],
          [58, '尾声'],
          [59, '特别感谢'],
        ]
      : [
          [1, '暖场'],
          [3, '歌名'],
          [4, '歌词'],
          [10, '预副歌'],
          [16, '副歌'],
          [22, '第二段'],
          [28, '副歌再现'],
          [40, '桥段'],
          [45, '最终副歌'],
          [57, '尾声'],
          [60, '演职人员'],
          [69, '特别感谢'],
          [70, '片尾单曲'],
        ]
  const controls = document.createElement('nav')
  controls.id = 'replay'
  controls.setAttribute('aria-label', '舞台回放')
  controls.innerHTML = `
    <button type="button" id="prev" title="上一页 (←)" aria-label="上一页">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h2v14H5zm14 0v14L8 12z"/></svg>
    </button>
    <button type="button" id="play">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg>
    </button>
    <button type="button" id="next" title="下一页 (→)" aria-label="下一页">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 5h2v14h-2zM5 5l11 7-11 7z"/></svg>
    </button>
    <input type="range" min="1" max="${total}" step="1" aria-label="回放进度">
    <div class="chapters" title="跳至章节">
      <span class="part"></span>
      <output aria-live="off"><b></b> / ${total}</output>
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 10l5-5 5 5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>
      <select aria-label="跳至章节"><option disabled hidden value="">跳至章节</option></select>
    </div>`
  document.body.append(controls)
  const back = controls.querySelector('#prev')
  const play = controls.querySelector('#play')
  const forward = controls.querySelector('#next')
  const progress = controls.querySelector('input')
  const count = controls.querySelector('output b')

  const chapter = controls.querySelector('select')
  const part = controls.querySelector('.part')
  for (const [page, name] of chapters) {
    const option = new Option(String(page).padStart(2, '0') + '　' + name, String(page))
    chapter.add(option)
  }
  chapter.value = ''
  chapter.addEventListener('change', () => {
    show(Number(chapter.value) - 1, true)
    chapter.value = ''
    progress.focus({ preventScroll: true })
  })

  let index = 0
  let playing = query.get('paused') !== '1'
  let seeking = false
  let transitionTimer, leakTimer, pageTimer
  let startedAt = null
  let elapsed = 0
  let duration, fadeAt
  let dissolving = false
  const frozen = new Set()
  const suspended = () => !playing || seeking || document.hidden

  function stopClock() {
    clearTimeout(pageTimer)
    if (startedAt !== null) elapsed += performance.now() - startedAt
    startedAt = null
  }

  function startClock() {
    if (suspended() || transitionTimer || startedAt !== null || index === total - 1) return
    const shouldFade = fadeAt != null && !reduced.matches && !dissolving
    const deadline = shouldFade ? fadeAt : duration
    startedAt = performance.now()
    pageTimer = setTimeout(
      () => {
        stopClock()
        if (!shouldFade) {
          // Leave a dissolved box invisible until render replaces it.
          show(index + 1, dissolving)
          return
        }
        dissolving = true
        elapsed = deadline
        lyrics.firstElementChild.classList.add(dissolve)
        document.getElementById('wash').style.opacity = 0
        startClock()
      },
      Math.max(0, deadline - elapsed),
    )
  }

  // Infinite background loops are handled by CSS. The finite effects include
  // delayed word entrances, karaoke fills, scene transitions and the outro.
  function finiteEffects() {
    const effects = stage.getAnimations?.({ subtree: true }) || []
    return effects.filter((a) => Number.isFinite(a.effect?.getComputedTiming().endTime))
  }

  function syncPlayback() {
    const paused = suspended()
    document.body.classList.toggle('paused', paused)
    if (paused) {
      stopClock()
      // Never park the player on an empty between-page transition.
      if (transitionTimer) {
        show(index, true, true)
        return
      }
      for (const effect of finiteEffects()) {
        if (effect.playState !== 'running') continue
        effect.pause()
        frozen.add(effect)
      }
    } else {
      for (const effect of frozen) {
        if (effect.playState === 'paused') effect.play()
      }
      frozen.clear()
      startClock()
    }
  }

  function refresh() {
    const ended = index === total - 1
    const title = ended ? '重新播放' : playing ? '暂停' : '继续播放'
    play.title = title + ' (空格)'
    play.setAttribute('aria-label', title)
    play
      .querySelector('path')
      .setAttribute(
        'd',
        ended
          ? 'M5 5A10 10 0 1 1 2 14H5A7 7 0 1 0 7 7L11 11H2V2Z'
          : playing
            ? 'M6 4H10V20H6ZM14 4H18V20H14Z'
            : 'M6 3L21 12L6 21Z',
      )
    back.disabled = index === 0
    forward.disabled = ended
    progress.value = index + 1
    progress.style.setProperty('--position', (100 * index) / (total - 1) + '%')
    count.textContent = String(index + 1).padStart(2, '0')
    const [, name] = chapters.filter(([n]) => n <= index + 1).pop()
    part.textContent = name
    progress.setAttribute('aria-valuetext', `${name}，第 ${index + 1} 页，共 ${total} 页`)
    document.body.classList.toggle('paused', suspended())
  }

  function show(target, instant = false, settle = false) {
    if (target < 0 || target >= total) return
    // If a new request interrupts the old crossfade, go straight to readable
    // text. Restarting a 180ms fade for every repeated key hides all the lyrics.
    const still = settle || suspended() || Boolean(transitionTimer)
    stopClock()
    clearTimeout(transitionTimer)
    clearTimeout(leakTimer)
    transitionTimer = 0
    leak?.classList.remove('is-on')
    frozen.clear()
    elapsed = 0
    dissolving = false
    index = target
    refresh()
    const draw = () => {
      transitionTimer = 0
      render(index)
      lyrics.classList.remove(leaving)
      // Measure once, before a seek settles the entrance. Pausing must not
      // shorten the cue or restart its clock on resume.
      const slide = slides[index]
      const timing = getTiming?.(slide, lyrics.firstElementChild)
      duration = timing?.duration ?? pageDuration(slide)
      fadeAt = timing ? timing.fadeAt : slide.exit === 'dissolve' ? duration - slide.exitDur : null
      if (still) {
        // Finish only this cue's entrance. Resuming after a seek should not
        // replay the entrance or leave the text stuck at opacity zero.
        for (const effect of finiteEffects()) {
          if (effect.playState !== 'finished') effect.finish()
        }
      }
      startClock()
    }
    if (instant || still || reduced.matches) {
      draw()
      return
    }
    lyrics.classList.add(leaving)
    if (leak) {
      leak.classList.add('is-on')
      leakTimer = setTimeout(() => leak.classList.remove('is-on'), 680)
    }
    transitionTimer = setTimeout(draw, 180)
  }

  function toggle() {
    if (index === total - 1) {
      playing = true
      show(0)
      return
    }
    playing = !playing
    syncPlayback()
    refresh()
  }

  play.addEventListener('click', toggle)
  back.addEventListener('click', () => show(index - 1))
  forward.addEventListener('click', () => show(index + 1))
  progress.addEventListener('input', () => show(Number(progress.value) - 1, true, true))
  progress.addEventListener('pointerdown', () => {
    seeking = true
    syncPlayback()
  })
  function finishSeek() {
    if (!seeking) return
    seeking = false
    syncPlayback()
  }
  window.addEventListener('pointerup', finishSeek)
  window.addEventListener('pointercancel', finishSeek)
  window.addEventListener('blur', finishSeek)
  document.addEventListener('visibilitychange', syncPlayback)

  document.addEventListener('keydown', (event) => {
    if (event.target === chapter || event.ctrlKey || event.altKey || event.metaKey) return
    switch (event.key) {
      case 'Escape':
        if (parent !== window) parent.postMessage('stage-close', location.origin)
        break
      case 'ArrowUp':
      case 'ArrowLeft':
      case 'PageUp':
        show(index - 1, event.repeat, event.repeat)
        break
      case 'ArrowDown':
      case 'ArrowRight':
      case 'PageDown':
        show(index + 1, event.repeat, event.repeat)
        break
      case 'Home':
        show(0)
        break
      case 'End':
        show(total - 1)
        break
      case ' ':
        if (event.target.closest('button:focus-visible, .promo-code')) return
        if (!event.repeat) toggle()
        break
      default:
        return
    }
    event.preventDefault()
  })

  let gesture
  stage.addEventListener('pointerdown', (event) => {
    gesture = null
    if (!event.isPrimary || event.button !== 0 || event.target.closest('a,button')) return
    gesture = { x: event.clientX, y: event.clientY, id: event.pointerId }
    stage.setPointerCapture(event.pointerId)
  })
  stage.addEventListener('pointercancel', () => {
    gesture = null
  })
  stage.addEventListener('pointerup', (event) => {
    if (gesture?.id !== event.pointerId) return
    const x = event.clientX - gesture.x
    const y = event.clientY - gesture.y
    gesture = null
    if (Math.abs(x) > 38 && Math.abs(x) > Math.abs(y)) show(index - Math.sign(x))
    else if (Math.hypot(x, y) < 12) {
      const fraction = event.clientX / innerWidth
      if (fraction < 0.3) show(index - 1)
      else if (fraction > 0.7) show(index + 1)
      else toggle()
    }
  })
  const requested = Number(query.get('page'))
  show(Number.isInteger(requested) && requested > 0 && requested <= total ? requested - 1 : 0, true)
}
