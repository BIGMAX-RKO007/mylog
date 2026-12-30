import { FC } from 'hono/jsx';
import { DocumentMetadata, ParsedDocument } from '../../../services/document-service';

interface FileViewerProps {
  metadata: DocumentMetadata;
  parsed: ParsedDocument;
  isOwner: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const FileViewer: FC<FileViewerProps> = ({ metadata, parsed, isOwner }) => {
  return (
    <div id="file-viewer-content" class="reader-view-container">
      <div class="reader-back-bar">
        <a href="/" class="btn btn-sm">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span>返回大厅网格</span>
        </a>
        <div style="display: flex; gap: 0.65rem; align-items: center;">
          <span class="card-views" style="font-size: 0.85rem;">
            <svg class="fire-vector-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 2C10.5 4.5 9 6.8 9 9.5C9 12.8 11.2 14.5 12 15C12.8 14.5 15 12.8 15 9.5C15 6.8 13.5 4.5 12 2Z" fill="#f97316" />
              <path d="M12 22C6.5 22 3 17.5 3 12.5C3 8.2 6.2 5.1 8 3.5C8.3 4.8 8.9 6.2 9.8 7.3C10.8 8.5 12.1 9.4 12.5 11C13.2 9.8 13.8 8.4 14 7C16.5 9.2 19 12.2 19 15.5C19 19.5 16 22 12 22Z" stroke="#ea580c" stroke-width="1.8" />
            </svg>
            <span class="views-count"><strong>{metadata.views || 0}</strong> 次阅读</span>
          </span>
        </div>
      </div>

      <div class="viewer-header">
        <div>
          <h1 class="viewer-title">{parsed.title}</h1>
          <div class="viewer-meta">
            <span>📄 {metadata.name}</span>
            <span>·</span>
            <span>{formatBytes(metadata.size)}</span>
            <span>·</span>
            <span>约 {parsed.wordCount} 字</span>
            <span>·</span>
            <span>{new Date(metadata.createdAt).toLocaleString('zh-CN')}</span>
            {metadata.isPublic ? (
              <span class="badge-public">公开可读</span>
            ) : (
              <span class="badge badge-private">私有</span>
            )}
          </div>

          {/* AI 核心经验摘要与标签栏 */}
          {metadata.aiSummary && (
            <div class="viewer-ai-summary-box">
              <span class="ai-spark-icon">✨</span>
              <div class="summary-text">
                <strong>经验概括：</strong>{metadata.aiSummary}
              </div>
            </div>
          )}

          {metadata.tags && metadata.tags.length > 0 && (
            <div class="viewer-tags-row">
              {metadata.tags.map((t) => (
                <a key={t} href={`/?tag=${encodeURIComponent(t)}`} class="card-tag-pill">
                  #{t}
                </a>
              ))}
            </div>
          )}
        </div>

        <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
          {/* 一键复制为 AI Skill / Prompt 规范 (拿来即用) */}
          <button
            type="button"
            id="copy-skill-btn"
            class="btn btn-sm btn-copy-skill"
            title="一键复制为标准 AI 提示词规范，直接喂给下一个 AI 任务"
            onclick={`
              const skillText = \`---
title: ${metadata.title.replace(/[`"'\\]/g, '')}
tags: [${(metadata.tags || []).join(', ')}]
summary: ${(metadata.aiSummary || '').replace(/[`"'\\]/g, '')}
verified: true
---

\${document.getElementById('raw-markdown-cache').textContent}\`;
              navigator.clipboard.writeText(skillText).then(() => {
                const btn = document.getElementById('copy-skill-btn');
                const oldHtml = btn.innerHTML;
                btn.innerHTML = '✓ 已复制为 Skill 规范';
                btn.classList.add('btn-copied');
                setTimeout(() => {
                  btn.innerHTML = oldHtml;
                  btn.classList.remove('btn-copied');
                }, 2000);
              });
            `}
          >
            <span>✨ 复制为 AI Skill</span>
          </button>

          {/* 1. 分享链接 (复制文档直达访问链接) */}
          <button
            id="share-link-btn"
            class="btn btn-sm"
            title={metadata.isPublic ? "复制公开文档链接" : "复制私有访问链接"}
            onclick={`
              const url = window.location.origin + '/files/${metadata.id}';
              if (navigator.share) {
                navigator.share({
                  title: ${JSON.stringify(metadata.title || metadata.name)},
                  url: url
                }).catch(() => {});
              }
              navigator.clipboard.writeText(url).then(() => {
                const btn = document.getElementById('share-link-btn');
                const oldHtml = btn.innerHTML;
                btn.innerHTML = '✓ 链接已复制';
                btn.classList.add('btn-copied');
                setTimeout(() => {
                  btn.innerHTML = oldHtml;
                  btn.classList.remove('btn-copied');
                }, 2000);
              });
            `}
          >
            <span>🔗 分享链接</span>
          </button>

          {/* 2. 下载原始文件 (支持 PPTX, PDF, Word, Markdown, ZIP 等) */}
          <a
            href={`/files/${metadata.id}/download`}
            class="btn btn-sm btn-primary-action"
            title={`下载原始文件 (${metadata.name})`}
            download={metadata.name}
          >
            📥 下载原文件
          </a>

          {/* 3. 导出 Markdown 大纲 */}
          <a
            href={`/files/${metadata.id}/raw`}
            target="_blank"
            class="btn btn-sm"
            title="查看或下载 Markdown 格式大纲"
          >
            📄 导出 Markdown
          </a>

          {/* 网盘主人专属特权 */}
          {isOwner && (
            <>
              {/* 4. 切换公开/私有可见性 */}
              <button
                class="btn btn-sm"
                hx-post={`/files/${metadata.id}/toggle-public`}
                hx-target="#file-viewer-content"
                hx-swap="outerHTML"
                title={metadata.isPublic ? "设为私有 (仅自己可见)" : "设为公开 (访客可见)"}
              >
                {metadata.isPublic ? '🔒 设为私有' : '🌐 设为公开'}
              </button>

              {/* 5. 编辑 Markdown (仅原生 .md 文件) */}
              {/\.(md|markdown)$/i.test(metadata.name) && (
                <button
                  class="btn btn-sm"
                  hx-get={`/files/${metadata.id}/edit`}
                  hx-target="#file-viewer-content"
                  hx-swap="outerHTML"
                  title="在线编辑这份 Markdown 文档"
                >
                  ✏️ 编辑 Markdown
                </button>
              )}

              {/* 6. 删除文档 */}
              <button
                class="btn btn-sm btn-danger"
                hx-delete={`/files/${metadata.id}`}
                hx-confirm={`确定要从个人网盘中删除「${metadata.title || metadata.name}」吗？`}
                hx-target="#drive-main-container"
                hx-swap="outerHTML"
              >
                🗑️ 删除文件
              </button>
            </>
          )}
        </div>
      </div>

      {/* 隐藏的 Raw Markdown 缓存供一键复制为 Skill */}
      <script type="text/plain" id="raw-markdown-cache">
        {parsed.rawMarkdown}
      </script>


      {/* 渲染后的高质感 Markdown HTML 正文 */}
      <div class="markdown-body" dangerouslySetInnerHTML={{ __html: parsed.renderedHtml }}></div>
    </div>
  );
};
