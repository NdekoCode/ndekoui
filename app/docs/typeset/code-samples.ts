/** The long samples of the page: MDX takes two spaces off each line of a sample written in it. */
export const MARKDOWN = `<article className='typeset'>
  <Markdown>{text}</Markdown>
</article>`;

export const SMALLER_TEXT = `<div className='typeset [--typeset-size:0.875rem] [--typeset-space:0.75em]'>
  ...
</div>`;

export const LEFT_OUT = `<article className='typeset'>
  <p>Before the card.</p>
  <div className='not-typeset'>
    <PricingCard />
  </div>
</article>`;
