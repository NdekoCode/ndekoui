const NOTE =
  'bg-foreground/[0.03] text-muted-foreground rounded-lg px-3 py-2 text-xs text-pretty';

type PreviewNoteProps = {
  text: string;
  secret?: string;
};

export function PreviewNote({ text, secret }: PreviewNoteProps) {
  return (
    <p className={NOTE}>
      {text}
      {secret && (
        <>
          {' '}
          <span className='text-foreground font-medium whitespace-nowrap tabular-nums'>
            {secret}
          </span>
        </>
      )}
    </p>
  );
}
