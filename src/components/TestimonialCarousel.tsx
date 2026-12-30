import { useCallback, useEffect, useRef, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import {
    FiChevronLeft,
    FiChevronRight,
    FiMaximize2,
    FiPause,
    FiPlay,
    FiVolume2,
    FiVolumeX,
} from 'react-icons/fi';
import { FaPaintbrush } from 'react-icons/fa6';
import { imageUrl, videoUrl } from '../assets';

export interface TestimonialVideoItem {
    id: string;
    videoSrc: string;
    posterSrc: string;
    clientName: string;
    clientRole?: string;
    service: string;
    quote?: string;
    rating?: number;
}

/**
 * Reusable testimonial video list.
 * Append additional client video objects here as new testimonials are recorded.
 */
export const testimonialVideos: TestimonialVideoItem[] = [
    {
        id: 'sandhya-bajracharya',
        videoSrc: videoUrl('testimonial.mp4'),
        posterSrc: imageUrl('testimonial.webp'),
        clientName: 'Dr. Sandhya Bajracharya',
        clientRole: 'Client',
        service: 'Party Makeup',
        quote: 'I wanted something elegant but not overdone and they did it perfectly. The make up suited me beautifully and made me feel great.',
        rating: 5,
    },
    {
        id: 'testimonial-2',
        videoSrc: videoUrl('testimonial2.mp4'),
        posterSrc: imageUrl('testimonial2-poster.webp'),
        clientName: 'Aarati Shrestha',
        clientRole: 'Client',
        service: 'Bridal Makeup',
        quote: 'My bridal make-up stayed elegant and natural throughout the day. They understood exactly what I wanted and made me feel very confident for my day.',
        rating: 5,
    },
    {
        id: 'testimonial-3',
        videoSrc: videoUrl('testimonial3.mp4'),
        posterSrc: imageUrl('testimonial3-poster.webp'),
        clientName: 'Puja Gurung',
        clientRole: 'Client',
        service: 'Reception Makeup',
        quote: 'I got so many compliments on my reception look. My make-up was gorgeous and balanced and lasted all night long.',
        rating: 5,
    },
    {
        id: 'testimonial-4',
        videoSrc: videoUrl('testimonial4.mp4'),
        posterSrc: imageUrl('testimonial4-poster.webp'),
        clientName: 'Sangita Tamang',
        clientRole: 'Client',
        service: 'Hair Color',
        quote: 'My hair color turned out exactly like I wanted. It looks very nice and natural. The team gave me some great tips to keep it up.',
        rating: 5,
    },
    {
        id: 'testimonial-5',
        videoSrc: videoUrl('testimonial5.mp4'),
        posterSrc: imageUrl('testimonial5-poster.webp'),
        clientName: 'Nisha Karki',
        clientRole: 'Client',
        service: 'Bridal Makeup',
        quote: 'My bridal makeup was flawless and felt good all day. I felt graceful and beautiful in all the pictures on my special day.',
        rating: 5,
    },
];

interface TestimonialCarouselProps {
    items?: TestimonialVideoItem[];
}

const TestimonialCarousel = ({ items = testimonialVideos }: TestimonialCarouselProps) => {
    const sectionRef = useRef<HTMLDivElement | null>(null);
    const itemsRef = useRef(items);
    itemsRef.current = items;

    const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
    const pauseButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

    const [selectedIndex, setSelectedIndex] = useState(0);
    const [playingId, setPlayingId] = useState<string | null>(null);
    const [isMuted, setIsMuted] = useState(false);
    const [fullscreenId, setFullscreenId] = useState<string | null>(null);

    const hasMultiple = items.length > 1;
    const activeItem = items[selectedIndex] ?? items[0];

    const [emblaRef, emblaApi] = useEmblaCarousel({
        loop: true,
        align: 'start',
        skipSnaps: false,
        dragFree: false,
        containScroll: false,
        slidesToScroll: 1,
        duration: 30,
    });

    const pauseAllVideos = useCallback((exceptId?: string) => {
        let pausedActive = false;
        Object.entries(videoRefs.current).forEach(([id, videoEl]) => {
            if (id !== exceptId && videoEl && !videoEl.paused) {
                videoEl.pause();
                pausedActive = true;
            }
        });
        if (!exceptId || pausedActive) {
            setPlayingId((prev) => (prev && prev !== exceptId ? null : prev));
        }
    }, []);

    useEffect(() => {
        if (!emblaApi) return;

        const onSelect = () => {
            const nextIndex = emblaApi.selectedScrollSnap();
            setSelectedIndex(nextIndex);
            pauseAllVideos(itemsRef.current[nextIndex]?.id);
        };

        emblaApi.on('select', onSelect);
        onSelect();

        return () => {
            emblaApi.off('select', onSelect);
        };
    }, [emblaApi, pauseAllVideos]);

    // Sync fullscreen state when native fullscreen enters/exits
    useEffect(() => {
        const handleFullscreenChange = () => {
            const fsElement = document.fullscreenElement;
            if (!fsElement) {
                setFullscreenId(null);
                return;
            }
            const matchedEntry = Object.entries(videoRefs.current).find(
                ([, el]) => el === fsElement
            );
            setFullscreenId(matchedEntry ? matchedEntry[0] : null);
        };

        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    // Pause any active video when the carousel section scrolls out of view
    useEffect(() => {
        const target = sectionRef.current;
        if (!target) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) {
                        pauseAllVideos();
                    }
                });
            },
            { threshold: 0 }
        );

        observer.observe(target);
        return () => observer.unobserve(target);
    }, [pauseAllVideos]);

    const scrollPrev = useCallback(() => {
        if (!emblaApi) return;
        emblaApi.scrollPrev();
    }, [emblaApi]);

    const scrollNext = useCallback(() => {
        if (!emblaApi) return;
        emblaApi.scrollNext();
    }, [emblaApi]);

    const goToSlide = useCallback(
        (index: number) => {
            if (!emblaApi) return;
            emblaApi.scrollTo(index);
        },
        [emblaApi]
    );

    const handlePlay = useCallback(
        async (id: string, focusPauseControl = false) => {
            const videoEl = videoRefs.current[id];
            if (!videoEl) return;

            pauseAllVideos(id);

            try {
                await videoEl.play();
                setPlayingId(id);
                if (focusPauseControl) {
                    requestAnimationFrame(() => {
                        pauseButtonRefs.current[id]?.focus();
                    });
                }
            } catch {
                setPlayingId(null);
            }
        },
        [pauseAllVideos]
    );

    const handlePause = useCallback((id: string) => {
        const videoEl = videoRefs.current[id];
        if (videoEl && !videoEl.paused) {
            videoEl.pause();
        }
        setPlayingId((prev) => (prev === id ? null : prev));
    }, []);

    const togglePlay = useCallback(
        (id: string, focusPauseControl = false) => {
            const videoEl = videoRefs.current[id];
            if (!videoEl) return;

            if (videoEl.paused) {
                void handlePlay(id, focusPauseControl);
            } else {
                handlePause(id);
            }
        },
        [handlePause, handlePlay]
    );

    const toggleMute = useCallback(() => {
        setIsMuted((prev) => {
            const nextMuted = !prev;
            Object.values(videoRefs.current).forEach((videoEl) => {
                if (videoEl) {
                    videoEl.muted = nextMuted;
                }
            });
            return nextMuted;
        });
    }, []);

    const toggleFullscreen = useCallback((id: string) => {
        const videoEl = videoRefs.current[id];
        if (!videoEl) return;

        if (document.fullscreenElement === videoEl) {
            void document.exitFullscreen();
        } else if (videoEl.requestFullscreen) {
            void videoEl.requestFullscreen();
        }
    }, []);

    if (!activeItem) return null;

    return (
        <div
            ref={sectionRef}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center mb-12 md:mb-16"
            aria-roledescription="carousel"
            aria-label="Client video testimonials"
            onKeyDown={(e) => {
                if (!hasMultiple) return;
                if (e.key === 'ArrowLeft') scrollPrev();
                if (e.key === 'ArrowRight') scrollNext();
            }}
        >
            {/* Left Column: Editorial Heading, Active Quote & Carousel Controls */}
            <div className="lg:col-span-5 flex flex-col justify-center">
                <h4 className="text-xs font-bold uppercase tracking-wider text-gray-800 mb-3">
                    Client Stories
                </h4>
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-6">
                    Loved by our clients
                </h2>

                {activeItem.rating !== undefined && (
                    <div
                        className="flex text-gray-900 mb-5 gap-1"
                        aria-label={`${activeItem.rating} out of 5 stars`}
                    >
                        {Array.from({ length: activeItem.rating }).map((_, i) => (
                            <svg key={i} className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                        ))}
                    </div>
                )}

                {activeItem.quote && (
                    <blockquote className="text-xl md:text-2xl font-serif font-bold text-gray-900 mb-8 leading-relaxed">
                        "{activeItem.quote}"
                    </blockquote>
                )}

                {/* Client & Service Attribution */}
                <div className="flex items-center gap-4 mb-8">
                    <div>
                        <p className="font-bold text-sm text-gray-900">{activeItem.clientName}</p>
                        {activeItem.clientRole && (
                            <p className="text-[10px] text-gray-500 uppercase tracking-wider mt-0.5">
                                {activeItem.clientRole}
                            </p>
                        )}
                    </div>
                    <div className="h-8 w-px bg-gray-300 mx-2" />
                    <div className="flex items-center gap-1.5 font-bold text-sm tracking-tight text-gray-900">
                        <FaPaintbrush className="w-4 h-4" aria-hidden="true" />
                        <span>{activeItem.service}</span>
                    </div>
                </div>

                {/* Carousel Navigation Arrows & Pagination */}
                <div className="flex items-center justify-between pt-5 border-t border-gray-200">
                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            onClick={scrollPrev}
                            disabled={!hasMultiple}
                            aria-label="Previous testimonial"
                            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                                hasMultiple
                                    ? 'border-gray-300 text-gray-900 hover:bg-gray-50 hover:border-gray-400 cursor-pointer'
                                    : 'border-gray-200 text-gray-300 cursor-not-allowed'
                            }`}
                        >
                            <FiChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={scrollNext}
                            disabled={!hasMultiple}
                            aria-label="Next testimonial"
                            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-colors ${
                                hasMultiple
                                    ? 'border-gray-300 text-gray-900 hover:bg-gray-50 hover:border-gray-400 cursor-pointer'
                                    : 'border-gray-200 text-gray-300 cursor-not-allowed'
                            }`}
                        >
                            <FiChevronRight className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Pagination Dots */}
                        <div className="flex items-center gap-2" role="tablist" aria-label="Testimonial slides">
                            {items.map((_, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    role="tab"
                                    onClick={() => goToSlide(idx)}
                                    disabled={!hasMultiple}
                                    aria-label={`View testimonial ${idx + 1}`}
                                    aria-selected={selectedIndex === idx}
                                    className={`h-2 rounded-full transition-all duration-300 ${
                                        selectedIndex === idx
                                            ? 'w-6 bg-gray-900'
                                            : 'w-2 bg-gray-300 hover:bg-gray-500 cursor-pointer'
                                    } ${!hasMultiple ? 'cursor-default' : ''}`}
                                />
                            ))}
                        </div>

                        <span className="text-xs font-medium text-gray-500 tabular-nums">
                            {String(selectedIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                        </span>
                    </div>
                </div>
            </div>

            {/* Right Column: Vertical Video Carousel */}
            <div className="lg:col-span-7 min-w-0">
                <div
                    ref={emblaRef}
                    className={`relative overflow-hidden w-full ${hasMultiple ? 'cursor-grab active:cursor-grabbing' : ''}`}
                >
                    <div
                        className={`flex ${
                            !hasMultiple ? 'justify-center lg:justify-end' : ''
                        }`}
                    >
                        {items.map((item, idx) => {
                            const isPlaying = playingId === item.id;
                            const isFullscreen = fullscreenId === item.id;

                            return (
                                <div
                                    key={item.id}
                                    className={`flex-none w-[82%] max-w-[330px] sm:w-[320px] md:w-[340px] ${
                                        hasMultiple ? 'mr-4 sm:mr-6' : ''
                                    }`}
                                >
                                    <div className="relative aspect-[9/16] w-full bg-gray-900 rounded-sm overflow-hidden border border-gray-200 shadow-sm group">
                                        <video
                                            ref={(el) => {
                                                videoRefs.current[item.id] = el;
                                            }}
                                            className={`absolute inset-0 w-full h-full cursor-pointer ${
                                                isFullscreen ? 'object-contain' : 'object-cover'
                                            }`}
                                            playsInline
                                            preload="metadata"
                                            muted={isMuted}
                                            poster={item.posterSrc}
                                            aria-label={`Video testimonial from ${item.clientName}`}
                                            onPlay={() => {
                                                pauseAllVideos(item.id);
                                                setPlayingId(item.id);
                                            }}
                                            onPause={() => {
                                                setPlayingId((prev) => (prev === item.id ? null : prev));
                                            }}
                                            onEnded={() => {
                                                setPlayingId((prev) => (prev === item.id ? null : prev));
                                            }}
                                            onClick={() => {
                                                if (hasMultiple && idx !== selectedIndex) {
                                                    goToSlide(idx);
                                                }
                                                togglePlay(item.id);
                                            }}
                                        >
                                            <source src={item.videoSrc} type="video/mp4" />
                                            Your browser does not support the video tag.
                                        </video>

                                        {/* Subtle Bottom Readability Gradient */}
                                        <div
                                            className={`absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/75 via-black/30 to-transparent pointer-events-none transition-opacity duration-300 ${
                                                isPlaying ? 'opacity-70 group-hover:opacity-100' : 'opacity-100'
                                            }`}
                                        />

                                        {/* Center Play Trigger (when paused) */}
                                        {!isPlaying && (
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    if (hasMultiple && idx !== selectedIndex) {
                                                        goToSlide(idx);
                                                    }
                                                    void handlePlay(item.id, true);
                                                }}
                                                aria-label={`Play testimonial video from ${item.clientName}`}
                                                className="absolute inset-0 flex items-center justify-center group-hover:bg-black/15 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
                                            >
                                                <span className="w-14 h-14 bg-white text-gray-900 rounded-full flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                                                    <FiPlay className="w-5 h-5 ml-0.5 fill-current" aria-hidden="true" />
                                                </span>
                                            </button>
                                        )}

                                        {/* Card Footer Info & Accessible Media Controls */}
                                        <div className="absolute inset-x-0 bottom-0 z-10 p-4 flex items-end justify-between gap-3">
                                            <div className="min-w-0 pointer-events-none">
                                                <p className="text-white text-sm font-semibold truncate drop-shadow-sm">
                                                    {item.clientName}
                                                </p>
                                                <p className="text-white/80 text-[11px] uppercase tracking-wider truncate">
                                                    {item.service}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                                <button
                                                    ref={(el) => {
                                                        pauseButtonRefs.current[item.id] = el;
                                                    }}
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        togglePlay(item.id);
                                                    }}
                                                    aria-label={
                                                        isPlaying
                                                            ? `Pause testimonial video from ${item.clientName}`
                                                            : `Play testimonial video from ${item.clientName}`
                                                    }
                                                    aria-pressed={isPlaying}
                                                    className="w-9 h-9 rounded-full bg-black/55 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center hover:bg-black/75 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                                >
                                                    {isPlaying ? (
                                                        <FiPause className="w-4 h-4" aria-hidden="true" />
                                                    ) : (
                                                        <FiPlay className="w-4 h-4 ml-0.5" aria-hidden="true" />
                                                    )}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleMute();
                                                    }}
                                                    aria-label={isMuted ? 'Unmute testimonial video' : 'Mute testimonial video'}
                                                    aria-pressed={isMuted}
                                                    className="w-9 h-9 rounded-full bg-black/55 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center hover:bg-black/75 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                                >
                                                    {isMuted ? (
                                                        <FiVolumeX className="w-4 h-4" aria-hidden="true" />
                                                    ) : (
                                                        <FiVolume2 className="w-4 h-4" aria-hidden="true" />
                                                    )}
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleFullscreen(item.id);
                                                    }}
                                                    aria-label={`Toggle fullscreen for ${item.clientName} testimonial`}
                                                    className="w-9 h-9 rounded-full bg-black/55 backdrop-blur-sm border border-white/20 text-white flex items-center justify-center hover:bg-black/75 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                                >
                                                    <FiMaximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TestimonialCarousel;