import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { imageUrl } from '../assets';

type AutoplayHandle = {
    play: () => void;
    stop: () => void;
    reset: () => void;
};

const heroSlides = [
    {
        image: imageUrl('parlour_frontimg.webp'),
        mobileImage: imageUrl('parlour_frontimg-mobile.webp'),
        alt: 'Sai Beauty Parlour',
        heading: (
            <>
                Transform <br />
                yourself at Sai
                <br />
                Beauty Parlour
            </>
        ),
        paragraph:
            'We bring out your natural radiance with expert care and premium treatments. Step into our sanctuary and experience the transformation you deserve.',
        primaryCta: { to: '/contact', label: 'Book now' },
        secondaryCta: { to: '/services/hair', label: 'Our services' },
    },
    {
        image: imageUrl('team1.webp'),
        mobileImage: imageUrl('team1-mobile.webp'),
        alt: 'Beauty Training Courses',
        heading: (
            <>
                Master the Art of
                <br />
                Professional
                <br />
                Beauty
            </>
        ),
        paragraph:
            'Enroll in our industry-leading beauty training courses. From basic techniques to advanced artistry, learn hands-on from experienced professionals in a real salon environment.',
        primaryCta: { to: '/about', label: 'Meet the team' },
        secondaryCta: { to: '/gallery', label: 'View our work' },
    },
    {
        image: imageUrl('training1.webp'),
        mobileImage: imageUrl('training1-mobile.webp'),
        alt: 'Certificate Distribution',
        heading: (
            <>
                Certified
                <br />
                Excellence in
                <br />
                Beauty
            </>
        ),
        paragraph:
            'Graduate with a professionally recognized certificate that opens doors to your dream career. Our accredited programs prepare you for success in the beauty industry.',
        primaryCta: { to: '/course?enroll=true', label: 'Enroll now' },
        secondaryCta: { to: '/course', label: 'See courses' },
    },
];

const HeroSlider = () => {
    const autoplayRef = useRef<AutoplayHandle | null>(null);
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [canScrollPrev, setCanScrollPrev] = useState(false);
    const [canScrollNext, setCanScrollNext] = useState(true);
    const [showNavButtons, setShowNavButtons] = useState(() =>
        typeof window !== 'undefined' ? window.matchMedia('(min-width: 769px)').matches : false
    );

    useEffect(() => {
        const mediaQuery = window.matchMedia('(min-width: 769px)');
        const handleChange = () => setShowNavButtons(mediaQuery.matches);

        handleChange();
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);

    const [emblaRef, emblaApi] = useEmblaCarousel(
        {
            loop: false,
            align: 'start',
            skipSnaps: false,
            dragFree: false,
            slidesToScroll: 1,
            duration: 18,
        },
        [
            Autoplay({
                delay: 6000,
                stopOnInteraction: false,
                stopOnMouseEnter: false,
                playOnInit: true,
                stopOnFocusIn: false,
            }),
        ]
    );

    useEffect(() => {
        if (!emblaApi) return;

        autoplayRef.current = emblaApi.plugins().autoplay as AutoplayHandle;

        const onSelect = () => {
            setSelectedIndex(emblaApi.selectedScrollSnap());
            setCanScrollPrev(emblaApi.canScrollPrev());
            setCanScrollNext(emblaApi.canScrollNext());
        };

        emblaApi.on('select', onSelect);
        emblaApi.on('reInit', onSelect);
        onSelect();

        return () => {
            emblaApi.off('select', onSelect);
            emblaApi.off('reInit', onSelect);
        };
    }, [emblaApi]);

    const scrollPrev = useCallback(() => {
        if (!emblaApi || !emblaApi.canScrollPrev()) return;
        emblaApi.scrollPrev();
        autoplayRef.current?.reset();
    }, [emblaApi]);

    const scrollNext = useCallback(() => {
        if (!emblaApi || !emblaApi.canScrollNext()) return;
        emblaApi.scrollNext();
        autoplayRef.current?.reset();
    }, [emblaApi]);

    const goToSlide = useCallback(
        (index: number) => {
            if (!emblaApi || index === selectedIndex) return;
            emblaApi.scrollTo(index);
            autoplayRef.current?.reset();
        },
        [emblaApi, selectedIndex]
    );

    return (
        <section
            className="relative w-full h-screen min-h-[500px] overflow-hidden select-none"
            aria-roledescription="carousel"
            aria-label="Hero showcase"
            onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') scrollPrev();
                if (e.key === 'ArrowRight') scrollNext();
            }}
        >
            {/* Slidable Viewport */}
            <div
                className="w-full h-full overflow-hidden cursor-grab active:cursor-grabbing"
                ref={emblaRef}
            >
                <div className="flex h-full will-change-transform">
                    {heroSlides.map((slide, idx) => {
                        const HeadingTag = idx === selectedIndex ? 'h1' : 'h2';

                        return (
                            <div
                                key={idx}
                                className="relative flex-none w-full h-full flex flex-col items-center justify-center"
                            >
                                {/* Background Image */}
                                <div className="absolute inset-0 z-0 pointer-events-none">
                                    <img
                                        src={slide.image}
                                        srcSet={`${slide.mobileImage} 768w, ${slide.image} 1920w`}
                                        sizes="100vw"
                                        alt={slide.alt}
                                        className="w-full h-full object-cover"
                                        loading="eager"
                                        fetchPriority={idx === 0 ? 'high' : 'low'}
                                        decoding="async"
                                        draggable={false}
                                    />
                                    {/* Dark overlay for text readability */}
                                    <div className="absolute inset-0 bg-gray-900/50 mix-blend-multiply" />
                                </div>

                                {/* Slide Content */}
                                <div className="relative z-10 text-center max-w-4xl mx-auto px-4 sm:px-6 min-[769px]:px-20">
                                    <div className="mb-6 w-full max-w-3xl mx-auto">
                                        <HeadingTag
                                            className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-white mb-4 leading-tight"
                                            style={idx === selectedIndex ? { fontFamily: 'Playfair Display, Georgia, serif' } : undefined}
                                        >
                                            {slide.heading}
                                        </HeadingTag>
                                    </div>

                                    <p className="text-white text-base sm:text-lg mb-10 max-w-2xl mx-auto font-medium leading-relaxed px-4">
                                        {slide.paragraph}
                                    </p>

                                    <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-4">
                                        <Link
                                            to={slide.primaryCta.to}
                                            className="px-6 py-2.5 bg-white text-gray-900 text-sm font-semibold rounded-md hover:bg-gray-100 transition-colors shadow-sm"
                                        >
                                            {slide.primaryCta.label}
                                        </Link>
                                        <Link
                                            to={slide.secondaryCta.to}
                                            className="px-6 py-2.5 border border-white/60 text-white text-sm font-semibold rounded-md hover:bg-white/10 transition-colors"
                                        >
                                            {slide.secondaryCta.label}
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Manual Navigation Arrows (removed on 768px and below) */}
            {showNavButtons && (
                <>
                    <button
                        type="button"
                        onClick={scrollPrev}
                        disabled={!canScrollPrev}
                        aria-label="Previous slide"
                        className={`hidden min-[769px]:flex absolute left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/35 backdrop-blur-sm border border-white/20 items-center justify-center text-white transition-all duration-200 ${canScrollPrev
                            ? 'hover:bg-black/55 cursor-pointer opacity-100'
                            : 'opacity-30 cursor-not-allowed'
                            }`}
                    >
                        <FiChevronLeft className="w-6 h-6" />
                    </button>

                    <button
                        type="button"
                        onClick={scrollNext}
                        disabled={!canScrollNext}
                        aria-label="Next slide"
                        className={`hidden min-[769px]:flex absolute right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-black/35 backdrop-blur-sm border border-white/20 items-center justify-center text-white transition-all duration-200 ${canScrollNext
                            ? 'hover:bg-black/55 cursor-pointer opacity-100'
                            : 'opacity-30 cursor-not-allowed'
                            }`}
                    >
                        <FiChevronRight className="w-6 h-6" />
                    </button>
                </>
            )}

            {/* Slide Indicators */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
                {heroSlides.map((_, idx) => (
                    <button
                        key={idx}
                        type="button"
                        onClick={() => goToSlide(idx)}
                        className={`transition-all duration-300 rounded-full cursor-pointer ${selectedIndex === idx
                            ? 'w-8 h-2.5 bg-white'
                            : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/70'
                            }`}
                        aria-label={`Go to slide ${idx + 1}`}
                        aria-current={selectedIndex === idx ? 'true' : undefined}
                    />
                ))}
            </div>
        </section>
    );
};

export default HeroSlider;
