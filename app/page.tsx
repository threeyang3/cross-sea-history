"use client";

import { lazy, Suspense, useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, BookOpen, Bookmark, ChevronRight, Compass, History, MapPin, NotebookPen, Search } from 'lucide-react';
import type { Lang, Pair, StudyState } from './content-types';
import { pair as p } from './content-types';
import { assets, getLesson, lessons, sources } from './content';
import { Bilingual, choose, Dialog, ImageViewer } from './learning-ui';
import { HomeHub } from './home-hub';
import { cityAtlasPath } from './city-atlas-path';
import { articleSources } from './article-data';
import { historicalEvents, timelineSources } from './timeline-data';
import type { TimelineTrack } from './timeline-types';
import { poemById } from './poetry/data';
import { LessonView } from './lesson-view';
import { MingView, placeIds, PlacesView, TangView } from './topic-views';
import { type DeskTab, StudyDesk } from './study-desk';
import { GlobalSearchDialog } from './search-dialog';

const TimelineExplorer = lazy(() =>
  import('./timeline-explorer').then(module => ({ default: module.TimelineExplorer })),
);
const PoetryShelf = lazy(() =>
  import('./poetry/shelf').then(module => ({ default: module.PoetryShelf })),
);

type View = 'home' | 'tang' | 'places' | 'ming' | 'desk' | 'lesson' | 'timeline' | 'poetry';

const modules = [
  { id: 'timeline' as const, title: p('历史时间线', '歴史年表'), desc: p('中日交流史与中国史，把事件放回时代。', '日中交流史と中国史で、出来事を時代の中へ。'), icon: History },
  { id: 'tang' as const, title: p('唐代主线', '唐代の交流'), desc: p('跟随人物与书籍，理解跨海的知识。', '人と書物から、海を越えた知識を読む。'), icon: Compass },
  { id: 'places' as const, title: p('地标漫游', '史跡をめぐる'), desc: p('在长安、青龙寺与京都，看见历史层次。', '長安・青龍寺・京都で、歴史の重なりを見る。'), icon: MapPin },
  { id: 'ming' as const, title: p('明清书房', '明清の書斎'), desc: p('走进制度、城市、器物与书籍的世界。', '制度・都市・器物・書物の世界へ。'), icon: BookOpen },
  { id: 'poetry' as const, title: p('古诗词', '中国の詩詞'), desc: p('读唐宋诗词、元曲与明清诗词，点读日文词注。', '唐宋の詩詞・元曲・明清の詩詞を、語注で読む。'), icon: BookOpen },
  { id: 'desk' as const, title: p('摘记', 'ノート'), desc: p('读懂证据，复习术语，留下自己的理解。', '証拠を読み、用語を確かめ、自分の考えを残す。'), icon: NotebookPen },
];

const allSources = [...sources, ...timelineSources, ...articleSources].filter(
  (source, index, array) => array.findIndex(s => s.url === source.url) === index,
);
const emptyStudy: StudyState = { completed: [], saved: [], answers: {} };

export default function HistorySite() {
  const [lang, setLang] = useState<Lang>('zh');
  const [view, setView] = useState<View>('home');
  const [lessonId, setLessonId] = useState('');
  const [poemId, setPoemId] = useState('');
  const [timelineTrack, setTimelineTrack] = useState<TimelineTrack>('exchange');
  const [timelineEvent, setTimelineEvent] = useState('');
  const [place, setPlace] = useState(0);
  const [event, setEvent] = useState(2);
  const [deskTab, setDeskTab] = useState<DeskTab>('notes');
  const [guide, setGuide] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [imageId, setImageId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [question, setQuestion] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [noteError, setNoteError] = useState(false);
  const [study, setStudy] = useState<StudyState>(emptyStudy);
  const [loaded, setLoaded] = useState(false);
  const [progressError, setProgressError] = useState(false);

  const t = (value: Pair) => choose(value, lang);
  const tx = (zh: string, ja: string) => (lang === 'ja' ? ja : zh);
  const bi = (value: Pair) => <Bilingual value={value} lang={lang} />;

  const currentLesson = getLesson(lessonId);
  const activeView = view === 'lesson' ? (currentLesson?.group || 'tang') : view;
  const completed = study.completed.filter(id => lessons.some(l => l.id === id));

  // Browser storage and hash are external client-only sources. Hydrate the existing
  // local state once after SSR, without moving or resetting any saved data.
  /* eslint-disable react-hooks/set-state-in-effect -- Initial client storage/hash hydration. */
  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('cross-sea-lang');
      if (savedLang === 'zh' || savedLang === 'ja' || savedLang === 'bi') setLang(savedLang);
    } catch {}

    try {
      const savedNotes = JSON.parse(localStorage.getItem('cross-sea-notes-v1') || '{}');
      if (savedNotes && typeof savedNotes === 'object') {
        setNote(typeof savedNotes.note === 'string' ? savedNotes.note : '');
        setQuestion(typeof savedNotes.question === 'string' ? savedNotes.question : '');
      }
    } catch {
      setNoteError(true);
    }

    try {
      const savedStudy = JSON.parse(localStorage.getItem('cross-sea-learning-v2') || 'null');
      if (savedStudy && typeof savedStudy === 'object') {
        setStudy({
          completed: Array.isArray(savedStudy.completed)
            ? savedStudy.completed.filter((s: unknown) => typeof s === 'string')
            : [],
          saved: Array.isArray(savedStudy.saved)
            ? savedStudy.saved.filter((s: unknown) => typeof s === 'string')
            : [],
          answers:
            savedStudy.answers && typeof savedStudy.answers === 'object' && !Array.isArray(savedStudy.answers)
              ? Object.fromEntries(
                  Object.entries(savedStudy.answers).filter(
                    (entry): entry is [string, number] =>
                      typeof entry[1] === 'number' && Number.isInteger(entry[1]) && entry[1] >= 0 && entry[1] < 4,
                  ),
                )
              : {},
        });
      }
    } catch {
      setProgressError(true);
    }

    setLoaded(true);

    const route = () => {
      const [path, item, eventId] = window.location.hash.replace(/^#/, '').split('/');
      if (path === 'lesson' && getLesson(item)) {
        setLessonId(item);
        setView('lesson');
      } else if (path === 'poetry') {
        setPoemId(item || '');
        setView('poetry');
      } else if (path === 'timeline') {
        setView('timeline');
        setTimelineTrack(item === 'china' ? 'china' : 'exchange');
        setTimelineEvent(eventId || '');
      } else if (['tang', 'places', 'ming', 'desk'].includes(path)) {
        setView(path as View);
        if (path === 'places' && placeIds.includes(item)) setPlace(placeIds.indexOf(item));
      } else {
        setView('home');
      }
    };
    route();
    window.addEventListener('hashchange', route);
    return () => window.removeEventListener('hashchange', route);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    document.documentElement.lang = lang === 'ja' ? 'ja' : 'zh-CN';
  }, [lang]);

  useEffect(() => {
    const siteName = lang === 'ja' ? '海をわたる歴史' : '跨海的历史';
    let pageTitle = '';
    if (view === 'lesson' && currentLesson) {
      pageTitle = choose(currentLesson.title, lang);
    } else if (view === 'poetry') {
      const poem = poemById.get(poemId);
      pageTitle = poem ? `${poem.title} · ${lang === 'ja' ? '中国の詩詞' : '古诗词'}` : lang === 'ja' ? '中国の詩詞' : '古诗词选读';
    } else if (view === 'timeline') {
      const activeEvent = historicalEvents.find(item => item.id === timelineEvent);
      pageTitle = activeEvent
        ? choose(activeEvent.title, lang)
        : timelineTrack === 'china'
          ? (lang === 'ja' ? '中国史年表' : '中国历史时间线')
          : (lang === 'ja' ? '日中交流年表' : '中日交流时间线');
    } else if (view === 'tang') {
      pageTitle = lang === 'ja' ? '唐代の交流' : '唐代主线';
    } else if (view === 'places') {
      pageTitle = lang === 'ja' ? '史跡をめぐる' : '地标漫游';
    } else if (view === 'ming') {
      pageTitle = lang === 'ja' ? '明清の書斎' : '明清书房';
    } else if (view === 'desk') {
      pageTitle = lang === 'ja' ? 'ノート・出典' : '我的摘记与来源';
    }
    document.title = pageTitle ? `${pageTitle}｜${siteName}` : '跨海的历史｜海をわたる歴史';
  }, [view, lang, currentLesson, poemId, timelineTrack, timelineEvent]);

  useEffect(() => {
    function dismiss(e: PointerEvent) {
      for (const node of document.querySelectorAll<HTMLDetailsElement>('.site-header details[open], .compact-atlas-filter[open]')) {
        if (e.target instanceof Node && !node.contains(e.target)) node.open = false;
      }
    }
    function escape(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      const node = (document.activeElement as HTMLElement | null)?.closest<HTMLDetailsElement>('details[open]');
      if (node && (node.matches('.nav-group') || node.matches('.compact-atlas-filter'))) {
        node.open = false;
        node.querySelector('summary')?.focus();
        e.preventDefault();
      }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, []);

  function changeLang(value: Lang) {
    setLang(value);
    try {
      localStorage.setItem('cross-sea-lang', value);
    } catch {}
  }

  function updateStudy(next: StudyState) {
    setStudy(next);
    try {
      localStorage.setItem('cross-sea-learning-v2', JSON.stringify(next));
      setProgressError(false);
    } catch {
      setProgressError(true);
    }
  }

  function navigate(next: View, id?: string, scroll = true) {
    document.querySelectorAll('.site-header details[open]').forEach(node => node.removeAttribute('open'));
    setView(next);
    if (next === 'poetry') setPoemId(id || '');
    if (next === 'timeline') {
      const [track, eventId] = (id || 'exchange').split('/');
      setTimelineTrack(track === 'china' ? 'china' : 'exchange');
      setTimelineEvent(eventId || '');
    }
    if (next === 'lesson' && id) setLessonId(id);
    if (next === 'places' && id) setPlace(Math.max(0, placeIds.indexOf(id)));
    setGuide(false);
    setSearchOpen(false);
    const hash = next === 'home' ? '' : next + (id ? '/' + id : '');
    window.location.hash = hash;
    if (scroll) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function openLesson(id: string) {
    navigate('lesson', id);
  }

  function toggleComplete(id: string) {
    updateStudy({
      ...study,
      completed: study.completed.includes(id) ? study.completed.filter(v => v !== id) : [...study.completed, id],
    });
  }

  function toggleSaved(id: string) {
    updateStudy({
      ...study,
      saved: study.saved.includes(id) ? study.saved.filter(v => v !== id) : [...study.saved, id],
    });
  }

  function answerQuestion(id: string, value: number) {
    updateStudy({ ...study, answers: { ...study.answers, [id]: value } });
  }

  function carryQuestion(value: Pair) {
    const newQuestion = t(value);
    setQuestion(previous => (previous ? previous + '\n\n' + newQuestion : newQuestion));
    setNoteSaved(false);
    setDeskTab('notes');
    navigate('desk');
  }

  function saveNotebook() {
    try {
      localStorage.setItem('cross-sea-notes-v1', JSON.stringify({ note, question }));
      setNoteSaved(true);
      setNoteError(false);
    } catch {
      setNoteSaved(false);
      setNoteError(true);
    }
  }

  function exportNotebook() {
    const data = [
      '# 跨海的历史 / 海をわたる歴史',
      '',
      '## 我的理解 / 自分の理解',
      note,
      '',
      '## 还想知道 / 次に考えたい問い',
      question,
      '',
      '## 已读主题 / 読了したテーマ',
      ...completed.map(id => '- ' + (getLesson(id)?.title.zh || id) + ' / ' + (getLesson(id)?.title.ja || id)),
      '',
      '## 参考资料 / 参考資料',
      ...allSources.map(s => '- ' + s.title.zh + ' / ' + s.title.ja + ': ' + s.url),
    ].join('\n');
    const url = URL.createObjectURL(new Blob([data], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'cross-sea-history-notes.md';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className={'site view-' + view + ' ' + (lang === 'bi' ? 'dual' : '')}>
      <a
        href="#main-content"
        className="skip-link"
        onClick={e => {
          e.preventDefault();
          document.getElementById('main-content')?.focus();
          document.getElementById('main-content')?.scrollIntoView();
        }}
      >
        {tx('跳至内容', '本文へ')}
      </a>

      <header className="site-header">
        <div className="header-inner">
          <button className="brand" onClick={() => navigate('home')} aria-label={tx('返回首页', 'ホームへ')}>
            <span className="brand-seal">渡</span>
            <span>
              <strong>{tx('跨海的历史', '海をわたる歴史')}</strong>
            </span>
          </button>

          <nav aria-label={tx('主导航', 'メインナビゲーション')}>
            <button
              className={activeView === 'timeline' ? 'active' : ''}
              aria-current={activeView === 'timeline' ? 'page' : undefined}
              onClick={() => navigate('timeline')}
            >
              <History size={15} />
              {tx('时间线', '年表')}
            </button>

            <details className="nav-group" name="site-primary-nav">
              <summary className={activeView === 'tang' || activeView === 'ming' ? 'active' : ''}>
                <Compass size={15} />
                {tx('专题', 'テーマ')}
                <ChevronRight size={13} />
              </summary>
              <div className="nav-menu">
                {modules
                  .filter(m => m.id === 'tang' || m.id === 'ming')
                  .map(m => (
                    <button
                      key={m.id}
                      aria-current={activeView === m.id ? 'page' : undefined}
                      onClick={e => {
                        e.currentTarget.closest('details')?.removeAttribute('open');
                        navigate(m.id);
                      }}
                    >
                      {t(m.title)}
                    </button>
                  ))}
              </div>
            </details>

            <details className="nav-group" name="site-primary-nav">
              <summary className={activeView === 'places' ? 'active' : ''}>
                <MapPin size={15} />
                {tx('地理', '地理')}
                <ChevronRight size={13} />
              </summary>
              <div className="nav-menu">
                <button
                  onClick={e => {
                    e.currentTarget.closest('details')?.removeAttribute('open');
                    navigate('places');
                  }}
                >
                  {tx('地标漫游', '史跡をめぐる')}
                </button>
                <a href={cityAtlasPath(lang)}>{tx('城市探索', '都市探索')}</a>
              </div>
            </details>

            <button
              className={activeView === 'poetry' ? 'active' : ''}
              aria-current={activeView === 'poetry' ? 'page' : undefined}
              onClick={() => navigate('poetry')}
            >
              <BookOpen size={15} />
              {tx('古诗词', '中国の詩詞')}
            </button>
          </nav>

          <div className="header-tools">
            <button
              className="icon-button"
              onClick={() => navigate('desk')}
              aria-label={tx('摘记', 'ノート')}
              title={tx('摘记', 'ノート')}
              aria-current={activeView === 'desk' ? 'page' : undefined}
            >
              <Bookmark size={19} />
            </button>
            <button
              className="icon-button"
              onClick={() => setSearchOpen(true)}
              aria-label={tx('搜索学习主题', '学習テーマを検索')}
              title={tx('搜索学习主题', '学習テーマを検索')}
            >
              <Search size={19} />
            </button>
            <button
              className="icon-button guide-toggle"
              onClick={() => setGuide(true)}
              aria-label={tx('网站导览', 'サイトガイド')}
              title={tx('网站导览', 'サイトガイド')}
            >
              <Compass size={19} />
            </button>
            <div className="languages" aria-label={tx('阅读语言', '表示言語')}>
              {(['zh', 'ja', 'bi'] as Lang[]).map(l => (
                <button key={l} onClick={() => changeLang(l)} aria-pressed={lang === l}>
                  {l === 'zh' ? '中' : l === 'ja' ? '日本語' : '中 / 日'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        {view === 'home' && (
          <HomeHub
            lang={lang}
            onNavigate={navigate}
            onOpenEvent={id => {
              const item = historicalEvents.find(e => e.id === id);
              if (item) navigate('timeline', item.track + '/' + id);
            }}
          />
        )}

        {view === 'poetry' && (
          <Suspense fallback={<p className="route-loading content-width" role="status">{tx('正在打开…', '読み込み中…')}</p>}>
            <PoetryShelf lang={lang} poemId={poemId} />
          </Suspense>
        )}

        {view === 'timeline' && (
          <Suspense fallback={<p className="route-loading content-width" role="status">{tx('正在打开…', '読み込み中…')}</p>}>
            <TimelineExplorer
              onLanguageChange={changeLang}
              lang={lang}
              track={timelineTrack}
              initialEventId={timelineEvent}
              onTrackChange={(track, eventId) => navigate('timeline', track + (eventId ? '/' + eventId : ''), false)}
              onSelectEvent={eventId => navigate('timeline', timelineTrack + '/' + eventId, false)}
              onOpenLesson={openLesson}
              onQuestion={carryQuestion}
              onImageOpen={setImageId}
            />
          </Suspense>
        )}

        {view === 'tang' && (
          <TangView
            lang={lang}
            study={study}
            eventIndex={event}
            onSelectTimelineIndex={setEvent}
            onOpenLesson={openLesson}
            onOpenPoetry={id => navigate('poetry', id)}
            onOpenTimeline={target => navigate('timeline', target)}
            onCarryQuestion={carryQuestion}
          />
        )}

        {view === 'places' && (
          <PlacesView
            lang={lang}
            study={study}
            placeIndex={place}
            onSelectPlace={id => navigate('places', id, false)}
            onOpenLesson={openLesson}
            onCarryQuestion={carryQuestion}
            onImageOpen={setImageId}
          />
        )}

        {view === 'ming' && (
          <MingView
            lang={lang}
            study={study}
            onOpenLesson={openLesson}
            onOpenTimeline={target => navigate('timeline', target)}
            onCarryQuestion={carryQuestion}
            onImageOpen={setImageId}
          />
        )}

        {view === 'lesson' && currentLesson && (
          <LessonView
            lesson={currentLesson}
            lang={lang}
            study={study}
            loaded={loaded}
            progressError={progressError}
            onBack={group => navigate(group)}
            onOpenLesson={openLesson}
            onOpenTimelineEvent={(track, eventId) => navigate('timeline', track + '/' + eventId)}
            onToggleSaved={toggleSaved}
            onToggleComplete={toggleComplete}
            onAnswerQuestion={answerQuestion}
            onCarryQuestion={carryQuestion}
            onImageOpen={setImageId}
          />
        )}

        {view === 'desk' && (
          <StudyDesk
            lang={lang}
            deskTab={deskTab}
            onChangeTab={setDeskTab}
            study={study}
            loaded={loaded}
            note={note}
            question={question}
            noteSaved={noteSaved}
            noteError={noteError}
            allSources={allSources}
            onChangeNote={value => {
              setNote(value);
              setNoteSaved(false);
            }}
            onChangeQuestion={value => {
              setQuestion(value);
              setNoteSaved(false);
            }}
            onSaveNotebook={saveNotebook}
            onExportNotebook={exportNotebook}
            onAnswerQuestion={answerQuestion}
            onOpenLesson={openLesson}
            onExploreTang={() => navigate('tang')}
            onImageOpen={setImageId}
          />
        )}
      </main>

      <footer className="site-footer content-width">
        <div>
          <strong>{tx('跨海的历史', '海をわたる歴史')}</strong>
          <span>{tx('从熟悉的地方，走进有依据的历史。', '身近な場所から、史料のある歴史へ。')}</span>
        </div>
        <div>
          <button onClick={() => setGuide(true)}>{tx('网站导览', 'サイトガイド')}</button>
          <button
            onClick={() => {
              setDeskTab('sources');
              navigate('desk');
            }}
          >
            {tx('来源与图像许可', '出典と画像の利用条件')}
          </button>
          <span className="edition-label">{tx('学习版 · 08', '学習版・08')}</span>
        </div>
      </footer>

      {guide && (
        <Dialog title={tx('选择一条适合今天的学习路径', '今日の学びの道筋を選ぶ')} onClose={() => setGuide(false)} className="guide-dialog">
          <p>{bi(p('唐代交流是主线，明清书房可以独立进入。地标提供观察入口，摘记保存你的问题与理解。', '唐代の交流が主線です。明清の書斎には直接入れます。史跡から観察し、ノートに問いと考えを残しましょう。'))}</p>
          <div className="guide-paths">
            <button onClick={() => openLesson('tang-kukai-network')}>
              <span>01 · {tx('第一次来', '初めての方へ')}</span>
              <h3>{tx('从青龙寺的一次求学开始', '青龍寺での学びから')}</h3>
              <p>{tx('空海短课 → 京都地标 → 记录一个问题', '空海のレッスン → 京都の史跡 → 問いを残す')}</p>
              <ArrowRight size={19} />
            </button>
            <button onClick={() => openLesson('tang-capital-grids')}>
              <span>02 · {tx('喜欢比较', '比べて考える')}</span>
              <h3>{tx('长安与平安京，哪里相似？', '長安と平安京、どこが似ている？')}</h3>
              <p>{tx('读短课 → 操作条坊示意 → 查阅城市资料', 'レッスン → 都市の模式図 → 出典を読む')}</p>
              <ArrowRight size={19} />
            </button>
            <button onClick={() => openLesson('qing-city-scroll')}>
              <span>03 · {tx('明清课程伴读', '明清の授業とともに')}</span>
              <h3>{tx('从一幅画卷走进明清', '一枚の絵巻から明清へ')}</h3>
              <p>{tx('观察长卷 → 区分画面与推断 → 继续制度或贸易专题', '絵巻を観察 → 表現と推論を区別 → 制度や交易へ')}</p>
              <ArrowRight size={19} />
            </button>
          </div>
          <div className="guide-modules">
            {modules.map(m => (
              <button key={m.id} onClick={() => navigate(m.id)}>
                <m.icon size={18} />
                {t(m.title)}
                <ArrowUpRight size={14} />
              </button>
            ))}
          </div>
        </Dialog>
      )}

      {searchOpen && (
        <GlobalSearchDialog
          lang={lang}
          query={query}
          onQueryChange={setQuery}
          onClose={() => setSearchOpen(false)}
          onOpenLesson={openLesson}
          onOpenTimelineEvent={(track, eventId) => navigate('timeline', track + '/' + eventId)}
          onOpenPoem={id => navigate('poetry', id)}
        />
      )}

      {imageId && (
        <ImageViewer
          images={assets}
          selected={imageId}
          lang={lang}
          onChange={setImageId}
          onClose={() => setImageId(null)}
        />
      )}
    </div>
  );
}
