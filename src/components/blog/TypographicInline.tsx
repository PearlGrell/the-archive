import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";

type InsertPayload = { text: string; cursorOffset?: number };

interface Props {
  onInsert: (payload: InsertPayload) => void;
  compact?: boolean;
}

const compactGroups = [
  {
    items: [
      { label: "Em dash —", value: "—" },
      { label: "En dash –", value: "–" },
      { label: "Ellipsis …", value: "…" },
      { label: "Smart quotes (“ ”)", value: "\u201C\u201D", cursorOffset: 1 },
      { label: "Apostrophe ’", value: "\u2019" },
      { label: "Section §", value: "§" },
      { label: "Section ✦", value: "✦" },
      { label: "Heart ♥", value: "♥" },
    ],
  },
];

export function TypographicInline({ onInsert }: { onInsert: (payload: InsertPayload) => void }) {
  const { toast } = useToast();

  const handleClick = async (item: { label: string; value: string; cursorOffset?: number }) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(item.value);
      }
    } catch (err) {
      // ignore
    }

    onInsert({ text: item.value, cursorOffset: item.cursorOffset });

    toast({ title: "Inserted", description: `${item.label} inserted` });
  };

  return (
    <div className="mt-2">
      <Accordion type="single" collapsible defaultValue="Typographic">
        <AccordionItem value="Typographic" className="border-b-0 text-base">
          <AccordionTrigger>Typographic</AccordionTrigger>
          <AccordionContent>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 mt-2">
              {compactGroups[0].items.map((i) => (
                <button
                  type="button"
                  key={i.label}
                  onClick={() => handleClick(i)}
                  title={i.label}
                  className="p-0 px-1 text-sm leading-none text-muted-foreground hover:text-foreground transition-colors bg-transparent border-0"
                  aria-label={`Insert ${i.label}`}
                >
                  <span className="text-sm">{i.value}</span>
                </button>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
