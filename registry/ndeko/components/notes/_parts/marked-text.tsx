const HIT = 'bg-primary/15 text-foreground rounded-[3px] dark:bg-primary/30';

type Piece = {
  text: string;
  isHit: boolean;
};

function piecesOf(text: string, query: string): Piece[] {
  const needle = query.trim().toLowerCase();
  if (needle === '') {
    return [{ text, isHit: false }];
  }
  const lowered = text.toLowerCase();
  const pieces: Piece[] = [];
  let from = 0;
  let start = lowered.indexOf(needle);
  while (start !== -1) {
    const end = start + needle.length;
    pieces.push({ text: text.slice(from, start), isHit: false });
    pieces.push({ text: text.slice(start, end), isHit: true });
    from = end;
    start = lowered.indexOf(needle, from);
  }
  pieces.push({ text: text.slice(from), isHit: false });
  return pieces;
}

type MarkedTextProps = {
  text: string;
  query: string;
};

export function MarkedText({ text, query }: MarkedTextProps) {
  return piecesOf(text, query).map((piece, index) => {
    if (piece.isHit) {
      return (
        <mark key={index} className={HIT}>
          {piece.text}
        </mark>
      );
    }
    return <span key={index}>{piece.text}</span>;
  });
}
