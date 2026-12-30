import { FC } from 'hono/jsx';
import { DocumentMetadata } from '../../../services/document-service';

interface FileEditorProps {
  metadata: DocumentMetadata;
  rawMarkdown: string;
}

export const FileEditor: FC<FileEditorProps> = ({ metadata, rawMarkdown }) => {
  return (
    <div id="file-viewer-content" class="editor-view-container">
      <div class="reader-back-bar">
        <a href={`/files/${metadata.id}`} class="btn btn-sm">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
          <span>返回阅读</span>
        </a>
        <span class="editor-hint">
          ✏️ 正在编辑：<strong>{metadata.name}</strong> · 保存后自动刷新标题 / 标签 / 摘要
        </span>
      </div>

      <h1 class="viewer-title">编辑 Markdown</h1>

      <form
        hx-post={`/files/${metadata.id}`}
        hx-target="#file-viewer-content"
        hx-swap="outerHTML"
      >
        <textarea name="content" class="editor-textarea" spellcheck={false} placeholder="在此输入 Markdown 内容…">
          {rawMarkdown}
        </textarea>
        <div class="editor-actions">
          <button type="submit" class="btn btn-sm btn-primary-action">
            💾 保存修改
          </button>
          <button
            type="button"
            class="btn btn-sm"
            hx-get={`/files/${metadata.id}`}
            hx-target="#file-viewer-content"
            hx-swap="outerHTML"
          >
            取消
          </button>
        </div>
      </form>
    </div>
  );
};
