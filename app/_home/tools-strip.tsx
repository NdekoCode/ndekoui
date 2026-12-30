import { Tray, TrayCell } from '@/app/_site/tray';
import { CLIENTS } from '@/app/mcp/_components/clients';
import { Marquee } from '@/components/core/marquee';

/** The manual setup entry is not a tool of its own. */
const OTHER_CLIENT_ID = 'other';

const LOGO_GAP_PX = 44;

const LAP_SECONDS = 46;

function markedClients() {
  return CLIENTS.filter((client) => client.id !== OTHER_CLIENT_ID);
}

/** The tools that open or install the library, running past in a tray. */
export function ToolsStrip() {
  const clients = markedClients();

  return (
    <Tray className='md:grid-cols-[17rem_minmax(0,1fr)]'>
      <TrayCell className='text-muted-foreground flex items-center px-5 py-4 text-sm md:py-6'>
        Works in the tools you already use
      </TrayCell>
      <TrayCell className='flex items-center overflow-hidden py-4 md:py-6'>
        <Marquee gap={LOGO_GAP_PX} duration={LAP_SECONDS} fade>
          {clients.map((client) => (
            <span
              key={client.id}
              className='text-foreground/65 flex shrink-0 items-center gap-2.5 text-[15px] font-medium whitespace-nowrap'
            >
              <span className='flex grayscale'>
                <client.Mark className='size-6' />
              </span>
              {client.name}
            </span>
          ))}
        </Marquee>
      </TrayCell>
    </Tray>
  );
}
