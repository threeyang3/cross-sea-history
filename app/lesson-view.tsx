"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Bookmark, Check, CheckCircle2, ChevronRight, Clock3, Eye, NotebookPen } from 'lucide-react';
import type { Lang, Lesson, Pair, StudyState } from './content-types';
import { pair as p } from './content-types';
import { assets, getAsset, lessons } from './content';
import { Bilingual, choose, Credit, Photo, QuestionCard, SourceLinks } from './learning-ui';
import { CityLab, LayersLab, PaintingLab, TradeLab } from './visual-labs';
import { VoyageLab } from './voyage-lab';
import { ReadingShelf } from './reading-shelf';
import { historicalEvents } from './timeline-data';

const paintings = assets.filter(a => a.id.startsWith('qingming-scroll'));

export function LessonCard({
  lesson,
  lang,
  study,
  onOpen,
}: {
  lesson: Lesson;
  lang: Lang;
  study: StudyState;
  onOpen: (id: string) => void;
}) {
  const photo = getAsset(lesson.imageIds[0]);
  const done = study.completed.includes(lesson.id);

  return (
    <article className="lesson-card">
      <button className="lesson-image" onClick={() => onOpen(lesson.id)} aria-label={choose(lesson.title, lang)}>
        {photo && (
          <img
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={choose(photo.alt, lang)}
            loading="lazy"
          />
        )}
        <span className="lesson-category">
          {lesson.group === 'tang'
            ? (lang === 'ja' ? '唐代の交流' : '唐代交流')
            : (lang === 'ja' ? '明清の書斎' : '明清书房')}
        </span>
        {done && (
          <span className="complete-badge">
            <Check size={14} />
            {lang === 'ja' ? '読了' : '已读'}
          </span>
        )}
      </button>
      <div className="lesson-card-body">
        <div className="lesson-meta">
          <Clock3 size={13} />
          {lang === 'ja' ? `目安 ${lesson.minutes}分` : `约 ${lesson.minutes} 分钟`}
          <span>·</span>
          {lesson.questions.length}
          {lang === 'ja' ? '問の確認' : '道思考题'}
          {study.saved.includes(lesson.id) && <Bookmark size={13} fill="currentColor" />}
        </div>
        <button className="lesson-title" onClick={() => onOpen(lesson.id)}>
          <h3>{choose(lesson.title, lang)}</h3>
          <ArrowUpRight size={18} />
        </button>
        <p>{choose(lesson.intro, lang)}</p>
        {photo && <Credit asset={photo} lang={lang} />}
      </div>
    </article>
  );
}

export function LessonView({
  lesson,
  lang,
  study,
  loaded,
  progressError,
  onBack,
  onOpenLesson,
  onOpenTimelineEvent,
  onToggleSaved,
  onToggleComplete,
  onAnswerQuestion,
  onCarryQuestion,
  onImageOpen,
}: {
  lesson: Lesson;
  lang: Lang;
  study: StudyState;
  loaded: boolean;
  progressError: boolean;
  onBack: (group: 'tang' | 'ming') => void;
  onOpenLesson: (id: string) => void;
  onOpenTimelineEvent: (track: string, eventId: string) => void;
  onToggleSaved: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onAnswerQuestion: (id: string, value: number) => void;
  onCarryQuestion: (value: Pair) => void;
  onImageOpen: (id: string) => void;
}) {
  const t = (value: Pair) => choose(value, lang);
  const tx = (zh: string, ja: string) => (lang === 'ja' ? ja : zh);
  const bi = (value: Pair) => <Bilingual value={value} lang={lang} />;
  const nextLesson = lessons[lessons.findIndex(l => l.id === lesson.id) + 1];

  return (
    <section className="page-section content-width lesson-page">
      <div className="breadcrumb">
        <button onClick={() => onBack(lesson.group)}>
          <ArrowLeft size={14} />
          {lesson.group === 'tang' ? tx('唐代主线', '唐代の交流') : tx('明清书房', '明清の書斎')}
        </button>
        <ChevronRight size={13} />
        <span>{t(lesson.title)}</span>
      </div>

      <div className="lesson-heading">
        <div>
          <span className="eyebrow">
            {lesson.group === 'tang' ? 'TANG CONNECTIONS' : 'MING–QING STUDIES'} · {tx(`约 ${lesson.minutes} 分钟`, `目安 ${lesson.minutes}分`)}
          </span>
          <h1>{bi(lesson.title)}</h1>
          <p>{bi(lesson.intro)}</p>
          <div className="lesson-actions">
            <button
              className={'button ' + (study.saved.includes(lesson.id) ? 'saved' : 'secondary')}
              onClick={() => onToggleSaved(lesson.id)}
              disabled={!loaded}
            >
              <Bookmark size={16} fill={study.saved.includes(lesson.id) ? 'currentColor' : 'none'} />
              {study.saved.includes(lesson.id) ? tx('已加入待读', 'あとで読むに追加済み') : tx('加入待读', 'あとで読む')}
            </button>
            <button
              className={'button ' + (study.completed.includes(lesson.id) ? 'saved' : 'secondary')}
              onClick={() => onToggleComplete(lesson.id)}
              disabled={!loaded}
            >
              <CheckCircle2 size={16} />
              {study.completed.includes(lesson.id) ? tx('已读 · 可撤销', '読了・取り消す') : tx('标记已读', '読了にする')}
            </button>
          </div>
        </div>
        <Photo asset={getAsset(lesson.imageIds[0])} lang={lang} onOpen={onImageOpen} priority />
      </div>

      <div className="lesson-layout">
        <aside className="lesson-outline">
          <strong>{tx('这一课，学什么', 'このレッスンで学ぶこと')}</strong>
          <ol>
            {lesson.objectives.map((objective, i) => (
              <li key={i}>{bi(objective)}</li>
            ))}
          </ol>
          <div className="outline-links">
            {lesson.sections.map((section, i) => (
              <button
                key={i}
                onClick={() => document.getElementById(`lesson-part-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              >
                <span>0{i + 1}</span>
                {t(section.heading)}
              </button>
            ))}
            <button onClick={() => document.getElementById('lesson-quiz')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
              <span>✦</span>
              {tx('材料思考题', '資料を読んで考える')}
            </button>
          </div>
          <div className="outline-note">
            <Eye size={20} />
            <p>{tx('先观察，再阅读。图片可以点开放大，并查看来源与许可。', 'まず観察してから読もう。画像は拡大して出典と利用条件を確認できます。')}</p>
          </div>
        </aside>

        <div className="lesson-body">
          {lesson.sections.map((section, i) => (
            <div key={i}>
              <section className="lesson-text" id={`lesson-part-${i}`}>
                <span className="section-number">0{i + 1}</span>
                <h2>{bi(section.heading)}</h2>
                <p>{bi(section.body)}</p>
                <SourceLinks ids={section.sourceIds} lang={lang} />
              </section>
              {i === 0 && (
                <div className="in-lesson-photo">
                  {lesson.imageIds[1] && <Photo asset={getAsset(lesson.imageIds[1])} lang={lang} onOpen={onImageOpen} />}
                  <div className="observation-prompt">
                    <Eye size={19} />
                    <p>{bi(lesson.observation)}</p>
                  </div>
                </div>
              )}
            </div>
          ))}

          <div className="keywords-box">
            <h3>{tx('带走三个关键词', '覚えておきたい三つの言葉')}</h3>
            <div>
              {lesson.terms.map(term => (
                <details key={term.id}>
                  <summary>
                    <span>
                      {lang === 'ja' ? (
                        <ruby>
                          {term.word.ja}
                          <rt>{term.reading}</rt>
                        </ruby>
                      ) : (
                        term.word.zh
                      )}
                    </span>
                    <small>{lang === 'ja' ? term.word.zh : term.word.ja + ' · ' + term.reading}</small>
                  </summary>
                  <p>{bi(term.definition)}</p>
                  <SourceLinks ids={term.sourceIds} lang={lang} />
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>

      {lesson.lab === 'network' && <VoyageLab lang={lang} onQuestion={onCarryQuestion} />}
      {lesson.lab === 'cities' && <CityLab lang={lang} onQuestion={onCarryQuestion} />}
      {lesson.lab === 'layers' && <LayersLab lang={lang} images={assets} onOpen={onImageOpen} />}
      {lesson.lab === 'painting' && <PaintingLab lang={lang} images={paintings} onOpen={onImageOpen} onQuestion={onCarryQuestion} />}
      {lesson.lab === 'trade' && <TradeLab lang={lang} onQuestion={onCarryQuestion} />}

      <ReadingShelf
        lang={lang}
        ids={historicalEvents.filter(event => event.lessonId === lesson.id).map(event => event.id)}
        title={p('继续读：事件背后的机制', '続けて読む：出来事を支える仕組み')}
        description={p('将这一课放回具体年代，展开更完整的正文与材料辨析。', 'レッスンを具体的な年代に置き、詳しい本文と史料の検討へ進みます。')}
        onOpen={event => onOpenTimelineEvent(event.track, event.id)}
      />

      <section id="lesson-quiz" className="lesson-quiz">
        <div className="section-heading">
          <div>
            <h2>{tx('用材料，检验自己的理解', '資料で、自分の理解を確かめる')}</h2>
          </div>
          <span className="small-label">
            {lesson.questions.filter(q => study.answers[q.id] === q.answer).length} / {lesson.questions.length} {tx('已答对', '正解')}
          </span>
        </div>
        <div className="quiz-grid">
          {lesson.questions.map((q, i) => (
            <QuestionCard
              key={q.id}
              question={q}
              number={i + 1}
              lang={lang}
              answer={study.answers[q.id]}
              onAnswer={onAnswerQuestion}
            />
          ))}
        </div>
      </section>

      <div className="reflection-box">
        <h3>{bi(lesson.reflection)}</h3>
        <button className="button primary" onClick={() => onCarryQuestion(lesson.reflection)}>
          <NotebookPen size={16} />
          {tx('写下我的理解', '自分の考えを書く')}
        </button>
      </div>

      <div className="lesson-bottom">
        <button
          className={'button ' + (study.completed.includes(lesson.id) ? 'saved' : 'primary')}
          onClick={() => onToggleComplete(lesson.id)}
          disabled={!loaded}
        >
          <CheckCircle2 size={17} />
          {study.completed.includes(lesson.id) ? tx('已读 · 可撤销', '読了・取り消す') : tx('完成阅读，留下足迹', '読了して、足跡を残す')}
        </button>
        {nextLesson && (
          <button className="text-button" onClick={() => onOpenLesson(nextLesson.id)}>
            {tx('下一个主题', '次のテーマ')}
            <ArrowRight size={17} />
          </button>
        )}
      </div>

      {progressError && (
        <p className="inline-error" role="status">
          {tx('当前浏览器未能保存学习足迹；本页仍可继续阅读。', 'このブラウザーでは学習記録を保存できませんでした。閲覧は続けられます。')}
        </p>
      )}
    </section>
  );
}
