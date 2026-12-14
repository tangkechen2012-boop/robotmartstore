import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { HOME_FAQS } from "@/content/homeFaqs";


export const FAQSection = () => {
  return (
    <section className="py-20 bg-secondary/30">
      <div className="max-w-3xl mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold mb-3">Frequently Asked Questions</h2>
          <p className="text-muted-foreground text-sm">
            Technical, deployment, and procurement related questions.
          </p>
        </div>
        <Accordion type="single" collapsible className="space-y-2">
          {HOME_FAQS.map((faq, i) => (
            <AccordionItem
              key={i}
              value={`faq-${i}`}
              className="border border-border/50 rounded-xl px-5 bg-background"
            >
              <AccordionTrigger className="text-sm font-semibold text-left hover:no-underline py-4">
                {faq.q}
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground leading-relaxed pb-4">
                {faq.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
};
