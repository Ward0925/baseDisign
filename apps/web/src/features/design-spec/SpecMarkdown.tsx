import type { ReactNode } from "react";
import type { SpecParam } from "./shareLogic/types";

export function paramsToMarkdown(
  params: SpecParam[],
  emptyMessage = "此規範沒有這類參數。",
): string {
  if (params.length === 0) {
    return emptyMessage;
  }

  const rows = params
    .map(
      (param) =>
        `| \`${escapeCell(param.name)}\` | ${markdownCell(param.type)} | ${markdownCell(param.defaultValue)} | ${escapeCell(param.description)} |`,
    )
    .join("\n");

  return `| 名稱 | 型別 | 預設 | 說明 |\n| --- | --- | --- | --- |\n${rows}`;
}

function escapeCell(value: string): string {
  return value.replaceAll("|", "\\|").replaceAll("\n", " ");
}

function markdownCell(value: string): string {
  const escaped = escapeCell(value);
  if (escaped.length <= 28 && !escaped.includes("\\|") && !escaped.includes(" ")) {
    return `\`${escaped}\``;
  }
  return escaped;
}

export function SpecMarkdown({ source }: { source: string }) {
  return <div className="grid min-w-0 gap-4">{renderMarkdown(source)}</div>;
}

function renderMarkdown(source: string): ReactNode[] {
  const lines = source.replaceAll("\r\n", "\n").split("\n");
  const nodes: ReactNode[] = [];
  let index = 0;
  let key = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (line.startsWith("## ")) {
      nodes.push(
        <h2 key={key++} className="text-base leading-6 font-semibold text-foreground">
          {renderInline(line.slice(3))}
        </h2>,
      );
      index += 1;
      continue;
    }

    if (line.startsWith("### ")) {
      nodes.push(
        <h3 key={key++} className="text-base leading-6 font-semibold text-foreground">
          {renderInline(line.slice(4))}
        </h3>,
      );
      index += 1;
      continue;
    }

    if (line.startsWith("|")) {
      const tableLines: string[] = [];
      while (index < lines.length && lines[index].startsWith("|")) {
        tableLines.push(lines[index]);
        index += 1;
      }
      nodes.push(<MarkdownTable key={key++} lines={tableLines} />);
      continue;
    }

    if (line.startsWith("- ")) {
      const items: string[] = [];
      while (index < lines.length && lines[index].startsWith("- ")) {
        items.push(lines[index].slice(2));
        index += 1;
      }
      nodes.push(
        <ul key={key++} className="grid gap-2 pl-6">
          {items.map((item) => (
            <li key={item} className="list-disc text-base leading-6 text-foreground">
              {renderInline(item)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    const paragraph: string[] = [line];
    index += 1;
    while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) {
      paragraph.push(lines[index]);
      index += 1;
    }
    nodes.push(
      <p key={key++} className="text-base leading-6 text-foreground">
        {renderInline(paragraph.join(" "))}
      </p>,
    );
  }

  return nodes;
}

function splitTableRow(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  const source = line.replace(/^\|/, "").replace(/\|$/, "");
  for (let i = 0; i < source.length; i += 1) {
    if (source[i] === "\\" && source[i + 1] === "|") {
      current += "|";
      i += 1;
      continue;
    }
    if (source[i] === "|") {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += source[i];
  }
  cells.push(current.trim());
  return cells;
}

function isBlockStart(line: string): boolean {
  return line.startsWith("## ") || line.startsWith("### ") || line.startsWith("|") || line.startsWith("- ");
}

function MarkdownTable({ lines }: { lines: string[] }) {
  const rows = lines
    .filter((line) => !/^\|\s*-+/.test(line.replaceAll(" ", "")))
    .map((line) => splitTableRow(line));
  const [header, ...body] = rows;
  if (!header) return null;

  return (
    <div className="min-w-0 overflow-x-auto">
      <table className="w-full min-w-0 border-collapse text-left">
        <thead>
          <tr>
            {header.map((cell) => (
              <th key={cell} className="border-b border-border px-2 py-2 text-base leading-6 font-semibold">
                {renderInline(cell)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((row) => (
            <tr key={row.join("|")}>
              {row.map((cell, cellIndex) => (
                <td
                  key={`${row[0]}-${cellIndex}`}
                  className="border-b border-border px-2 py-2 align-top text-base leading-6 break-words"
                >
                  {renderInline(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("`")) {
      nodes.push(
        <code key={key++} className="rounded-lg bg-muted px-2 py-0.5 font-mono text-base leading-6">
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      nodes.push(
        <strong key={key++} className="font-semibold">
          {token.slice(2, -2)}
        </strong>,
      );
    }
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}
