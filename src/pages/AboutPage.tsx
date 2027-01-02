import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCheck } from 'react-icons/fi';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import SEO from '../components/SEO';
import { imageUrl } from '../assets';

const trainingStages = [
    {
        number: '01',
        title: 'Learn the Fundamentals',
        description: 'Understand essential beauty techniques, tools, products, and professional practices.',
        image: 'salon_tools.jpg',
        alt: 'Professional salon tools and styling essentials',
    },
    {
        number: '02',
        title: 'Practice Hands-on',
        description: 'Develop your skills through practical sessions and guided training.',
        image: 'course2.webp',
        alt: 'Guided hands-on makeup training session',
    },
    {
        number: '03',
        title: 'Build Your Expertise',
        description: 'Refine your techniques, gain confidence, and develop your professional abilities.',
        image: 'course_phase.jpg',
        alt: 'Beauty artist holding makeup brushes',
    },
];

const faqData = [
    {
        question: 'Do I need prior experience to join the beauty training courses?',
        answer: 'No prior experience is required. Our programs start from foundational techniques and progress step-by-step to advanced salon and bridal skills.',
    },
    {
        question: 'Do students get hands-on practice with real clients?',
        answer: 'Yes. Every student practices in our salon environment under the direct supervision of experienced instructors.',
    },
    {
        question: 'Do you provide certificates after course completion?',
        answer: 'Yes, graduates receive an academy completion certificate upon fulfilling all practical and theoretical requirements.',
    },
    {
        question: 'How can I book a salon appointment or visit the academy?',
        answer: 'You can book directly through our Contact page, call us, or visit Sai Beauty Parlour & Training Center in Simara.',
    },
];

const AboutPage = () => {
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const storyImage = imageUrl('course1.webp');
    const founder = imageUrl('sanu1.webp');

    const toggleFaq = (index: number) => {
        setOpenFaq((current) => (current === index ? null : index));
    };

    return (
        <div className="min-h-screen bg-white text-black antialiased font-sans">
            <SEO
                title="About Sai Beauty Parlour | Simara, Nepal"
                description="Learn about Sai Beauty Parlour & Training Center in Simara. Discover our story, dedicated beauty professionals, salon values, and commitment to excellence."
                url="https://saibeautyparlour.com.np/about"
            />
            <NavBar />

            <main className="bg-white">
                {/* =====================================================
                    HERO BANNER
                ====================================================== */}
                <section className="relative flex h-[70vh] min-h-[500px] w-full items-center justify-start overflow-hidden bg-stone-900">
                    <div className="absolute inset-0 bg-stone-800">
                        <img
                            src={imageUrl('parlour_frontimg.webp')}
                            srcSet={`${imageUrl('parlour_frontimg-mobile.webp')} 768w, ${imageUrl('parlour_frontimg.webp')} 1920w`}
                            sizes="100vw"
                            alt="Sai Beauty Parlour Front View"
                            className="absolute inset-0 h-full w-full object-cover"
                            loading="eager"
                            fetchPriority="high"
                            decoding="async"
                        />
                    </div>

                    <div className="absolute inset-0 bg-gray-900/50 mix-blend-multiply" />

                    <div className="content-container relative z-10">
                        <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-7xl">
                            About The Salon
                        </h1>
                        <p className="mb-4 text-lg font-medium text-gray-200 md:text-xl">
                            About / Sai Beauty Parlour &amp; Training Center
                        </p>
                    </div>
                </section>

                {/* =====================================================
                    1. OUR STORY
                ====================================================== */}
                <section className="w-full border-t border-gray-200 bg-white py-20 text-black sm:py-24">
                    <div className="content-container">
                        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
                            <div className="flex flex-col lg:col-span-6">
                                <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-gray-800">OUR STORY</h4>

                                <h2 className="mb-6 font-serif text-3xl leading-tight text-gray-900 md:text-4xl lg:text-5xl">
                                    15+ Years of Beauty Experience
                                </h2>

                                <p className="mb-8 text-sm leading-relaxed text-gray-600 md:text-base">
                                    With over 15 years of experience in the beauty industry, Sai Beauty Parlour is passionate about providing quality beauty care that ensures customer satisfaction. Since our establishment in 2010 at Airport Road, Simara, we have been able to build a good reputation based on personal attention and the needs of our clients.
                                    We provide services to all the ladies in Simara and surrounding areas, and appreciate their trust in us through their return visits and referrals. Our aim is to make each client feel special and help the ladies feel good about themselves by using our experienced staff and products at an affordable price.
                                </p>

                                <div className="border-t border-gray-200 pt-6">
                                    <h2 className="mb-4 font-serif text-2xl leading-tight text-gray-900 md:text-3xl">
                                        Our Journey
                                    </h2>

                                    <p className="text-sm leading-relaxed text-gray-600 md:text-base">
                                        Our journey into the beauty industry started even before we opened Sai Beauty Parlour in 2010. We were passionate about beauty and had many years of experience, which we used to open a small beauty parlour on Airport Road in Simara.
                                        Over the years, with the help of our lovely clients' trust and referrals, we grew and were able to improve our facilities and create a comfortable salon for everyone.
                                        We continue with the same passion today, offering personal beauty care and striving for customer satisfaction. It is our aim to maintain the trust we have built over the years and make our salon a place where every woman feels valued, at ease, and beautiful.
                                    </p>
                                </div>
                            </div>

                            <div className="lg:col-span-6">
                                <div className="aspect-[4/5] w-full overflow-hidden rounded-sm bg-[#FAF8F5]">
                                    <img
                                        src={storyImage}
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                        alt="Beauty artist working with a client at Sai Beauty Parlour"
                                        className="h-full w-full object-cover object-top"
                                        width={800}
                                        height={600}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="mt-14 grid grid-cols-1 gap-8 border-t border-neutral-200 pt-10 md:grid-cols-2">
                            <div>
                                <h3 className="mb-1.5 text-sm font-bold text-gray-900 md:text-base">
                                    Philosophy &amp; Mission
                                </h3>
                                <p className="text-sm leading-relaxed text-gray-600 md:text-base">
                                    To help women feel good about themselves and to assist aspiring artists towards a rewarding career.
                                </p>
                            </div>

                            <div>
                                <h3 className="mb-1.5 text-sm font-bold text-gray-900 md:text-base">
                                    Commitment to Quality
                                </h3>
                                <p className="text-sm leading-relaxed text-gray-600 md:text-base">
                                    We provide salon services and hands-on training using trusted products, up-to-date techniques and personal attention at reasonable prices.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* =====================================================
                    2. FOUNDER & VISIONARY
                ====================================================== */}
                <section className="w-full bg-white text-black py-20 sm:py-24 border-t border-gray-200">
                    <div className="content-container grid grid-cols-1 md:grid-cols-12 items-center gap-12 lg:gap-16">
                        <div className="md:col-span-5">
                            <div className="aspect-square w-full bg-gray-100 rounded-md overflow-hidden shadow-md">
                                <img
                                    src={founder}
                                    alt="Sanu Lama, Founder of Sai Beauty Parlour"
                                    className="w-full h-full object-cover object-top"
                                    width={560}
                                    height={560}
                                    loading="lazy"
                                    decoding="async"
                                />
                            </div>
                        </div>

                        <div className="md:col-span-7 flex flex-col justify-center">
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-900 mb-2">
                                Founder &amp; Visionary
                            </p>

                            <h2 className="text-3xl md:text-4xl text-gray-900 leading-tight mb-1">
                                Sanu Lama
                            </h2>

                            <p className="mb-6 text-xs font-bold uppercase tracking-wider text-gray-500">
                                Beauty Artist &amp; Educator
                            </p>

                            <p className="text-sm md:text-base leading-relaxed text-gray-600 mb-7 max-w-2xl">
                                With over 15 years of experience in professional beauty services and education, Sanu has made it her life&apos;s mission to elevate beauty education in Nepal. Her journey began in a small salon chair, where she discovered her passion for transforming clients&apos; confidence through beauty. Today, she leads a thriving academy dedicated to nurturing the next generation of beauty professionals.
                            </p>

                            <blockquote className="border-l-2 border-gray-900 pl-5 py-1 mb-7 max-w-2xl">
                                <p className="font-serif italic text-base md:text-lg text-gray-800 leading-relaxed">
                                    &ldquo;Beauty is not just about appearance—it&apos;s about empowering individuals to feel confident, capable, and celebrated.&rdquo;
                                </p>
                            </blockquote>

                            <div className="border-t border-gray-200 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                                {[
                                    {
                                        title: '15+ Years Experience',
                                        subtitle: 'Professional beauty industry',
                                    },
                                    {
                                        title: 'Certified Educator',
                                        subtitle: 'International beauty standards',
                                    },
                                    {
                                        title: 'Award-Winning Work',
                                        subtitle: 'Multiple industry recognitions',
                                    },
                                    {
                                        title: 'Bridal Specialist',
                                        subtitle: 'Expertise in wedding beauty',
                                    },
                                ].map((item) => (
                                    <div key={item.title} className="flex items-start gap-2">
                                        <FiCheck className="w-4 h-4 text-gray-900 mt-0.5 shrink-0" aria-hidden="true" />
                                        <div>
                                            <p className="text-xs sm:text-sm font-bold text-gray-900 leading-snug">
                                                {item.title}
                                            </p>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                {item.subtitle}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* =====================================================
                    3. OUR TRAINING APPROACH & COURSES CTA
                ====================================================== */}
                <section className="w-full bg-white text-black py-20 sm:py-24 border-t border-gray-200">
                    <div className="content-container">
                        <div className="text-center max-w-2xl mx-auto mb-14">
                            <p className="text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-3">
                                How We Teach
                            </p>
                            <h2 className="text-3xl md:text-4xl lg:text-5xl text-gray-900 leading-tight mb-4">
                                Learn. Practice. Grow.
                            </h2>
                            <p className="text-gray-600 text-sm md:text-base leading-relaxed">
                                We believe beauty education goes beyond theory. Our training focuses on developing practical skills, building confidence, and preparing students for professional opportunities.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-10">
                            {trainingStages.map((stage) => (
                                <div key={stage.number} className="flex flex-col items-center text-center">
                                    <div className="w-full aspect-[16/10] bg-gray-100 rounded-sm overflow-hidden mb-5">
                                        <img
                                            src={imageUrl(stage.image)}
                                            alt={stage.alt}
                                            className={`w-full h-full object-cover ${stage.number === '03' ? 'object-top' : ''}`}
                                            width={480}
                                            height={300}
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </div>
                                    <span className="text-[11px] font-bold uppercase tracking-widest text-gray-400 mb-1.5 tabular-nums">
                                        {stage.number}
                                    </span>
                                    <h3 className="text-xl font-serif font-medium text-gray-900 mb-2 leading-snug">
                                        {stage.title}
                                    </h3>
                                    <p className="text-gray-600 text-xs sm:text-sm leading-relaxed max-w-xs">
                                        {stage.description}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-14 pt-10 border-t border-gray-200 text-center max-w-xl mx-auto">
                            <h3 className="text-xl md:text-2xl font-serif text-gray-900 mb-2">
                                Ready to start learning?
                            </h3>
                            <p className="text-gray-600 text-xs sm:text-sm leading-relaxed mb-6">
                                Explore our training programs and find the course that matches your interests.
                            </p>
                            <Link
                                to="/course"
                                className="inline-flex items-center px-6 py-2.5 bg-white text-gray-900 text-xs font-bold rounded border border-gray-300 hover:bg-gray-50 hover:border-gray-400 transition-colors group"
                            >
                                Explore All Courses
                                <svg
                                    className="ml-1.5 w-3.5 h-3.5 text-gray-900 group-hover:translate-x-0.5 transition-transform"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                                </svg>
                            </Link>
                        </div>
                    </div>
                </section>

                {/* =====================================================
                    4. FREQUENTLY ASKED QUESTIONS
                ====================================================== */}
                <section className="w-full bg-white text-black py-20 sm:py-24 border-t border-gray-200">
                    <div className="content-container grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
                        <div className="lg:col-span-4">
                            <p className="text-[11px] font-bold uppercase tracking-widest text-gray-500 mb-3">
                                Common Questions
                            </p>
                            <h2 className="text-3xl md:text-4xl text-gray-900 leading-tight mb-4">
                                Frequently Asked Questions
                            </h2>
                            <p className="text-xs sm:text-sm leading-relaxed text-gray-600 max-w-xs">
                                Clear answers on joining our training center, hands-on practice, certification, and salon bookings.
                            </p>
                        </div>

                        <div className="lg:col-span-8">
                            <div className="bg-white border border-gray-200 rounded-sm divide-y divide-gray-200">
                                {faqData.map((faq, index) => {
                                    const isOpen = openFaq === index;
                                    return (
                                        <div key={faq.question}>
                                            <button
                                                type="button"
                                                onClick={() => toggleFaq(index)}
                                                aria-expanded={isOpen}
                                                className="flex w-full items-center justify-between gap-6 px-6 py-5 text-left transition-colors hover:bg-gray-50/60 cursor-pointer"
                                            >
                                                <span className="text-sm font-bold text-gray-900">
                                                    {faq.question}
                                                </span>
                                                <span className="shrink-0 text-base font-medium text-gray-500 leading-none">
                                                    {isOpen ? '−' : '+'}
                                                </span>
                                            </button>

                                            {isOpen && (
                                                <div className="px-6 pb-5 pr-12">
                                                    <p className="text-xs sm:text-sm leading-relaxed text-gray-600">
                                                        {faq.answer}
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>

                {/* =====================================================
                    5. FINAL CTA
                ====================================================== */}
                <section className="w-full bg-white text-black py-24 text-center border-t border-gray-200">
                    <div className="content-container">
                        <h2 className="mb-4 text-3xl md:text-4xl text-gray-900">
                            Ready to begin your beauty journey?
                        </h2>

                        <p className="mx-auto mb-8 max-w-lg text-gray-600 text-sm md:text-base leading-relaxed">
                            Join our community of passionate beauty professionals and
                            discover your artistic potential.
                        </p>

                        <div className="flex flex-wrap items-center justify-center gap-4">
                            <Link
                                to="/contact"
                                className="px-6 py-2.5 bg-pink-600 hover:bg-pink-700 text-white text-xs font-bold rounded transition-colors tracking-wide"
                            >
                                Book Appointment
                            </Link>

                            <Link
                                to="/course"
                                className="px-6 py-2.5 bg-white border border-gray-300 hover:bg-gray-50 text-gray-900 text-xs font-bold rounded transition-colors tracking-wide"
                            >
                                Explore Training Courses
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default AboutPage;
