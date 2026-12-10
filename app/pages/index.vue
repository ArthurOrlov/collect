<template>
  <div class="landing" :class="{ 'deck-on': deckMode }">
    <div ref="deckEl" class="deck" @touchstart.passive="onTouchStart" @touchend.passive="onTouchEnd">
      <div class="track" :style="{ '--i': index }">
        <section class="slide s-hero" :class="{ 'is-active': index === 0 }" data-slide="top">
          <div class="hero-waves">
            <HeroWaves />
          </div>

          <div class="hero-copy">
            <p class="kicker reveal" style="--d: 0ms">Каталог коллекционеров</p>

            <h1 class="reveal" style="--d: 80ms">
              <span class="line">Добро пожаловать</span>
              <span class="line">в <span class="brand">lil collect</span></span>
            </h1>

            <div class="hero-row">
              <p class="lead reveal" style="--d: 180ms">
                Выкладывайте свои коллекции, смотрите похожие, а наш ИИ-помощник подскажет,
                чего не хватает до полного комплекта и какую похожую коллекцию вы можете собрать.
              </p>
              <div class="hero-actions reveal" style="--d: 260ms">
                <NuxtLink :to="startLink" class="cta">
                  <span class="cta-label">Создать первую коллекцию</span>
                  <span class="cta-arrow"><AppIcon name="arrow" /></span>
                </NuxtLink>
                <button type="button" class="ghost-pill" @click="jump('examples')">
                  <span class="ghost-dot"></span>
                  Смотреть примеры
                </button>
              </div>
            </div>
          </div>

          <button type="button" class="scroll-hint" @click="go(index + 1)">
            <span>Листайте вниз</span>
            <AppIcon name="arrow" />
          </button>
        </section>

        <section class="slide s-about" :class="{ 'is-active': index === 1 }" data-slide="about">
          <div class="slide-inner about">
            <div class="about-art reveal">
              <div class="art-a"><ShowcaseArt kind="bricks" /></div>
              <div class="art-b"><ShowcaseArt kind="cups" /></div>
              <div class="about-card">
                <strong>Анна</strong>
                <span>«Чайные пары» · 38 предметов</span>
              </div>
            </div>

            <div class="about-copy">
              <p class="kicker reveal" style="--d: 0ms">О сервисе</p>
              <h2 class="reveal" style="--d: 80ms">Место, где коллекции выглядят так, как вы их задумали</h2>
              <p class="text reveal" style="--d: 160ms">
                lil collect собирает всё в одном аккуратном месте. Создавайте коллекции с обложкой,
                описанием и тегами из готового справочника, добавляйте предметы с фотографиями и заметками.
              </p>
              <p class="text text-extra reveal" style="--d: 220ms">
                Выкладывайте коллекции на публику, смотрите, что собирают другие, и находите похожие.
              </p>
              <button type="button" class="btn btn-orange reveal" style="--d: 300ms" @click="go(index + 1)">
                Что внутри
                <AppIcon name="arrow" />
              </button>
            </div>
          </div>
        </section>

        <section class="slide s-features" :class="{ 'is-active': index === 2 }" data-slide="features">
          <div class="slide-inner features">
            <div class="features-copy">
              <p class="kicker reveal" style="--d: 0ms">Возможности</p>
              <h2 class="reveal" style="--d: 80ms">Всё, чтобы коллекции жили красиво</h2>
              <p class="text reveal" style="--d: 160ms">
                Простые инструменты без лишнего. Только вы, ваши предметы и приятный порядок.
              </p>
            </div>

            <div class="panels">
              <article v-for="(p, i) in panels" :key="p.title" class="panel reveal" :class="p.tone" :style="{ '--d': 120 + i * 100 + 'ms' }">
                <div class="panel-art"><ShowcaseArt :kind="p.kind" /></div>
                <div class="panel-body">
                  <span class="panel-no">0{{ i + 1 }}</span>
                  <h3>{{ p.title }}</h3>
                  <p>{{ p.text }}</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="assistant" class="slide s-assistant" :class="{ 'is-active': index === 3 }" data-slide="assistant">
          <div class="slide-inner assistant">
            <div class="slots-wrap reveal">
              <div class="slots" aria-label="Пример подсказки помощника">
                <p class="tiny">Пример подсказки</p>
                <h3>Серия «Космос, 1961»</h3>

                <div class="slots-grid">
                  <span v-for="(missing, i) in slots" :key="i" class="cell" :class="{ miss: missing }" />
                </div>

                <div class="slots-meta">
                  <span>39 из 42</span>
                  <span class="miss-text">Не хватает 3 марок</span>
                </div>

                <div class="slots-next">
                  <p class="tiny">Можно собрать</p>
                  <strong>«Почтовые блоки СССР»</strong>
                  <span>12 из 30 предметов уже есть</span>
                  <div class="bar"><span style="width: 40%" /></div>
                </div>
              </div>
            </div>

            <div class="assistant-copy">
              <p class="kicker reveal" style="--d: 0ms">ИИ-помощник</p>
              <h2 class="reveal" style="--d: 80ms">Подскажет, чего не хватает до полной коллекции</h2>

              <div class="ailil-card reveal" style="--d: 120ms">
                <AiLilLogo :size="30" />
                <p>
                  Ваш помощник, который внимательно изучит вашу коллекцию и подскажет,
                  какой «пазл» в ней ещё не найден.
                </p>
                <span class="ailil-free">Совершенно бесплатно</span>
                <small class="ailil-note">Ответы создаёт нейросеть, они носят справочный характер и могут быть неточными.</small>
              </div>

              <ol class="steps">
                <li v-for="(s, i) in steps" :key="s.title" class="step reveal" :style="{ '--d': 160 + i * 90 + 'ms' }">
                  <span class="step-no">{{ i + 1 }}</span>
                  <div>
                    <h3>{{ s.title }}</h3>
                    <p>{{ s.text }}</p>
                  </div>
                </li>
              </ol>
            </div>
          </div>
        </section>

        <section class="slide s-share" :class="{ 'is-active': index === 4 }" data-slide="share">
          <div class="slide-inner share">
            <div class="share-copy">
              <p class="kicker reveal" style="--d: 0ms">Делитесь</p>
              <h2 class="reveal" style="--d: 80ms">Профиль и любая коллекция — одной ссылкой</h2>
              <p class="text reveal" style="--d: 160ms">
                Отправьте друзьям ссылку на свой профиль со всеми публичными коллекциями
                или на одну конкретную коллекцию. Кнопка «Поделиться» есть и в кабинете, и на странице каждой коллекции.
              </p>
              <p class="text text-extra reveal" style="--d: 220ms">Приватные коллекции остаются только у вас.</p>
            </div>

            <div class="links">
              <div class="link-card reveal" style="--d: 140ms">
                <span class="link-tag">Профиль</span>
                <strong>Все ваши публичные коллекции</strong>
                <div class="link-row">
                  <code>…/u/a1b2c3d4</code>
                  <span class="copy" aria-hidden="true">Копировать</span>
                </div>
              </div>

              <div class="link-card link-card-b reveal" style="--d: 240ms">
                <span class="link-tag">Коллекция</span>
                <strong>«Марки СССР»</strong>
                <div class="link-row">
                  <code>…/collections/e5f6a7b8</code>
                  <span class="copy" aria-hidden="true">Копировать</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="slide s-search" :class="{ 'is-active': index === 5 }" data-slide="search">
          <div class="slide-inner search">
            <div class="search-copy">
              <p class="kicker reveal" style="--d: 0ms">Поиск</p>
              <h2 class="reveal" style="--d: 80ms">Найдите то, что вам интересно, сами</h2>
              <p class="text reveal" style="--d: 160ms">
                Выберите тег — от общего к частному — и сразу увидите коллекции других гостей по этой теме.
                Результаты обновляются мгновенно.
              </p>
              <NuxtLink to="/search" class="btn btn-orange reveal" style="--d: 260ms">
                Перейти к поиску
                <AppIcon name="arrow" />
              </NuxtLink>
            </div>

            <div class="search-demo reveal" style="--d: 140ms" aria-hidden="true">
              <div class="demo-tags">
                <span v-for="(t, i) in demoTags" :key="t" class="demo-tag" :class="{ on: i === 1 }">{{ t }}</span>
              </div>
              <div class="demo-results">
                <div v-for="r in demoResults" :key="r.title" class="demo-card">
                  <strong>{{ r.title }}</strong>
                  <span>{{ r.meta }}</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="slide s-examples" :class="{ 'is-active': index === 6 }" data-slide="examples">
          <div class="slide-inner examples-wrap">
            <div class="examples-head">
              <div>
                <p class="kicker reveal" style="--d: 0ms">Наши гости</p>
                <h2 class="reveal" style="--d: 80ms">{{ hasCommunity ? 'Недавно на полках у гостей' : 'Так выглядят коллекции в lil collect' }}</h2>
              </div>
              <p class="text reveal" style="--d: 160ms">
                {{ hasCommunity ? 'Публичные коллекции, которыми поделились другие коллекционеры.' : 'Примеры оформления: у каждой коллекции своё настроение, обложка и теги.' }}
              </p>
            </div>

            <div v-if="hasCommunity" class="examples">
              <div v-for="(c, i) in community" :key="c.id" class="reveal" :style="{ '--d': 160 + i * 80 + 'ms' }">
                <CollectionCard :collection="c" />
              </div>
            </div>

            <div v-else class="examples">
              <article v-for="(e, i) in examples" :key="e.title" class="example reveal" :style="{ '--d': 160 + i * 80 + 'ms' }">
                <div class="example-art"><ShowcaseArt :kind="e.kind" /></div>
                <h3>{{ e.title }}</h3>
                <p class="example-guest">{{ e.guest }} · {{ e.count }}</p>
                <p class="example-tags">{{ e.tags.join(' · ') }}</p>
              </article>
            </div>
          </div>
        </section>

        <section class="slide s-news" :class="{ 'is-active': index === 7 }" data-slide="news">
          <div class="slide-inner news-wrap">
            <div class="news-head">
              <p class="kicker reveal" style="--d: 0ms">Новости</p>
              <h2 class="reveal" style="--d: 80ms">Что нового в мире коллекций</h2>
            </div>
            <div class="reveal" style="--d: 180ms">
              <NewsFeed />
            </div>
          </div>
        </section>

        <section class="slide s-start" :class="{ 'is-active': index === 8 }" data-slide="start">
          <div class="slide-inner start">
            <div class="start-main">
              <h2 class="reveal" style="--d: 0ms">Начните свою полку сегодня</h2>
              <p class="reveal" style="--d: 100ms">Первая коллекция занимает пару минут: название, теги и пара фотографий.</p>
              <div class="reveal" style="--d: 200ms">
                <NuxtLink :to="startLink" class="cta">
                  <span class="cta-label">Создать первую коллекцию</span>
                  <span class="cta-arrow"><AppIcon name="arrow" /></span>
                </NuxtLink>
              </div>
            </div>

            <footer class="start-foot">
              <div class="foot-brand">
                <AppLogo :size="30" light />
                <AppAbout class="foot-about" />
              </div>
              <nav class="foot-links" aria-label="Ссылки">
                <button type="button" @click="jump('top')">Главная</button>
                <button type="button" @click="jump('examples')">Примеры</button>
                <NuxtLink to="/news">Новости</NuxtLink>
                <NuxtLink v-if="user" to="/my">Мои коллекции</NuxtLink>
                <NuxtLink v-else to="/login">Войти</NuxtLink>
                <NuxtLink to="/privacy">Конфиденциальность</NuxtLink>
                <NuxtLink to="/terms">Соглашение</NuxtLink>
              </nav>
              <span class="foot-copy">© {{ year }} lil collect</span>
            </footer>
          </div>
        </section>
      </div>
    </div>

    <nav v-if="deckMode" class="ticks" :class="{ light: index === 0 || index === names.length - 1 }" aria-label="Слайды">
      <button
        v-for="(n, i) in names"
        :key="n"
        type="button"
        class="tick"
        :class="{ active: i === index }"
        :aria-label="`Слайд ${i + 1}`"
        @click="go(i)"
      />
    </nav>
  </div>
</template>

<script setup lang="ts">
const user = useSupabaseUser()
const { recommended, fetchRecommendedCollections } = useCollections()
const { target } = useLandingNav()

const names = ['top', 'about', 'features', 'assistant', 'share', 'search', 'examples', 'news', 'start']

const demoTags = ['Все', 'Марки', 'Винил', 'Фарфор']
const demoResults = [
  { title: 'Марки СССР', meta: 'Михаил · 212 марок' },
  { title: 'Космос, 1961', meta: 'Анна · 42 марки' },
  { title: 'Почтовые блоки', meta: 'Ольга · 30 блоков' }
]
const index = ref(0)
const deckMode = ref(false)
const deckEl = ref<HTMLElement | null>(null)
const year = new Date().getFullYear()

const DURATION = 900
const DECK_QUERY = '(min-width: 901px) and (min-height: 700px), (max-width: 900px) and (min-height: 560px)'
let lockUntil = 0
let touchX = 0
let touchY = 0
let media: MediaQueryList | null = null

const startLink = computed(() =>
  user.value ? '/my?new=1' : `/login?mode=register&next=${encodeURIComponent('/my?new=1')}`
)

const community = computed(() => recommended.value.slice(0, 4))
const hasCommunity = computed(() => recommended.value.length >= 4)

const slots = Array.from({ length: 42 }, (_, i) => i >= 39)

const panels: Array<{ kind: 'stamps' | 'bricks' | 'vinyl'; tone: string; title: string; text: string }> = [
  {
    kind: 'stamps',
    tone: 'tone-sage',
    title: 'Коллекции',
    text: 'Обложка, описание, теги и предметы с фотографиями.'
  },
  {
    kind: 'bricks',
    tone: 'tone-cream',
    title: 'Похожие',
    text: 'Справочник тегов с вложенностью помогает находить коллекции по теме.'
  },
  {
    kind: 'vinyl',
    tone: 'tone-deep',
    title: 'Делитесь',
    text: 'Одна ссылка на профиль или на любую отдельную коллекцию.'
  }
]

const steps = [
  {
    title: 'Покажет пробелы',
    text: 'Каких предметов не хватает до полного комплекта.'
  },
  {
    title: 'Предложит новую коллекцию',
    text: 'Похожую, которую вы можете собрать из того, что уже есть.'
  },
  {
    title: 'Найдёт близких по теме',
    text: 'Коллекции других гостей, которые стоит посмотреть.'
  }
]

const examples: Array<{
  kind: 'vinyl' | 'stamps' | 'cups' | 'bricks'
  title: string
  guest: string
  count: string
  tags: string[]
}> = [
  { kind: 'vinyl', title: 'Виниловые вечера', guest: 'Анна', count: '64 пластинки', tags: ['Джаз', 'Классика'] },
  { kind: 'stamps', title: 'Марки СССР', guest: 'Михаил', count: '212 марок', tags: ['Марки', 'СССР'] },
  { kind: 'cups', title: 'Чайные пары', guest: 'Ольга', count: '38 предметов', tags: ['Винтаж', 'Фарфор'] },
  { kind: 'bricks', title: 'Кирпичики', guest: 'Артём', count: '87 наборов', tags: ['Конструкторы', 'Лего'] }
]

const go = (i: number) => {
  const next = Math.min(Math.max(i, 0), names.length - 1)
  if (next === index.value) return
  const now = performance.now()
  if (now < lockUntil) return
  lockUntil = now + DURATION
  index.value = next
}

const jump = (name: string) => {
  const i = names.indexOf(name)
  if (i < 0) return
  if (deckMode.value) {
    lockUntil = 0
    go(i)
    return
  }
  const sections = deckEl.value?.querySelectorAll('[data-slide]')
  sections?.[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const onWheel = (e: WheelEvent) => {
  if (!deckMode.value) return
  if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
  e.preventDefault()
  if (Math.abs(e.deltaY) < 6) return
  const now = performance.now()
  if (now < lockUntil) {
    lockUntil = Math.max(lockUntil, now + 80)
    return
  }
  go(index.value + (e.deltaY > 0 ? 1 : -1))
}

const onKey = (e: KeyboardEvent) => {
  if (!deckMode.value || e.metaKey || e.ctrlKey || e.altKey) return
  const el = e.target as HTMLElement | null
  if (el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable)) return
  if (e.key === ' ' && el?.closest('a, button')) return

  if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
    e.preventDefault()
    go(index.value + 1)
  } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
    e.preventDefault()
    go(index.value - 1)
  } else if (e.key === 'Home') {
    go(0)
  } else if (e.key === 'End') {
    go(names.length - 1)
  }
}

const onTouchStart = (e: TouchEvent) => {
  touchX = e.touches[0]?.clientX ?? 0
  touchY = e.touches[0]?.clientY ?? 0
}

const onTouchEnd = (e: TouchEvent) => {
  if (!deckMode.value) return
  const dx = touchX - (e.changedTouches[0]?.clientX ?? touchX)
  const dy = touchY - (e.changedTouches[0]?.clientY ?? touchY)
  if (Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.3) go(index.value + (dy > 0 ? 1 : -1))
}

const applyMedia = () => {
  const on = !!media?.matches
  deckMode.value = on
  document.documentElement.classList.toggle('no-scroll', on)
}

watch(target, (name) => {
  if (!name) return
  jump(name)
  target.value = null
})

onMounted(() => {
  media = window.matchMedia(DECK_QUERY)
  applyMedia()
  media.addEventListener('change', applyMedia)
  deckEl.value?.addEventListener('wheel', onWheel, { passive: false })
  window.addEventListener('keydown', onKey)

  fetchRecommendedCollections(20)

  if (target.value) {
    jump(target.value)
    target.value = null
  }
})

onBeforeUnmount(() => {
  media?.removeEventListener('change', applyMedia)
  deckEl.value?.removeEventListener('wheel', onWheel)
  window.removeEventListener('keydown', onKey)
  document.documentElement.classList.remove('no-scroll')
})
</script>


<style scoped>
.slide { position: relative; background: var(--surface); }
.slide-inner {
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 72px 32px;
}

.kicker {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--accent-ink);
}
.kicker::before {
  content: '';
  flex: none;
  width: 16px;
  height: 16px;
  border-radius: 0 100% 0 100%;
  background: linear-gradient(135deg, var(--orange), var(--accent));
  transform: rotate(-8deg);
}
.kicker::after {
  content: '';
  flex: none;
  width: 72px;
  height: 1px;
  background: linear-gradient(90deg, currentColor, transparent);
  opacity: .45;
}

h2 {
  margin: 24px 0;
  font-size: clamp(28px, 3vw, 42px);
  line-height: 1.16;
  letter-spacing: 0.01em;
  text-wrap: balance;
}
.text {
  max-width: 460px;
  margin-bottom: 18px;
  font-size: 15px;
  line-height: 1.9;
  color: var(--text-2);
}

.s-hero {
  background:
    radial-gradient(70% 80% at 88% 8%, rgba(255, 252, 247, 0.42) 0%, rgba(255, 252, 247, 0) 65%),
    linear-gradient(160deg, #2c6254 0%, #3f8571 52%, #6fb59c 100%);
}
.hero-copy {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding: calc(var(--header-h) + 48px) 20px 120px;
}
.hero-copy .kicker { color: var(--mint); }
.hero-copy .kicker::before { background: linear-gradient(135deg, var(--sun), var(--mint)); }
.hero-copy h1 {
  font-size: clamp(34px, 9vw, 84px);
  line-height: 1.06;
  letter-spacing: 0.01em;
  color: #fff;
}
.hero-copy h1 .line { display: block; }
.brand { color: var(--mint); white-space: nowrap; }
.hero-row { display: grid; gap: 32px; }
.lead {
  max-width: 540px;
  font-size: 17px;
  line-height: 1.85;
  color: rgba(255, 255, 255, 0.7);
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 28px;
}
.cta {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 18px;
  padding: 8px 8px 8px 34px;
  overflow: hidden;
  border-radius: 999px;
  background: var(--orange);
  color: var(--deep);
  text-decoration: none;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.02em;
  isolation: isolate;
  box-shadow: 0 10px 30px rgba(246, 185, 140, 0.35);
  transition: transform .45s cubic-bezier(.2, .8, .2, 1), box-shadow .45s;
}
.cta::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: #fff;
  border-radius: inherit;
  transform: translateY(101%);
  transition: transform .5s cubic-bezier(.7, 0, .2, 1);
}
.cta-label { position: relative; padding: 14px 0; }
.cta-arrow {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--deep);
  color: #fff;
  transition: transform .5s cubic-bezier(.2, .8, .2, 1), background .3s;
}
.cta-arrow .icon { width: 18px; height: 18px; transition: transform .5s cubic-bezier(.2, .8, .2, 1); }
.cta:hover { transform: translateY(-3px); box-shadow: 0 18px 44px rgba(246, 185, 140, 0.55); }
.cta:hover::before { transform: none; }
.cta:hover .cta-arrow .icon { transform: translateX(3px); }
.cta:active { transform: translateY(0) scale(.97); transition-duration: .1s; }

.ghost-pill {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  height: 64px;
  padding: 0 28px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  font-size: 14.5px;
  letter-spacing: 0.03em;
  color: #fff;
  transition: background .35s, border-color .35s, transform .35s cubic-bezier(.2, .8, .2, 1);
}
.ghost-dot {
  position: relative;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--mint);
}
.ghost-dot::after {
  content: '';
  position: absolute;
  inset: -5px;
  border-radius: 50%;
  border: 1px solid var(--mint);
  animation: ghost-ping 2.2s ease-out infinite;
}
@keyframes ghost-ping {
  from { transform: scale(.4); opacity: .9; }
  to { transform: scale(1.6); opacity: 0; }
}
.ghost-pill:hover { background: rgba(255, 255, 255, 0.2); border-color: rgba(255, 255, 255, 0.3); transform: translateY(-2px); }
.ghost-pill:active { transform: scale(.97); }

.hero-waves {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}
.scroll-hint { display: none; }

.about { display: grid; gap: 56px; }
.about-art { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
.art-a, .art-b { aspect-ratio: 1; overflow: hidden; border-radius: var(--radius-xl); }
.about-card {
  position: absolute;
  left: 20px;
  bottom: -20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 22px;
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
}
.about-card strong { font-size: 14px; }
.about-card span { font-size: 12px; color: var(--text-2); }

.features { display: grid; gap: 48px; }
.panels { display: grid; gap: 20px; }
.panel { display: flex; flex-direction: column; overflow: hidden; border-radius: var(--radius-xl); }
.panel-art { aspect-ratio: 1; overflow: hidden; }
.panel-body { flex: 1; padding: 22px 22px 26px; }
.panel-no { display: block; margin-bottom: 18px; font-size: 12px; letter-spacing: 0.12em; }
.panel h3 { margin-bottom: 8px; font-size: 18px; }
.panel p { font-size: 13px; line-height: 1.75; }
.tone-sage { background: var(--bg-soft); color: var(--text); }
.tone-sage .panel-no { color: var(--accent-ink); }
.tone-sage p { color: var(--text-2); }
.tone-cream { background: var(--cream); color: var(--text); }
.tone-cream .panel-no { color: #c0793f; }
.tone-cream p { color: var(--text-2); }
.tone-deep { background: linear-gradient(160deg, #2c6254, #3f8571); color: #fff; }
.tone-deep .panel-no { color: var(--sun); }
.tone-deep p { color: rgba(255, 255, 255, 0.72); }

.s-assistant { background: var(--bg); }
.assistant { display: grid; gap: 48px; }
.ailil-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  margin: 22px 0 8px;
  padding: 20px 22px;
  background: linear-gradient(135deg, #fff4ec, var(--accent-soft));
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
}
.ailil-card p { margin: 0; font-size: 14px; line-height: 1.65; color: var(--text-2); }
.ailil-free {
  padding: 5px 12px;
  font-size: 12px;
  font-weight: 600;
  color: var(--accent-ink);
  background: var(--surface);
  border-radius: var(--pill);
}
.ailil-note { font-size: 11px; line-height: 1.5; color: var(--text-3); }
.slots-wrap { position: relative; }
.slots-wrap::before {
  content: '';
  position: absolute;
  inset: 28px -28px -28px 28px;
  background: var(--bg-soft);
  border-radius: var(--radius-xl);
}
.slots {
  position: relative;
  padding: 36px;
  background: var(--surface);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
}
.tiny {
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--accent-ink);
}
.slots h3 { margin: 10px 0 26px; font-size: 24px; }
.slots-grid { display: grid; grid-template-columns: repeat(14, 1fr); gap: 5px; }
.cell { aspect-ratio: 1; background: var(--accent); border-radius: 4px; }
.cell.miss { background: transparent; box-shadow: inset 0 0 0 2px var(--orange); }
.slots-meta { display: flex; justify-content: space-between; margin: 16px 0 28px; font-size: 13px; }
.miss-text { color: #d17f45; }
.slots-next {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 22px;
}
.slots-next strong { font-size: 16px; }
.slots-next span { font-size: 13px; color: var(--text-2); }
.bar { height: 6px; margin-top: 10px; overflow: hidden; border-radius: var(--pill); background: var(--border); }
.bar span { display: block; height: 100%; border-radius: var(--pill); background: linear-gradient(90deg, var(--accent), var(--sage-deep)); }

.steps { margin-top: 36px; list-style: none; }
.step { display: flex; gap: 20px; padding: 16px 0; }
.step-no {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--accent);
  font-size: 14px;
  color: var(--deep);
}
.step h3 { margin-bottom: 4px; font-size: 17px; }
.step p { font-size: 14px; line-height: 1.7; color: var(--text-2); }

.share { display: grid; gap: 48px; }
.links { display: grid; gap: 20px; }
.link-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 30px;
  background: var(--bg-soft);
  border-radius: var(--radius-xl);
}
.link-card-b { background: linear-gradient(160deg, #2c6254, #3f8571); color: #fff; }
.link-tag { font-size: 12px; letter-spacing: 0.08em; color: var(--accent-ink); }
.link-card-b .link-tag { color: var(--sun); }
.link-card strong { font-size: 20px; }
.link-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 14px;
  padding: 8px 8px 8px 16px;
  background: var(--surface);
  border-radius: var(--pill);
}
.link-card-b .link-row { background: rgba(255, 255, 255, 0.1); }
.link-row code {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: 13px;
  letter-spacing: 0;
  color: var(--text);
}
.link-card-b .link-row code { color: #fff; }
.copy {
  flex: none;
  padding: 7px 14px;
  border-radius: var(--pill);
  background: var(--accent);
  font-size: 11px;
  letter-spacing: 0.06em;
  color: var(--deep);
}
.link-card-b .copy { background: var(--sun); color: var(--deep); }

.s-search { background: var(--bg-soft); }
.search { display: grid; gap: 48px; }
.search-demo {
  padding: 28px;
  background: var(--surface);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-md);
}
.demo-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 20px; }
.demo-tag {
  padding: 8px 16px;
  background: var(--surface-muted);
  border-radius: var(--pill);
  font-size: 13px;
  color: var(--text-2);
}
.demo-tag.on { background: var(--accent); color: var(--deep); }
.demo-results { display: grid; gap: 10px; }
.demo-card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 18px;
  background: var(--bg);
  border-radius: var(--radius-lg);
}
.demo-card strong { font-size: 15px; }
.demo-card span { font-size: 12px; color: var(--text-2); }

.s-examples { background: var(--bg); }
.examples-wrap { display: flex; flex-direction: column; gap: 48px; }
.examples-head { display: grid; gap: 12px; align-items: end; }
.examples-head h2 { margin: 22px 0 0; }
.examples-head .text { margin: 0; }
.examples { display: grid; gap: 28px; }
.example-art { aspect-ratio: 4 / 3; overflow: hidden; border-radius: var(--radius-lg); }
.example h3 { margin-top: 20px; font-size: 17px; }
.example-guest { margin-top: 6px; font-size: 13px; color: var(--text-2); }
.example-tags {
  margin-top: 10px;
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--accent-ink);
}

.news-wrap { display: flex; flex-direction: column; justify-content: center; gap: 32px; }
.news-head h2 { margin: 22px 0 0; }

.s-start {
  background:
    radial-gradient(70% 80% at 12% 100%, rgba(246, 185, 140, 0.5) 0%, rgba(246, 185, 140, 0) 65%),
    linear-gradient(160deg, #2c6254 0%, #3f8571 55%, #6fb59c 100%);
  color: #fff;
}
.start { display: flex; flex-direction: column; gap: 72px; }
.start-main { display: flex; flex-direction: column; align-items: flex-start; gap: 24px; }
.start-main h2 { margin: 0; font-size: clamp(34px, 5vw, 68px); line-height: 1.06; }
.start-main p { max-width: 420px; font-size: 15px; line-height: 1.8; color: rgba(255, 255, 255, 0.72); }
.start-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding-top: 28px;
}
.foot-brand { display: flex; flex-direction: column; gap: 12px; max-width: 380px; }
.foot-about { font-size: 13px; line-height: 1.7; color: rgba(255, 255, 255, 0.6); }
.foot-about :deep(.tr) { color: var(--sun); }
.foot-links { display: flex; flex-wrap: wrap; gap: 12px 28px; }
.foot-links button,
.foot-links a {
  padding: 0;
  border: 0;
  background: transparent;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.72);
  text-decoration: none;
  transition: color .15s;
}
.foot-links button:hover,
.foot-links a:hover { color: var(--sun); }
.foot-links button:active,
.foot-links a:active { opacity: .7; }
.foot-copy { font-size: 12px; color: rgba(255, 255, 255, 0.5); }

@media (min-width: 640px) {
  .panels { grid-template-columns: repeat(3, 1fr); }
  .examples { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 900px), (max-height: 699px) {
  .slide-inner { padding: 72px 20px; }
  .start { gap: 56px; }
}

@media (min-width: 901px) and (min-height: 700px), (max-width: 900px) and (min-height: 560px) {
  .deck {
    position: relative;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
    overscroll-behavior: none;
    touch-action: pan-x;
  }
  .track {
    height: 100%;
    transform: translate3d(0, calc(var(--i) * -100%), 0);
    transition: transform 0.9s cubic-bezier(0.76, 0, 0.2, 1);
    will-change: transform;
  }
  .slide { height: 100%; overflow: hidden; }
  .slide-inner { height: 100%; padding-top: var(--header-h); padding-bottom: 0; align-content: center; }

  .reveal {
    opacity: 0;
    transform: translateY(28px);
    transition: opacity 0.5s ease, transform 0.5s ease;
  }
  .slide.is-active .reveal {
    opacity: 1;
    transform: none;
    transition: opacity 0.8s ease, transform 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
    transition-delay: calc(0.45s + var(--d, 0ms));
  }

  .hero-copy {
    position: absolute;
    inset: 0;
    justify-content: center;
    max-width: 1440px;
    margin: 0 auto;
  }
  .scroll-hint {
    position: absolute;
    bottom: 36px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0;
    border: 0;
    background: transparent;
    font-size: 12px;
    letter-spacing: 0.1em;
    color: rgba(255, 255, 255, 0.6);
    transition: color .15s;
  }
  .scroll-hint .icon { width: 16px; height: 16px; transform: rotate(90deg); }
  .scroll-hint:hover { color: var(--orange); }
}

@media (min-width: 901px) and (min-height: 700px) {
  .hero-copy { gap: 36px; padding: var(--header-h) 32px 9vh; }
  .hero-copy h1 { font-size: clamp(44px, 5.8vw, 84px); }
  .hero-row {
    gap: 40px;
    margin-top: 20px;
  }
  .scroll-hint { left: max(32px, calc((100vw - 1440px) / 2 + 32px)); }

  .about { grid-template-columns: 1fr 1fr; gap: 112px; align-items: center; }
  .about-art { max-width: 520px; }
  .art-b { margin-top: 56px; }
  .about-card { left: auto; right: 40px; bottom: -28px; }

  .features { grid-template-columns: 0.7fr 1.3fr; gap: 96px; align-items: center; }
  .panels { grid-template-columns: repeat(3, 1fr); }

  .assistant { grid-template-columns: 1fr 1fr; gap: 112px; align-items: center; }
  .share { grid-template-columns: 1fr 1fr; gap: 112px; align-items: center; }
  .search { grid-template-columns: 1fr 1fr; gap: 112px; align-items: center; }
  .link-card-b { margin-left: 48px; }

  .examples-wrap { justify-content: center; }
  .examples-head { grid-template-columns: 1.1fr 0.9fr; gap: 64px; }
  .examples { grid-template-columns: repeat(4, 1fr); }

  .start { height: 100%; justify-content: space-between; padding-top: calc(var(--header-h) + 4vh); padding-bottom: 40px; }
  .start-main { margin: auto 0; }
}

@media (max-width: 900px) and (min-height: 560px) {
  .slide-inner { padding: var(--header-h) 20px 24px; }

  .about,
  .features,
  .assistant,
  .share,
  .search,
  .examples-wrap {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 20px;
  }

  h2 { margin: 14px 0 0; font-size: clamp(22px, 6.4vw, 34px); }
  .text { max-width: none; margin-bottom: 0; font-size: 14px; line-height: 1.75; }
  h2 + .text { margin-top: 12px; }
  .text + .text { margin-top: 10px; }
  .kicker { font-size: 12px; }

  .hero-copy { gap: 20px; padding: var(--header-h) 20px 64px; }
  .hero-copy h1 { font-size: clamp(28px, 8.6vw, 60px); }
  .hero-row { gap: 22px; margin-top: 4px; }
  .lead { max-width: 480px; font-size: 14.5px; line-height: 1.7; }
  .hero-actions { flex-direction: column; align-items: flex-start; gap: 18px; }
  .hero-actions .cta { width: 100%; max-width: 360px; justify-content: space-between; }
  .scroll-hint { left: 20px; bottom: 22px; }

  .ghost-pill { height: 52px; padding: 0 22px; font-size: 13px; }
  .cta { font-size: 13.5px; padding-left: 24px; }
  .cta-arrow { width: 42px; height: 42px; }
  .btn-lg { height: auto; min-height: 50px; padding: 12px 20px; font-size: 13px; white-space: normal; text-align: left; }

  .about-art { gap: 12px; }
  .art-a, .art-b { aspect-ratio: 16 / 10; }
  .about-card { left: 12px; bottom: -14px; padding: 10px 14px; }
  .about-card strong { font-size: 13px; }
  .about-card span { font-size: 11px; }
  .about-copy .btn { margin-top: 18px; }

  .panels,
  .links,
  .examples,
  .steps {
    display: flex;
    gap: 12px;
    margin: 0 -20px;
    padding: 0 20px;
    overflow-x: auto;
    overflow-y: hidden;
    scroll-snap-type: x mandatory;
    scroll-padding: 0 20px;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }
  .panels::-webkit-scrollbar,
  .links::-webkit-scrollbar,
  .examples::-webkit-scrollbar,
  .steps::-webkit-scrollbar { display: none; }
  .panels > *,
  .links > *,
  .examples > *,
  .steps > * {
    flex: 0 0 min(76vw, 300px);
    min-width: 0;
    scroll-snap-align: start;
  }

  .features { gap: 22px; }
  .panel-art { aspect-ratio: 2 / 1; }
  .panel-body { padding: 16px 18px 20px; }
  .panel-no { margin-bottom: 10px; }
  .panel h3 { font-size: 16px; }
  .panel p { line-height: 1.65; }

  .assistant-copy { display: contents; }
  .assistant .kicker { order: 1; }
  .assistant h2 { order: 2; margin-top: -6px; }
  .ailil-card { order: 3; margin: 0; }
  .slots-wrap { display: none; }
  .steps { order: 5; margin-top: 0; }
  .ailil-card { gap: 10px; padding: 16px 18px; }
  .ailil-card p { font-size: 13px; line-height: 1.55; }
  .step {
    flex-direction: column;
    gap: 10px;
    padding: 16px;
    background: var(--surface);
    border-radius: var(--radius-lg);
  }
  .step-no { width: 28px; height: 28px; font-size: 12px; }
  .step h3 { font-size: 15px; }
  .step p { font-size: 13px; line-height: 1.6; }

  .search-copy .btn { margin-top: 18px; }
  .search-demo { padding: 16px; }
  .demo-tags { margin-bottom: 12px; }
  .demo-card { padding: 10px 14px; }
  .demo-card:nth-child(n + 3) { display: none; }

  .link-card { padding: 20px; }
  .link-card strong { font-size: 17px; }
  .link-row { gap: 10px; margin-top: 8px; padding: 10px 12px; }
  .link-row code { font-size: 12px; }

  .examples-wrap { gap: 22px; }
  .examples-head { display: flex; flex-direction: column; gap: 0; }
  .examples-head h2 { margin: 14px 0 0; }
  .examples-head .text { margin-top: 12px; }
  .example h3 { margin-top: 14px; font-size: 15px; }
  .example-guest { margin-top: 4px; font-size: 12px; }
  .example-tags { margin-top: 6px; font-size: 11px; }

  .news-wrap { gap: 18px; }
  .news-head h2 { margin: 14px 0 0; }

  .start { gap: 0; height: 100%; justify-content: space-between; padding: calc(var(--header-h) + 16px) 20px 24px; }
  .start-main { gap: 18px; margin: auto 0; }
  .start-main h2 { font-size: clamp(30px, 9vw, 56px); }
  .start-main p { font-size: 14px; line-height: 1.7; }
  .start-main .btn { width: 100%; max-width: 360px; }
  .start-foot { gap: 14px; padding-top: 20px; }
  .foot-links { gap: 10px 22px; }
}

@media (max-width: 900px) and (min-height: 560px) and (max-height: 700px) {
  .text-extra { display: none; }
  .about-copy .btn { margin-top: 14px; }
}

@media (max-width: 900px) and (min-height: 560px) and (max-height: 620px) {
  .about-art { display: none; }
  .lead { display: none; }
  .start { padding-top: calc(var(--header-h) + 4px); }
  .start-main { gap: 14px; }
  .start-foot { padding-top: 14px; }
}

.ticks {
  position: fixed;
  top: 50%;
  right: 24px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  transform: translateY(-50%);
}
.tick {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 40px;
  height: 22px;
  padding: 0;
  border: 0;
  background: transparent;
  -webkit-tap-highlight-color: transparent;
}
.tick::after {
  content: '';
  width: 10px;
  height: 1px;
  background: var(--text-3);
  transition: width .3s ease, background .3s ease, height .3s ease;
}
.tick:hover::after { width: 18px; background: var(--text); }
.tick.active::after { width: 30px; height: 2px; background: var(--accent); }
.ticks.light .tick::after { background: rgba(255, 255, 255, 0.4); }
.ticks.light .tick:hover::after { background: #fff; }
.ticks.light .tick.active::after { background: var(--orange); }

@media (max-width: 900px) {
  .ticks { right: 4px; }
  .tick { width: 18px; height: 24px; }
  .tick::after,
  .tick:hover::after { width: 5px; }
  .tick.active::after { width: 13px; }
}

@media (prefers-reduced-motion: reduce) {
  .track { transition: none; }
  .reveal,
  .slide.is-active .reveal { transition: none; transition-delay: 0s; }
}
</style>
