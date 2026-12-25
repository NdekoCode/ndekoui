import {
  CUSTOMERS,
  isRuleReady,
  newRuleOf,
  ruleAccepts,
  ruleTextOf,
  type Customer,
  type Rule,
} from './fields';

export const ROOT = 0;

const DEEPEST = 2;

export type GroupNode = {
  kind: 'group';
  id: number;
  parent: number | null;
  /** One rule that holds is enough. Otherwise they all must. */
  takesAny: boolean;
};

export type RuleNode = {
  kind: 'rule';
  id: number;
  parent: number;
  rule: Rule;
};

type QueryNode = GroupNode | RuleNode;

/** A flat list: every node names its parent, and the first one is the root group. */
export type Query = QueryNode[];

const EMPTY_QUERY: Query = [
  { kind: 'group', id: ROOT, parent: null, takesAny: false },
];

function nextIdOf(query: Query) {
  const ids = query.map((node) => node.id);
  return Math.max(...ids) + 1;
}

function withRule(query: Query, parent: number, rule: Rule): Query {
  return [...query, { kind: 'rule', id: nextIdOf(query), parent, rule }];
}

export function withNewRule(query: Query, parent: number) {
  return withRule(query, parent, newRuleOf('town'));
}

export function withGroup(query: Query, parent: number, rules: Rule[]): Query {
  const id = nextIdOf(query);
  let next: Query = [...query, { kind: 'group', id, parent, takesAny: true }];
  for (const rule of rules) {
    next = withRule(next, id, rule);
  }
  return next;
}

export function queryOf(rules: Rule[]) {
  let query = EMPTY_QUERY;
  for (const rule of rules) {
    query = withRule(query, ROOT, rule);
  }
  return query;
}

export function childrenOf(query: Query, id: number) {
  return query.filter((node) => node.parent === id);
}

function depthOf(query: Query, group: GroupNode): number {
  const parent = query.find((node) => node.id === group.parent);
  if (parent?.kind !== 'group') {
    return 0;
  }
  return 1 + depthOf(query, parent);
}

export function canNest(query: Query, group: GroupNode) {
  return depthOf(query, group) < DEEPEST;
}

export function rootOf(query: Query) {
  return query[0] as GroupNode;
}

export function withNode(query: Query, changed: QueryNode): Query {
  return query.map((node) => {
    if (node.id === changed.id) {
      return changed;
    }
    return node;
  });
}

export function withoutNode(query: Query, id: number): Query {
  let next = query.filter((node) => node.id !== id);
  for (const child of childrenOf(query, id)) {
    next = withoutNode(next, child.id);
  }
  return next;
}

export function cleared(query: Query) {
  return query.slice(0, 1);
}

export function joinerOf(query: Query, node: QueryNode) {
  const siblings = query.filter((other) => other.parent === node.parent);
  if (siblings[0].id === node.id) {
    return 'Where';
  }
  const parent = query.find((other) => other.id === node.parent);
  if (parent?.kind === 'group' && parent.takesAny) {
    return 'or';
  }
  return 'and';
}

function acceptsAt(query: Query, node: QueryNode, customer: Customer): boolean {
  if (node.kind === 'rule') {
    return ruleAccepts(node.rule, customer);
  }
  const children = childrenOf(query, node.id);
  if (children.length === 0) {
    return true;
  }
  if (node.takesAny) {
    return children.some((child) => acceptsAt(query, child, customer));
  }
  return children.every((child) => acceptsAt(query, child, customer));
}

export function matchingOf(query: Query) {
  const root = rootOf(query);
  return CUSTOMERS.filter((customer) => acceptsAt(query, root, customer));
}

export function isQueryEmpty(query: Query) {
  return query.length === 1;
}

export function isQueryReady(query: Query) {
  return query.every((node) => node.kind === 'group' || isRuleReady(node.rule));
}

function joinWordOf(group: GroupNode) {
  if (group.takesAny) {
    return ' or ';
  }
  return ' and ';
}

function textAt(query: Query, node: QueryNode): string {
  if (node.kind === 'rule') {
    return ruleTextOf(node.rule);
  }
  const children = childrenOf(query, node.id);
  const texts = children.map((child) => textAt(query, child));
  const text = texts.join(joinWordOf(node));
  const needsMarks = node.id !== ROOT && texts.length > 1;
  if (needsMarks) {
    return `(${text})`;
  }
  return text;
}

export function queryTextOf(query: Query) {
  if (isQueryEmpty(query)) {
    return 'Every customer';
  }
  return textAt(query, rootOf(query));
}
