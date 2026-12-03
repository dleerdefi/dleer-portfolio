// The visible strings in a .ts or .tsx file, found with the TypeScript parser (already a dev
// dependency): JSX text, the attributes a visitor reads or hears (alt, aria-label, title,
// placeholder), props and object fields that hold copy (label, title, description, error, ...),
// constants and maps named for copy (COST_NOTE, LABEL, CATEGORY_MEANING), form validation messages,
// lists of choices, sentences built in template literals, and the feeds' XML titles and descriptions.
import ts from 'typescript';
import { decodeEntities } from './text.mjs';

const ATTRS = { alt: 'alt', 'aria-label': 'aria', 'aria-description': 'aria', title: 'tooltip', placeholder: 'placeholder' };

/** Object fields and component props that hold copy, and the kind of copy each is */
const KEYS = {
  title: 'heading', heading: 'heading', name: 'heading', label: 'label', cta: 'label', button: 'label',
  description: 'text', summary: 'text', intro: 'text', text: 'text', body: 'text', caption: 'text', hint: 'text',
  note: 'text', subtitle: 'text', tagline: 'text', outcome: 'text', footer: 'text', emptyText: 'text',
  message: 'message', error: 'message', subject: 'subject', alt: 'alt', placeholder: 'placeholder', job: 'text',
};
/** Constants and maps that hold copy (COST_NOTE, LABEL, BEHAVIOR_LABEL, CATEGORY_MEANING), and an email's subject */
const COPY_VARIABLE = /^(?:[A-Z][A-Z0-9_]*_)?(?:NOTE|LABELS?|MEANING|MESSAGES?|HINT|CAPTION)$|^subject$/;
/** Calls whose strings a visitor never reads */
const SILENT_CALLS = /^(?:console\.\w+|Error|TypeError|RangeError|fetch|URL|URLSearchParams|require|import)$/;
/** Fields that name things in code more often than they hold copy: only read in the template config */
const CONFIG_ONLY = new Set(['name']);
const CONFIG_KEYS = { greeting: 'heading', location: 'text', username: 'text', homeDescription: 'text', currentFocus: 'text' };
const SINGLE_WORD_KINDS = new Set(['heading', 'label', 'alt', 'aria', 'tooltip', 'placeholder', 'option', 'text-child']);

const INLINE = new Set(['a', 'abbr', 'b', 'br', 'code', 'em', 'i', 'kbd', 'mark', 'q', 's', 'small', 'span', 'strong', 'sub', 'sup', 'time', 'u', 'Link', 'Key']);
const CLASS_CALLS = new Set(['cn', 'clsx', 'classNames', 'twMerge', 'cva']);
const ZOD_MESSAGE_CALLS = new Set(['min', 'max', 'length', 'regex', 'email', 'url', 'nonempty', 'refine', 'startsWith', 'endsWith', 'includes']);
const STOPWORDS = new Set(['a', 'an', 'the', 'to', 'of', 'and', 'or', 'in', 'on', 'for', 'with', 'your', 'my', 'is', 'it', 'you', 'at', 'by', 'from', 'no', 'not', 'this']);

function tagKind(tag) {
  if (/^h[1-6]$/.test(tag) || tag === 'legend') return 'heading';
  if (tag === 'button' || tag === 'a' || tag === 'Link') return 'label';
  if (tag === 'label') return 'field-label';
  if (tag === 'option') return 'option';
  if (tag === 'title') return 'alt';
  if (tag === 'th' || tag === 'td') return 'table-cell';
  return 'text';
}

/** Is this string copy, rather than a class list, a path, a CSS value or an identifier? */
export function isCopy(s, kind) {
  const t = s.trim();
  if (!/\p{L}/u.test(t) || t.length < 2) return false;
  if (/^(https?:|mailto:|tel:|\/|#|\.\/|@\/)/.test(t) || /^[\w.-]+\.(tsx?|mjs|json|md|mdx|webp|png|svg|css)$/.test(t)) return false;
  if (/var\(--|rgba?\(|hsla?\(|^\d+(\.\d+)?(px|rem|em|%|ms|s|vh|vw|deg)$/.test(t)) return false;
  const tokens = t.split(/\s+/);
  const marked = tokens.filter((w) => /[-:[]/.test(w)).length; // utility classes carry - : or [
  const classy = tokens.every((w) => /^[a-z0-9:[\]/\-_.%!#()>~+=,&@]+$/.test(w)) && marked * 2 >= tokens.length;
  if (classy && !tokens.some((w) => STOPWORDS.has(w))) return false;
  if (tokens.length === 1 && !SINGLE_WORD_KINDS.has(kind)) {
    if (!/^\p{Lu}/u.test(t) || /^[A-Z0-9_]+$/.test(t)) return false; // an identifier or a constant
  }
  if (tokens.length === 1 && /^[a-z]+([A-Z][a-z0-9]*)+$|^[a-z0-9]+([-_][a-z0-9]+)+$/.test(t)) return false; // camelCase, kebab-case
  return true;
}

function templateText(node) {
  if (ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  return node.head.text + node.templateSpans.map((s) => `{…}${s.literal.text}`).join('');
}

/** The strings an expression can evaluate to, leaving out conditions, comparisons and calls */
function resultStrings(node) {
  if (!node) return [];
  if (ts.isStringLiteral(node)) return [{ node, text: node.text }];
  if (ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateExpression(node)) return [{ node, text: templateText(node) }];
  if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) return resultStrings(node.expression);
  if (ts.isConditionalExpression(node)) return [...resultStrings(node.whenTrue), ...resultStrings(node.whenFalse)];
  if (ts.isBinaryExpression(node)) {
    const op = node.operatorToken.kind;
    if (op === ts.SyntaxKind.AmpersandAmpersandToken) return resultStrings(node.right);
    if (op === ts.SyntaxKind.BarBarToken || op === ts.SyntaxKind.QuestionQuestionToken) return [...resultStrings(node.left), ...resultStrings(node.right)];
  }
  return [];
}

function tagName(el) {
  const opening = ts.isJsxElement(el) ? el.openingElement : el;
  return opening.tagName.getText();
}

function inMetadata(node) {
  for (let n = node.parent; n; n = n.parent) {
    if (ts.isVariableDeclaration(n) && n.name.getText() === 'metadata') return true;
    if (ts.isFunctionDeclaration(n) && n.name?.getText() === 'generateMetadata') return true;
  }
  return false;
}

function insideClassCall(node) {
  for (let n = node.parent; n; n = n.parent) {
    if (ts.isCallExpression(n) && CLASS_CALLS.has(n.expression.getText())) return true;
    if (ts.isJsxAttribute(n)) return true;
  }
  return false;
}

/** Inside a log line, an error, a URL or an import: text no visitor reads */
function silent(node) {
  for (let n = node.parent; n; n = n.parent) {
    if ((ts.isCallExpression(n) || ts.isNewExpression(n)) && SILENT_CALLS.test(n.expression.getText())) return true;
    if (ts.isThrowStatement(n) || ts.isImportDeclaration(n)) return true;
  }
  return false;
}

/** The name of the function a node is in (a declaration, or the variable an arrow is assigned to) */
function functionName(node) {
  for (let n = node.parent; n; n = n.parent) {
    if (ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n)) return n.name?.getText();
    if (ts.isVariableDeclaration(n)) return n.name.getText();
  }
  return undefined;
}

/** Rows ({ line, kind, text, metadata?, missingAlt? }) for one source file */
export function extractCode(file, source) {
  const kindOfScript = file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kindOfScript);
  const isConfig = file === 'config/portfolio.config.ts';
  const rows = [];
  const consumed = new Set();
  const added = new Set();
  const lineOf = (node) => sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1;
  const add = (node, kind, text, extra = {}) => {
    const clean = decodeEntities(text).trim();
    added.add(node);
    if (clean || extra.missingAlt) rows.push({ line: lineOf(node), kind, text: clean, ...extra });
  };

  /** A JSX element's text with its inline children; block children are left to the walk */
  function flatten(el) {
    let text = '';
    const children = ts.isJsxElement(el) ? el.children : [];
    for (const child of children) {
      consumed.add(child);
      if (ts.isJsxText(child)) text += child.text;
      else if (ts.isJsxExpression(child)) {
        const strings = child.expression ? resultStrings(child.expression) : [];
        if (child.expression && strings.length === 1 && strings[0].node === child.expression) {
          consumed.add(child.expression);
          text += strings[0].text;
        } else if (child.expression) {
          consumed.delete(child);
          text += '{…}';
        }
      } else if (ts.isJsxSelfClosingElement(child) && tagName(child) === 'br') text += ' ';
      else if ((ts.isJsxElement(child) || ts.isJsxSelfClosingElement(child)) && INLINE.has(tagName(child))) text += flatten(child);
      else {
        consumed.delete(child);
        text += ' ';
      }
    }
    return text;
  }

  function visit(node) {
    if (ts.isJsxElement(node) && !consumed.has(node)) {
      const hasText = node.children.some((c) => ts.isJsxText(c) && /\p{L}|\p{N}/u.test(c.text));
      if (hasText) add(node, tagKind(tagName(node)), flatten(node));
    }
    if (ts.isJsxText(node) && !consumed.has(node) && /\p{L}/u.test(node.text)) {
      const parent = ts.isJsxElement(node.parent) ? tagName(node.parent) : '';
      add(node, tagKind(parent), node.text);
    }
    if (ts.isJsxExpression(node) && !consumed.has(node) && node.expression && !ts.isJsxAttribute(node.parent)) {
      const parent = ts.isJsxElement(node.parent) ? tagName(node.parent) : '';
      for (const { node: n, text } of resultStrings(node.expression)) {
        if (!consumed.has(n) && !insideClassCall(n) && isCopy(text, 'text-child')) add(n, tagKind(parent), text);
      }
    }
    if (ts.isJsxAttribute(node)) attribute(node);
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      const tag = node.tagName.getText();
      const hasAlt = node.attributes.properties.some((p) => ts.isJsxAttribute(p) && p.name.getText() === 'alt');
      const spreads = node.attributes.properties.some((p) => ts.isJsxSpreadAttribute(p));
      if ((tag === 'img' || tag === 'Image') && !hasAlt && !spreads) add(node, 'alt', '', { missingAlt: true });
    }
    if (ts.isVariableDeclaration(node) && node.initializer && COPY_VARIABLE.test(node.name.getText())) copyVariable(node);
    if (ts.isReturnStatement(node) && /^validate/.test(functionName(node) ?? '')) {
      for (const { node: n, text } of resultStrings(node.expression)) if (isCopy(text, 'message')) add(n, 'message', text);
    }
    if (ts.isPropertyAssignment(node)) property(node);
    if (ts.isCallExpression(node)) zodMessage(node);
    if (ts.isArrayLiteralExpression(node)) choices(node);
    if ((ts.isTemplateExpression(node) || ts.isNoSubstitutionTemplateLiteral(node)) && /<(title|description)>/.test(node.getText())) feedXml(node);
    ts.forEachChild(node, visit);
    if (ts.isTemplateExpression(node)) builtSentence(node);
  }

  function copyVariable(node) {
    const name = node.name.getText();
    const kind = name === 'subject' ? 'subject' : /LABEL/.test(name) ? 'label' : 'text';
    let init = node.initializer;
    while (ts.isAsExpression(init) || ts.isSatisfiesExpression(init) || ts.isParenthesizedExpression(init)) init = init.expression;
    const values = ts.isObjectLiteralExpression(init)
      ? init.properties.filter(ts.isPropertyAssignment).flatMap((p) => resultStrings(p.initializer))
      : resultStrings(init);
    for (const { node: n, text } of values) {
      consumed.add(n);
      if (isCopy(text, kind)) add(n, kind, text);
    }
  }

  /** A sentence put together around values (`${n} targets up`), after the walk has read the rest */
  function builtSentence(node) {
    if (added.has(node) || consumed.has(node) || insideClassCall(node) || silent(node) || inMetadata(node)) return;
    const text = templateText(node).replace(/<[^>]+>/g, ' ').trim(); // a tooltip's HTML
    const bare = text.replace(/\{…\}/g, ' ').replace(/\s+/g, ' ').trim();
    const sentence = /\s/.test(text) && /^[\p{L}{…]/u.test(text) && (bare.match(/\p{L}{2,}/gu) ?? []).length >= 2;
    if (sentence && isCopy(bare, 'text')) add(node, 'text', text);
  }

  function attribute(node) {
    const name = node.name.getText();
    const tag = node.parent.parent.tagName.getText();
    const isComponent = /^[A-Z]/.test(tag);
    const kind = ATTRS[name] ?? (isComponent && KEYS[name] && !CONFIG_ONLY.has(name) ? KEYS[name] : null);
    if (!kind || !node.initializer) return;
    const expr = ts.isJsxExpression(node.initializer) ? node.initializer.expression : node.initializer;
    for (const { node: n, text } of resultStrings(expr)) {
      if (kind === 'alt' ? /\p{L}/u.test(text) || text === '' : isCopy(text, kind)) add(n, kind, text);
    }
  }

  function property(node) {
    const key = node.name.getText().replace(/^['"]|['"]$/g, '');
    let kind = KEYS[key] ?? (isConfig ? CONFIG_KEYS[key] : undefined);
    if (!kind || (CONFIG_ONLY.has(key) && !isConfig)) return;
    const metadata = inMetadata(node) || /^app\/(rss\.xml|feed\.json)\//.test(file);
    if (metadata && key === 'title') kind = 'page-title';
    if (metadata && key === 'description') kind = 'description';
    for (const { node: n, text } of resultStrings(node.initializer)) {
      if (!consumed.has(n) && isCopy(text, kind)) add(n, kind, text, metadata ? { metadata: true } : {});
    }
  }

  function zodMessage(node) {
    const callee = node.expression;
    if (!ts.isPropertyAccessExpression(callee) || !ZOD_MESSAGE_CALLS.has(callee.name.getText())) return;
    for (const arg of node.arguments.slice(1)) {
      for (const { node: n, text } of resultStrings(arg)) if (isCopy(text, 'message')) add(n, 'message', text);
    }
  }

  function choices(node) {
    const items = node.elements.map((e) => resultStrings(e)[0]).filter(Boolean);
    if (items.length < 2 || items.length !== node.elements.length) return;
    if (!items.every((i) => /^\p{Lu}/u.test(i.text) || /\s/.test(i.text))) return;
    if (ts.isPropertyAssignment(node.parent) || ts.isCallExpression(node.parent)) return;
    for (const { node: n, text } of items) if (isCopy(text, 'option')) add(n, 'option', text);
  }

  function feedXml(node) {
    const text = templateText(node);
    for (const m of text.matchAll(/<(title|description)>(?:<!\[CDATA\[)?([^<]+?)(?:\]\]>)?<\/\1>/g)) {
      if (!/\p{L}/u.test(m[2].replace(/\{…\}/g, ''))) continue; // an item's {…}, filled from a post
      add(node, m[1] === 'title' ? 'page-title' : 'description', m[2].trim(), { metadata: true });
    }
  }

  visit(sf);
  return rows;
}
