import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "@/lib/router-compat";
import { COMPANY } from "@/lib/company";
import { Truck, RotateCcw, Clock, Mail } from "lucide-react";
import { Seo } from "@/components/Seo";

const SupportPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <Seo
        title="Support Center — RobotMart"
        description="Shipping, returns, and B2B support resources for RobotMart customers. Get answers and contact our team."
        path="/support"
      />
      <h1 className="text-3xl font-bold mb-2">Support Center</h1>
      <p className="text-muted-foreground mb-8">Find answers, get help, and explore our policies.</p>

      {/* Quick links */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-10">
        {[
          { icon: Truck, label: "Shipping", id: "shipping" },
          { icon: RotateCcw, label: "Returns", id: "returns" },
        ].map(item => (
          <a key={item.id} href={`#${item.id}`}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 flex flex-col items-center text-center gap-2">
                <item.icon className="h-6 w-6 text-primary" />
                <span className="text-sm font-medium">{item.label}</span>
              </CardContent>
            </Card>
          </a>
        ))}
      </div>

      {/* FAQ */}
      <section className="mb-10">
        <h2 className="text-xl font-bold mb-4">Frequently Asked Questions</h2>
        <Accordion type="multiple">
          <AccordionItem value="order">
            <AccordionTrigger>How do I track my order?</AccordionTrigger>
            <AccordionContent>
              Once your order ships, you'll receive a tracking email with a link to monitor your delivery status in real-time.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="domestic">
            <AccordionTrigger>Where do you ship?</AccordionTrigger>
            <AccordionContent>
              We ship robotics products to the United States and selected international destinations. Shipping is confirmed at checkout.
            </AccordionContent>
          </AccordionItem>
          <AccordionItem value="return-process">
            <AccordionTrigger>What is your refund policy?</AccordionTrigger>
            <AccordionContent>
              Eligible items may be returned within 14 days after delivery. Customer return shipping applies unless the
              return is caused by a RobotMart error or an approved defect, and a restocking fee of up to 20% may apply.
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      {/* Shipping Policy */}
      <section id="shipping" className="mb-10 scroll-mt-20">
        <h2 className="text-xl font-bold mb-3">Shipping Policy</h2>
        <Card>
          <CardContent className="p-5 text-sm text-muted-foreground space-y-2">
            <p>• Shipping options are shown at checkout</p>
            <p>• High-ticket robots may require freight and supplier confirmation</p>
            <p>• Delivery timelines depend on destination, battery configuration, inventory, and carrier availability</p>
            <p>• Oversized robots and special-order systems may ship under custom freight terms</p>
            <p>• All orders include tracking information</p>
            <p>• Hazardous materials (LiPo batteries) may have shipping restrictions</p>
          </CardContent>
        </Card>
      </section>

      {/* Returns */}
      <section id="returns" className="mb-10 scroll-mt-20">
        <h2 className="text-xl font-bold mb-3">Returns & Refunds</h2>
        <Card>
          <CardContent className="p-5 text-sm text-muted-foreground space-y-2">
            <p>• Eligible items may be returned within 14 days after delivery</p>
            <p>• Customer provides return shipping unless we approve a RobotMart error or product defect claim</p>
            <p>• A restocking fee of up to 20% may apply</p>
            <p>• Custom-configured, special-order, used/pre-owned, activated, assembled, modified, or programmed products may not be returnable</p>
            <p>• Please verify specifications, configuration, compatibility, and application requirements before ordering</p>
          </CardContent>
        </Card>
      </section>

      {/* Contact */}
      <section className="mb-10">
        <h2 className="text-xl font-bold mb-3">Contact Us</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3 mb-3">
                <Mail className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium text-sm">Email Support</p>
                  <p className="text-sm text-muted-foreground">{COMPANY.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-primary" />
                <div>
                  <p className="font-medium text-sm">Business Hours</p>
                  <p className="text-sm text-muted-foreground">Mon-Fri, 9am-6pm ET</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <h3 className="font-medium text-sm mb-3">Send us a message</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Email <a href={`mailto:${COMPANY.email}`} className="text-primary underline">{COMPANY.email}</a> or use our contact page for product, order, and integration questions.
              </p>
              <Button size="sm" asChild>
                <Link to="/contact">Go to Contact page</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
};

export default SupportPage;
