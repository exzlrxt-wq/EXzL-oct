// Thank You page
import ConsultingNav from "@/components/ConsultingNav";
import Footer from "@/components/Footer";
import Cursor from "@/components/Cursor";
import Loader from "@/components/Loader";
import styles from "@/components/Consulting.module.css";
import thankStyles from "./thank-you.module.css";

export const metadata = {
  title: "EXZLR — Message Received",
  description: "Your message has been received. Ojas will review your note and get back to you shortly.",
  robots: { index: false, follow: false },
};

export default function ThankYou() {
  return (
    <div style={{ backgroundColor: "#0a0a0a", minHeight: "100vh" }}>
      <Loader />
      <Cursor />
      <ConsultingNav />
      <main className={styles.wrapper} style={{ minHeight: "80vh", display: "flex", alignItems: "center" }}>
        <div className={thankStyles.container}>
          <div className={thankStyles.badge}>Message received ✦</div>
          <h1 className={thankStyles.heading}>
            We&apos;ve got your <em>note.</em>
          </h1>
          <p className={thankStyles.sub}>
            Ojas will review your submission and reply shortly. In the meantime, see how the Reflection, Engines, and Automations work.
          </p>
          <div className={thankStyles.actions}>
            <a href="/#radar" className={thankStyles.primary}>Explore the Radar →</a>
            <a href="/#contact" className={thankStyles.ghost}>Book a Call</a>
          </div>
          <div className={thankStyles.direct}>
            Or reach out directly: <a href="mailto:admin@exzlr.com">admin@exzlr.com</a>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
