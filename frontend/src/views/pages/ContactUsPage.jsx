import React, { useState } from "react";
import TopNavbar from "../components/GlobalComponent/TopNavbar";
import Footer from "../components/GlobalComponent/Footer";
import { api } from "../../services/api";
import { Mail, MapPin, Phone, Send, CheckCircle2, AlertTriangle } from "lucide-react";

export default function ContactUsPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (submitError) setSubmitError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitSuccess(false);
    setSubmitError("");
    setIsSubmitting(true);
    try {
      await api.submitContactMessage(formData);
      setSubmitSuccess(true);
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      setSubmitError(err.message || "Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-zinc-900 selection:text-zinc-100 dark:selection:bg-zinc-100 dark:selection:text-zinc-950 transition-colors duration-500">
      <TopNavbar />

      <main className="max-w-[1450px] mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-16">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4 pt-4">
          <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block font-bold">
            CUSTOMER SUPPORT & ORDERS ENQUIRIES
          </span>
          <h1 className="text-4xl sm:text-6xl font-serif font-bold">Contact Aura Manga</h1>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Have questions about manga stock, delivery timing, or custom bulk orders? Reach our dedicated support team below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          
          {/* Left Contact Info (5 Cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between h-full bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-8 backdrop-blur-xl shadow-xl space-y-8">
            <div className="space-y-6">
              <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-zinc-100">Store Headquarters</h3>

              <div className="space-y-6 font-mono text-xs text-zinc-600 dark:text-zinc-400">
                <div className="flex items-start gap-4">
                  <MapPin className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-zinc-500 block font-semibold">STORE ADDRESS</span>
                    <p className="text-zinc-900 dark:text-zinc-200">Level 4, Dhanmondi 27, Dhaka 1209, Bangladesh</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Mail className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-zinc-500 block font-semibold">EMAIL ENQUIRIES</span>
                    <a href="mailto:support@auramanga.com" className="text-zinc-900 dark:text-zinc-200 hover:text-amber-600 dark:hover:text-amber-300 transition-colors">
                      support@auramanga.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Phone className="w-5 h-5 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" />
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-zinc-500 block font-semibold">TELEPHONE & WHATSAPP</span>
                    <a href="tel:+8801783920192" className="text-zinc-900 dark:text-zinc-200 hover:text-amber-600 dark:hover:text-amber-300 transition-colors">
                      +880 1783-920192
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 border-t border-stone-200 dark:border-zinc-800/80">
              <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase block font-semibold mb-2">SUPPORT HOURS</span>
              <p className="text-xs font-mono text-zinc-700 dark:text-zinc-300">Sunday - Thursday: 10:00 AM - 10:00 PM BST</p>
              <p className="text-xs font-mono text-zinc-700 dark:text-zinc-300">Friday - Saturday: 02:00 PM - 10:00 PM BST</p>
            </div>
          </div>

          {/* Right Contact Form (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between h-full bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-8 backdrop-blur-xl shadow-xl space-y-6">
            <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-zinc-100">Send Direct Message</h3>

            {submitSuccess && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-mono flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                Thank you! Your message has been received. Our support team will reply shortly.
              </div>
            )}

            {submitError && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 dark:text-red-400 text-xs font-mono flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 shrink-0" />
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs font-mono">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-500 uppercase mb-1 font-semibold">Your Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full bg-stone-200/80 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-3 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                    placeholder="e.g., Tanvir Ahmed"
                  />
                </div>
                <div>
                  <label className="block text-zinc-500 uppercase mb-1 font-semibold">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full bg-stone-200/80 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-3 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-zinc-500 uppercase mb-1 font-semibold">Subject / Order ID</label>
                <input
                  type="text"
                  name="subject"
                  required
                  value={formData.subject}
                  onChange={handleChange}
                  className="w-full bg-stone-200/80 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-3 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  placeholder="e.g., Inquiry regarding Order #1"
                />
              </div>

              <div>
                <label className="block text-zinc-500 uppercase mb-1 font-semibold">Message</label>
                <textarea
                  name="message"
                  required
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  className="w-full bg-stone-200/80 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-3 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                  placeholder="Type your message or question..."
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-[0.2em] rounded-xl shadow-xl transition flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                {isSubmitting ? "Sending Message..." : "Send Message"}
              </button>
            </form>
          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
}
