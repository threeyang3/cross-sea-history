"use client";

import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Bookmark, Check, CheckCircle2, Download, Languages, LibraryBig, NotebookPen, RotateCcw, Search } from 'lucide-react';
import type { Lang, Pair, Source, StudyState } from './content-types';
import { pair as p } from './content-types';
import { assets, getLesson, lessons, terms } from './content';
import { Bilingual, choose, Photo, QuestionCard, SourceLinks } from './learning-ui';
import { MuseumFigure, museumAssets } from './museum-images';

export type DeskTab = 'notes' | 'review' | 'glossary' | 'sources';

const allQuestions = lessons.flatMap(lesson => lesson.questions.map(question => ({ lesson, question })));

export function StudyDesk({
  lang,
  deskTab,
  onChangeTab,
  study,
  loaded,
  note,
  question,
  noteSaved,
  noteError,
  allSources,
  onChangeNote,
  onChangeQuestion,
  onSaveNotebook,
  onExportNotebook,
  onAnswerQuestion,
  onOpenLesson,
  onExploreTang,
  onImageOpen,
}: {
  lang: Lang;
  deskTab: DeskTab;
  onChangeTab: (tab: DeskTab) => void;
  study: StudyState;
  loaded: boolean;
  note: string;
  question: string;
  noteSaved: boolean;
  noteError: boolean;
  allSources: Source[];
  onChangeNote: (value: string) => void;
  onChangeQuestion: (value: string) => void;
  onSaveNotebook: () => void;
  onExportNotebook: () => void;
  onAnswerQuestion: (id: string, value: number) => void;
  onOpenLesson: (id: string) => void;
  onExploreTang: () => void;
  onImageOpen: (id: string) => void;
}) {
  const [reviewMode, setReviewMode] = useState<'all' | 'wrong'>('all');
  const [sourceQuery, setSourceQuery] = useState('');
  const [termQuery, setTermQuery] = useState('');

  const t = (value: Pair) => choose(value, lang);
  const tx = (zh: string, ja: string) => (lang === 'ja' ? ja : zh);
  const bi = (value: Pair) => <Bilingual value={value} lang={lang} />;

  const completed = study.completed.filter(id => lessons.some(l => l.id === id));
  const attempted = allQuestions.filter(({ question: q }) => study.answers[q.id] !== undefined);
  const wrong = attempted.filter(({ question: q }) => study.answers[q.id] !== q.answer);

  const normalizedTermQuery = termQuery.trim().toLocaleLowerCase();
  const filteredTerms = terms.filter(term =>
    (term.word.zh + term.word.ja + term.reading).toLocaleLowerCase().includes(normalizedTermQuery),
  );

  const normalizedSourceQuery = sourceQuery.trim().toLocaleLowerCase();
  const filteredSources = allSources.filter(source =>
    (source.title.zh + source.title.ja + source.claim.zh + source.claim.ja)
      .toLocaleLowerCase()
      .includes(normalizedSourceQuery),
  );

  const tabs = [
    { id: 'notes' as const, zh: '我的摘记', ja: '自分のノート', icon: NotebookPen },
    { id: 'review' as const, zh: '练习与回顾', ja: '問題と振り返り', icon: RotateCcw },
    { id: 'glossary' as const, zh: '双语术语', ja: '二言語の用語', icon: Languages },
    { id: 'sources' as const, zh: '来源与图像', ja: '出典と画像', icon: LibraryBig },
  ];

  return (
    <section className="page-section content-width desk-page">
      <div className="page-heading">
        <h1>{bi(p('让每一点理解，都有来处。', '一つひとつの理解に、根拠を。'))}</h1>
        <p>{bi(p('把读过的主题、需要再想的问题和自己的摘记放在一起。也可以在这里查找术语与参考资料。', '読んだテーマ、考え直したい問い、自分のノートを一か所に。用語と参考資料もここで確かめられます。'))}</p>
      </div>

      <div className="desk-tabs">
        {tabs.map(tab => (
          <button key={tab.id} aria-pressed={deskTab === tab.id} onClick={() => onChangeTab(tab.id)}>
            <tab.icon size={17} />
            {tx(tab.zh, tab.ja)}
          </button>
        ))}
      </div>

      {deskTab === 'notes' && (
        <>
          <div className="study-stats">
            <div>
              <strong>{completed.length}<small> / {lessons.length}</small></strong>
              <span>{tx('个主题已读', 'テーマを読了')}</span>
            </div>
            <div>
              <strong>{study.saved.filter(id => getLesson(id)).length}</strong>
              <span>{tx('个主题待读', 'あとで読むテーマ')}</span>
            </div>
            <div>
              <strong>{attempted.length}<small> / {allQuestions.length}</small></strong>
              <span>{tx('道题已尝试', '問に取り組んだ')}</span>
            </div>
            <div>
              <strong>{wrong.length}</strong>
              <span>{tx('道题值得再想', '問を考え直そう')}</span>
            </div>
          </div>

          <div className="desk-grid">
            <article className="note-card">
              <h2>{tx('留下一点自己的理解', '自分の言葉を少し残す')}</h2>
              <label htmlFor="understanding">{tx('我的理解与依据', '自分の理解と根拠')}</label>
              <textarea
                id="understanding"
                value={note}
                onChange={e => onChangeNote(e.target.value)}
                placeholder={tx('我目前认为……\n我依据的材料是……\n还不能确定的是……', '今はこう考える……\n根拠となる資料は……\nまだ確かでないのは……')}
              />
              <label htmlFor="question">{tx('还想知道', '次に考えたい問い')}</label>
              <textarea
                id="question"
                value={question}
                onChange={e => onChangeQuestion(e.target.value)}
                placeholder={tx('从主题页带来的问题会出现在这里，也可以自己补充。', 'テーマから持ってきた問いがここに入ります。自分で書き足すこともできます。')}
              />
              <div className="note-actions">
                <button className="button primary" onClick={onSaveNotebook} disabled={!loaded}>
                  {noteSaved ? <Check size={17} /> : <NotebookPen size={17} />}
                  {noteSaved ? tx('已保存', '保存しました') : tx('保存摘记', 'ノートを保存')}
                </button>
                <button className="button secondary" onClick={onExportNotebook}>
                  <Download size={17} />
                  {tx('导出 Markdown', 'Markdownで書き出す')}
                </button>
              </div>
              <p className={'storage-note ' + (noteError ? 'inline-error' : '')} role="status">
                {noteError
                  ? tx('未能读取或保存浏览器中的摘记。请先导出当前内容，避免丢失。', 'ノートをブラウザーから読み込むか保存する際に問題がありました。現在の内容を書き出して保管してください。')
                  : tx('摘记与学习足迹仅保存在当前浏览器，不会跨设备同步。重要记录请导出保存。', 'ノートと学習記録はこのブラウザーに保存され、端末間では同期されません。大切な記録は書き出してください。')}
              </p>
            </article>

            <aside className="reading-list">
              <h2>{tx('我的待读主题', 'あとで読むテーマ')}</h2>
              {study.saved.filter(id => getLesson(id)).length ? (
                study.saved.map(id => {
                  const lesson = getLesson(id);
                  return lesson ? (
                    <button key={id} onClick={() => onOpenLesson(id)}>
                      <span>{t(lesson.title)}</span>
                      <ArrowRight size={16} />
                    </button>
                  ) : null;
                })
              ) : (
                <div className="empty-note">
                  <Bookmark size={25} />
                  <p>{tx('在主题页点击“加入待读”，把想继续了解的内容留在这里。', 'テーマのページで「あとで読む」を押すと、気になる内容をここに残せます。')}</p>
                  <button className="text-button" onClick={onExploreTang}>
                    {tx('去寻找一个主题', 'テーマを探す')}
                    <ArrowRight size={16} />
                  </button>
                </div>
              )}
              <div className="notebook-method">
                <h3>{tx('一条有用的摘记', '役立つノートの形')}</h3>
                <p>{tx('观察：材料具体呈现了什么？\n解释：我据此怎样理解？\n边界：哪些部分还需要查证？', '観察：資料には具体的に何がある？\n解釈：そこからどう考えた？\n限界：どこをさらに確かめたい？')}</p>
              </div>
            </aside>
          </div>

          {completed.length > 0 && (
            <div className="completed-list">
              <h3>{tx('已经走过的主题', '読んだテーマ')}</h3>
              {completed.map(id => (
                <button key={id} onClick={() => onOpenLesson(id)}>
                  <CheckCircle2 size={15} />
                  {t(getLesson(id)!.title)}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {deskTab === 'review' && (
        <>
          <div className="review-bar">
            <div>
              <h2>{tx('把答案带回证据', '答えを、証拠に結び直す')}</h2>
              <p>{tx('每次选择后都能看到解释和出处，可以重新选择。', '選択すると解説と出典を確認できます。答えは選び直せます。')}</p>
            </div>
            <div className="segmented">
              <button aria-pressed={reviewMode === 'all'} onClick={() => setReviewMode('all')}>
                {tx('全部练习', 'すべての問題')} {allQuestions.length}
              </button>
              <button aria-pressed={reviewMode === 'wrong'} onClick={() => setReviewMode('wrong')}>
                {tx('再想一想', '考え直す')} {wrong.length}
              </button>
            </div>
          </div>

          {reviewMode === 'wrong' && !wrong.length ? (
            <div className="empty-state">
              <CheckCircle2 size={32} />
              <h3>{tx('目前没有需要重看的作答', '今は見直す回答がありません')}</h3>
              <p>{tx('可以切换到全部练习，继续检验理解。', 'すべての問題に切り替えて、理解を確かめてみましょう。')}</p>
            </div>
          ) : (
            <div className="quiz-grid">
              {(reviewMode === 'wrong' ? wrong : allQuestions).map(({ lesson, question: q }, i) => (
                <div key={q.id}>
                  <button className="quiz-course-link" onClick={() => onOpenLesson(lesson.id)}>
                    {t(lesson.title)}
                    <ArrowUpRight size={14} />
                  </button>
                  <QuestionCard
                    question={q}
                    number={i + 1}
                    lang={lang}
                    answer={study.answers[q.id]}
                    onAnswer={onAnswerQuestion}
                  />
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {deskTab === 'glossary' && (
        <>
          <div className="catalog-heading">
            <div>
              <h2>{tx('词语相近，含义需要核对。', '似た言葉も、意味を確かめる。')}</h2>
              <p>{tx('按中文、日文或读音检索。点击词条，展开本课中的含义与依据。', '中国語・日本語・読み方で検索できます。用語を開くと、このサイトでの意味と出典を確認できます。')}</p>
            </div>
            <label className="search-field">
              <Search size={18} />
              <input
                value={termQuery}
                onChange={e => setTermQuery(e.target.value)}
                placeholder={tx('搜索术语，例如：唐船', '用語を検索、例：唐船')}
                aria-label={tx('搜索双语术语', '二言語の用語を検索')}
              />
            </label>
          </div>
          <div className="glossary-grid">
            {filteredTerms.map(term => (
              <details className="glossary-card" key={term.id}>
                <summary>
                  <span>{term.word.zh}</span>
                  <ruby lang="ja">
                    {term.word.ja}
                    <rt>{term.reading}</rt>
                  </ruby>
                </summary>
                <p>{bi(term.definition)}</p>
                <SourceLinks ids={term.sourceIds} lang={lang} />
              </details>
            ))}
          </div>
          {filteredTerms.length === 0 && (
            <p className="empty-state">{tx('暂未找到这个词，可以尝试更短的关键词。', '見つかりませんでした。短い語でも検索してみてください。')}</p>
          )}
        </>
      )}

      {deskTab === 'sources' && (
        <>
          <div className="catalog-heading">
            <div>
              <h2>{tx('来源与延伸阅读', '出典と、次の読書へ')}</h2>
              <p>{tx('每个条目说明它支持哪一类内容。机构介绍与馆藏记录的性质也有所不同。', '各出典がどの内容を支えるかを示します。機関の解説と所蔵品の記録は、性質も異なります。')}</p>
            </div>
            <label className="search-field">
              <Search size={18} />
              <input
                value={sourceQuery}
                onChange={e => setSourceQuery(e.target.value)}
                placeholder={tx('按机构、主题查找', '機関名・テーマで検索')}
                aria-label={tx('查找参考来源', '参考資料を検索')}
              />
            </label>
          </div>
          <div className="source-list">
            {filteredSources.map((source, i) => (
              <article key={source.id}>
                <span className="source-index">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    <strong>{t(source.title)}</strong>
                    <ArrowUpRight size={15} />
                  </a>
                  <p>{bi(source.claim)}</p>
                  <span className="source-kind">{t(source.kind)}</span>
                </div>
              </article>
            ))}
          </div>
          {filteredSources.length === 0 && (
            <p className="empty-state">{tx('没有找到匹配的来源。', '該当する出典はありません。')}</p>
          )}

          <section className="image-catalog">
            <div className="section-heading">
              <div>
                <h2>{tx('图像资料室', '画像資料室')}</h2>
              </div>
              <span className="small-label">
                {assets.length + museumAssets.length} {tx('幅图像', '点の画像')}
              </span>
            </div>
            <p className="sources-intro">
              {tx(
                '现代实景、古代器物、后世画像与画卷分开标注。本站本地图像可放大，博物馆开放藏品可进入原馆藏页面；均保留作者、来源与许可。示意图由本站绘制，具体用途在图旁说明。',
                '現代の写真、古代の器物、後世の肖像、絵巻を区別して示します。サイト内の画像は拡大でき、公開所蔵品は美術館の作品ページを開けます。作者・出典・利用条件も確認できます。模式図は当サイト制作で、用途を図のそばに記しています。',
              )}
            </p>
            <div className="image-catalog-grid">
              {assets.map(asset => (
                <Photo key={asset.id} asset={asset} lang={lang} onOpen={onImageOpen} />
              ))}
            </div>
            <h3 className="museum-gallery-heading">{tx('博物馆开放藏品', '美術館の公開資料')}</h3>
            <div className="museum-gallery-grid">
              {museumAssets.map(asset => (
                <MuseumFigure key={asset.id} asset={asset} lang={lang} />
              ))}
            </div>
          </section>
        </>
      )}
    </section>
  );
}
