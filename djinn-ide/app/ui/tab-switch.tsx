import { cn } from "~/utils/cn";

function TabButton({
  children,
  controls,
  selected,
  id,
  ...other
}: {
  children?: React.ReactNode;
  controls: string;
  selected?: boolean;
  id: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "border-2 border-ink px-4 py-1 border-b-0 rounded-t-md shadow-grotesk-ink bg-sand-50 text-ink hover:bg-sand-200",
        selected && "bg-orange-500 text-ink hover:bg-orange-500",
      )}
      role="tab"
      aria-controls={controls}
      aria-selected={selected}
      id={id}
      tabIndex={0}
      {...other}
    >
      {children}
    </button>
  );
}

function TabPanel({
  children,
  id,
  hidden,
}: {
  children?: React.ReactNode;
  id: string;
  hidden?: boolean;
}) {
  return (
    <section role="tabpanel" id={id} hidden={hidden}>
      {children}
    </section>
  );
}

interface TabSwitchProps {
  tabs: {
    label: string;
    id: string;
    content: React.ReactNode;
  }[];
  selected?: string;
  onChange?: (id: string) => void;
}

export default function TabSwitch({
  tabs,
  selected,
  onChange,
}: TabSwitchProps) {
  const selectedTabId = selected ?? tabs[0]?.id;

  return (
    <article>
      <header role="tablist" className="flex gap-1">
        {tabs.map((tab) => (
          <TabButton
            key={tab.id}
            controls={tab.id}
            selected={selectedTabId === tab.id}
            id={`tab-${tab.id}`}
            onClick={() => {
              onChange?.(tab.id);
            }}
          >
            {tab.label}
          </TabButton>
        ))}
      </header>
      {tabs.map((tab) => (
        <TabPanel
          key={tab.id}
          hidden={selectedTabId !== tab.id}
          id={`panel-${tab.id}`}
        >
          {tab.content}
        </TabPanel>
      ))}
    </article>
  );
}
