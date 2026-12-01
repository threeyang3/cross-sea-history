"use client";

import { ArrowUpRight, Search, X } from 'lucide-react';
import type { Lang, Pair } from './content-types';
import { lessons } from './content';
import { choose, Dialog } from './learning-ui';
import { historicalEvents } from './timeline-data';
import { searchPoems } from './poetry/data';

export function GlobalSearchDialog({
  lang,
  query,
  onQueryChange,
  onClose,
  onOpenLesson,
  onOpenTimelineEvent,
  onOpenPoem,
}: {
  lang: Lang;
  query: string;
  onQueryChange: (value: string) => void;
  onClose: () => void;
  onOpenLesson: (id: string) => void;
  onOpenTimelineEvent: (track: string, eventId: string) => void;
  onOpenPoem: (poemId: string) => void;
}) {
  const t = (value: Pair) => choose(value, lang);
  const tx = (zh: string, ja: string) => (lang === 'ja' ? ja : zh);
  const trimmed = query.trim();
  const needle = trimmed.toLocaleLowerCase();

  const lessonResults = lessons.filter(l =>
    (l.title.zh + l.title.ja + l.intro.zh + l.intro.ja + l.sections.map(s => s.body.zh + s.body.ja).join(''))
      .toLocaleLowerCase()
      .includes(needle),
  );
  const historyResults = trimmed
    ? historicalEvents.filter(event =>
        (event.title.zh + event.title.ja + event.date.zh + event.date.ja + event.summary.zh + event.summary.ja)
          .toLocaleLowerCase()
          .includes(needle),
      )
    : [];
  const poetryResults = trimmed ? searchPoems(trimmed) : [];
  const totalCount = lessonResults.length + historyResults.length + poetryResults.length;

  return (
    <Dialog title={tx('你想先了解什么？', '何から知りたいですか？')} onClose={onClose} className="search-dialog">
      <label className="search-field">
        <Search size={19} />
        <input
          autoFocus
          value={query}
          onChange={e => onQueryChange(e.target.value)}
          placeholder={tx('试试：空海、京都、李白、春望…', '例：空海、京都、李白、春望…')}
          aria-label={tx('搜索主题', 'テーマを検索')}
        />
        {query && (
          <button type="button" onClick={() => onQueryChange('')} aria-label={tx('清空搜索', '検索を消去')}>
            <X size={16} />
          </button>
        )}
      </label>

      <div className="search-summary" role="status">
        <span>
          {trimmed
            ? tx(`找到 ${totalCount} 条相关内容`, `${totalCount} 件見つかりました`)
            : tx(`全部 ${lessonResults.length} 节学习短课（输入关键词可同时检索时间线与古诗词）`, `全 ${lessonResults.length} レッスン（キーワード入力で年表・詩詞も検索）`)}
        </span>
      </div>

      <div className="search-results">
        {lessonResults.length > 0 && (
          <section className="search-group">
            <div className="search-group-heading">
              <span>{tx('学习短课', '学習レッスン')}</span>
              <span>{lessonResults.length}</span>
            </div>
            {lessonResults.map(lesson => (
              <button key={lesson.id} onClick={() => onOpenLesson(lesson.id)}>
                <span className="small-label">
                  {lesson.group === 'tang' ? tx('唐代主线', '唐代の交流') : tx('明清书房', '明清の書斎')}
                </span>
                <strong>{t(lesson.title)}</strong>
                <p>{t(lesson.intro)}</p>
                <ArrowUpRight size={18} />
              </button>
            ))}
          </section>
        )}

        {historyResults.length > 0 && (
          <section className="search-group">
            <div className="search-group-heading">
              <span>{tx('历史时间线事件', '歴史年表の出来事')}</span>
              <span>{historyResults.length}</span>
            </div>
            {historyResults.map(event => (
              <button key={event.id} onClick={() => onOpenTimelineEvent(event.track, event.id)}>
                <span className="small-label">
                  {event.track === 'exchange' ? tx('中日交流时间线', '日中交流年表') : tx('中国历史时间线', '中国史年表')} · {t(event.date)}
                </span>
                <strong>{t(event.title)}</strong>
                <p>{t(event.summary)}</p>
                <ArrowUpRight size={18} />
              </button>
            ))}
          </section>
        )}

        {poetryResults.length > 0 && (
          <section className="search-group">
            <div className="search-group-heading">
              <span>{tx('古诗词选读', '中国の詩詞')}</span>
              <span>{poetryResults.length}</span>
            </div>
            {poetryResults.map(poem => (
              <button key={poem.id} onClick={() => onOpenPoem(poem.id)}>
                <span className="small-label">
                  {tx('古诗词', '中国の詩詞')} · {lang === 'ja' ? poem.authorJa : poem.author}
                </span>
                <strong lang="zh-CN">{poem.title}</strong>
                <p>{t(poem.commentary)}</p>
                <ArrowUpRight size={18} />
              </button>
            ))}
          </section>
        )}

        {totalCount === 0 && (
          <p className="empty-state">
            {tx('暂未找到这个主题，试试更短的关键词。', '見つかりませんでした。短いキーワードで試してみてください。')}
          </p>
        )}
      </div>
    </Dialog>
  );
}
