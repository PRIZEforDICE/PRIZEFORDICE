import { motion } from 'motion/react';
import { CheckCircle2, ExternalLink, Mail, MessageSquare, Send } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SiteSettings } from '../types/cms';
import { DiceMark, DicePrismStrip } from './DiceMark';

interface ContactPageProps {
  settings: SiteSettings;
}

const TOPIC_OPTIONS = [
  { value: 'สอบถาม', th: 'สอบถาม', en: 'General Inquiry' },
  { value: 'แจ้งปัญหา', th: 'แจ้งปัญหา', en: 'Report an Issue' },
  { value: 'การใช้งานเว็บไซต์', th: 'การใช้งานเว็บไซต์', en: 'Website Usage' },
  { value: 'Feedback', th: 'Feedback', en: 'Feedback' },
  { value: 'อื่นๆ (โปรดระบุ)', th: 'อื่นๆ (โปรดระบุ)', en: 'Other (Please specify)' },
] as const;

export function ContactPage({ settings }: ContactPageProps) {
  const { isEn } = useLanguage();
  const contact = settings.contactPage;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<string>('สอบถาม');
  const [otherTopic, setOtherTopic] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const heading = isEn ? 'CONTACT' : contact?.heading || 'CONTACT';
  const subtitle = isEn
    ? 'Ask questions, report issues, or get in touch regarding website usage here.'
    : contact?.subtitle || 'สอบถาม แจ้งปัญหา ติดต่อเรื่องการใช้งานเว็บไซต์ได้ที่นี่';
  const contactEmail = settings.contactEmail || 'contact@prizefordice.com';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    if (topic === 'อื่นๆ (โปรดระบุ)' && !otherTopic.trim()) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setOtherTopic('');
    setMessage('');
  };

  return (
    <section className="pt-28 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-2 max-w-2xl"
        >
          <div className="flex items-center gap-3">
            <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-sky-600 dark:text-sky-400">
              <DiceMark className="w-4 h-4" pips={2} colorful />
              <span>PRIZE FOR DICE</span>
            </p>
            <DicePrismStrip size="xs" />
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#22212A] dark:text-[#F4F3F8]">
            {heading}
          </h1>
          <p className="text-sm sm:text-base text-[#777584] dark:text-[#A19DB2]">{subtitle}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Email & Official Website Social Channels */}
          <div className="lg:col-span-4">
            <div className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#15131E] border border-[#E6E3EF] dark:border-[#282438] p-6 space-y-4 shadow-xs">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#0EA5E9] to-[#6D4AFF]"
              />
              <div className="flex items-center gap-2 text-sm font-bold text-[#22212A] dark:text-[#F4F3F8] pt-0.5">
                <Mail className="w-4 h-4 text-[#0EA5E9]" />
                <span>{isEn ? 'Contact & Social Channels' : 'ช่องทางการติดต่อและโซเชียล'}</span>
              </div>

              <a
                href={`mailto:${contactEmail}`}
                className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-br from-[#F8F5FF] to-[#EFF7FF] dark:from-[#1C172E] dark:to-[#131C2E] border border-[#E6E3EF] dark:border-[#282438] hover:border-[#6D4AFF] transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#6D4AFF] to-[#0EA5E9] text-white flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#777584] dark:text-[#A19DB2]">
                    Email
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-[#22212A] dark:text-[#F4F3F8] group-hover:text-[#6D4AFF] truncate">
                    {contactEmail}
                  </p>
                </div>
              </a>

              <div className="pt-2 border-t border-[#E6E3EF] dark:border-[#282438] space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777584] dark:text-[#A19DB2]">
                  {isEn ? 'Official Social Media' : 'ช่องทางโซเชียลมีเดียของเว็บไซต์'}
                </p>
                <div className="space-y-1.5">
                  {settings.socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#F8F5FF]/80 dark:bg-[#1B172B] border border-[#E6E3EF] dark:border-[#2C2645] hover:border-[#6D4AFF] text-xs transition-colors group"
                    >
                      <span className="font-semibold text-[#22212A] dark:text-[#F4F3F8] group-hover:text-[#6D4AFF] dark:group-hover:text-[#B9A7FF]">
                        {social.label}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[#4930A8] dark:text-[#D5C9FF] font-medium">
                        <span>{social.handle}</span>
                        <ExternalLink className="w-3 h-3 opacity-70" />
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-[#E6E3EF] dark:border-[#282438] text-[11px] text-[#777584] dark:text-[#A19DB2]">
                <span>{isEn ? 'Portal Archive: ' : 'คลังเอกสาร/จดหมาย: '}</span>
                <a
                  href="https://correspondence.prizefordice.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#6D4AFF] dark:hover:text-[#B9A7FF] hover:underline transition-colors"
                >
                  correspondence.prizefordice.com
                </a>
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-8">
            <form
              onSubmit={handleSubmit}
              className="relative overflow-hidden rounded-3xl bg-white dark:bg-[#15131E] border border-[#E6E3EF] dark:border-[#282438] p-6 sm:p-8 space-y-5 shadow-[0_20px_50px_-20px_rgba(73,48,168,0.14)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#6D4AFF] via-[#D946EF] to-[#F43F5E]"
              />
              <div className="flex items-center gap-2 text-sm font-bold text-[#22212A] dark:text-[#F4F3F8] pt-0.5">
                <MessageSquare className="w-4 h-4 text-[#6D4AFF]" />
                <span>{isEn ? 'Send a Message' : 'ส่งข้อความติดต่อทีมงาน'}</span>
              </div>

              {submitted && (
                <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/60 p-4 flex items-start gap-3 text-xs text-emerald-800 dark:text-emerald-200">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <p className="font-bold">
                      {isEn ? 'Message received! Thank you.' : 'รับข้อมูลเรียบร้อยแล้ว ขอบคุณที่ติดต่อเรา'}
                    </p>
                    <p className="mt-0.5 opacity-90">
                      {isEn
                        ? `You can also reach us directly via ${contactEmail}.`
                        : `หากต้องการติดต่อเพิ่มเติม สามารถส่งอีเมลมาที่ ${contactEmail} ได้เช่นกัน`}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="space-y-1.5 text-xs">
                  <span className="font-semibold text-[#22212A] dark:text-[#F4F3F8]">
                    {isEn ? 'Name' : 'ชื่อ'} *
                  </span>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={isEn ? 'Enter your name' : 'โปรดกรอกชื่อ'}
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F7F7FA] dark:bg-[#0D0C12] border border-[#E6E3EF] dark:border-[#282438] text-xs sm:text-sm focus:outline-none focus:border-[#6D4AFF]"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <span className="font-semibold text-[#22212A] dark:text-[#F4F3F8]">
                    {isEn ? 'Email' : 'อีเมล'} *
                  </span>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isEn ? 'Enter your email' : 'โปรดกรอกอีเมล'}
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F7F7FA] dark:bg-[#0D0C12] border border-[#E6E3EF] dark:border-[#282438] text-xs sm:text-sm focus:outline-none focus:border-[#6D4AFF]"
                  />
                </label>
              </div>

              <div className="space-y-3">
                <label className="block space-y-1.5 text-xs">
                  <span className="font-semibold text-[#22212A] dark:text-[#F4F3F8]">
                    {isEn ? 'Topic' : 'หัวข้อ'} *
                  </span>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl bg-[#F7F7FA] dark:bg-[#0D0C12] border border-[#E6E3EF] dark:border-[#282438] text-xs sm:text-sm focus:outline-none focus:border-[#6D4AFF]"
                  >
                    {TOPIC_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isEn ? opt.en : opt.th}
                      </option>
                    ))}
                  </select>
                </label>

                {topic === 'อื่นๆ (โปรดระบุ)' && (
                  <label className="block space-y-1.5 text-xs">
                    <span className="font-semibold text-[#22212A] dark:text-[#F4F3F8]">
                      {isEn ? 'Please specify topic' : 'โปรดระบุหัวข้อ'} *
                    </span>
                    <input
                      required
                      type="text"
                      value={otherTopic}
                      onChange={(e) => setOtherTopic(e.target.value)}
                      placeholder={isEn ? 'Specify your topic...' : 'ระบุหัวข้อที่ต้องการติดต่อ...'}
                      className="w-full h-10 px-3.5 rounded-xl bg-[#F7F7FA] dark:bg-[#0D0C12] border border-[#E6E3EF] dark:border-[#282438] text-xs sm:text-sm focus:outline-none focus:border-[#6D4AFF]"
                    />
                  </label>
                )}
              </div>

              <label className="block space-y-1.5 text-xs">
                <span className="font-semibold text-[#22212A] dark:text-[#F4F3F8]">
                  {isEn ? 'Details' : 'แจ้งรายละเอียด'} *
                </span>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={isEn ? 'Enter details...' : 'แจ้งรายละเอียดที่ต้องการติดต่อหรือสอบถาม...'}
                  className="w-full p-3.5 rounded-xl bg-[#F7F7FA] dark:bg-[#0D0C12] border border-[#E6E3EF] dark:border-[#282438] text-xs sm:text-sm focus:outline-none focus:border-[#6D4AFF]"
                />
              </label>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-[#6D4AFF]/90 hover:bg-[#5B3DF5] backdrop-blur-md border border-[#8E73FF]/50 text-white text-xs sm:text-sm font-semibold shadow-[0_12px_28px_-10px_rgba(109,74,255,0.55)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Send className="w-4 h-4" />
                <span>{isEn ? 'Send Message' : 'ส่งข้อความ'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
