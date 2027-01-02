import { TRAY, TRAY_CELL } from '@/app/_site/tray';
import { cn } from '@/lib/utils';

/** Plain tags, as a Markdown library writes them: the class alone gives the style. */
export function TypesetExample() {
  return (
    <div className={cn('not-prose', TRAY)}>
      <div className={cn(TRAY_CELL, 'p-6 sm:p-8')}>
        <article className='typeset'>
          <h2>Before the workshop</h2>
          <p>
            Bring a laptop and <strong>one page you would like to fix</strong>.
            The <a href='#three-settings'>settings</a> take a minute to learn.
          </p>
          <ol>
            <li>Open the page in light and in dark.</li>
            <li>
              Write down what is hard to read:
              <ul>
                <li>small grey text,</li>
                <li>lines that run too long.</li>
              </ul>
            </li>
            <li>
              Run <code>pnpm dev</code> and keep it open.
            </li>
          </ol>
          <blockquote>
            <p>If you only fix one thing, fix the size of the text.</p>
          </blockquote>
          <table>
            <thead>
              <tr>
                <th>Part</th>
                <th>Time</th>
                <th>What you need</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Reading</td>
                <td>20 min</td>
                <td>The page you brought</td>
              </tr>
              <tr>
                <td>Fixing</td>
                <td>60 min</td>
                <td>Your editor</td>
              </tr>
            </tbody>
          </table>
        </article>
      </div>
    </div>
  );
}
