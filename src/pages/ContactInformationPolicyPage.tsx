import { Link } from "@/lib/router-compat";
import { Seo } from "@/components/Seo";
import { COMPANY } from "@/lib/company";

const ContactInformationPolicyPage = () => (
  <div className="max-w-4xl mx-auto px-4 py-10">
    <Seo
      title="Contact Information — RobotMart"
      description="Official RobotMart contact information for customers, suppliers, and robotics procurement inquiries."
      path="/policies/contact-information"
    />
    <h1 className="text-3xl font-bold mb-6">Contact Information</h1>
    <div className="prose prose-sm max-w-none text-muted-foreground prose-headings:text-foreground prose-a:text-primary">
      <p>
        Trade name: {COMPANY.brand}<br />
        Legal entity: {COMPANY.legalName}<br />
        Address: {COMPANY.address.oneLine}<br />
        Email: <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a><br />
        Phone: <a href={`tel:${COMPANY.phone.replace(/[^+\d]/g, "")}`}>{COMPANY.phone}</a><br />
        Website: <a href="https://www.robotmart.store">https://www.robotmart.store</a>
      </p>
      <p>
        For product inquiries, education procurement, enterprise purchasing, application engineering, and custom robotics
        development, please use the <Link to="/contact">Contact page</Link> or email us with your product model, delivery country, use case,
        quantity, budget range, and required timeline.
      </p>
    </div>
  </div>
);

export default ContactInformationPolicyPage;
