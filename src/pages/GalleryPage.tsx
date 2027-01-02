import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { FaFacebook, FaInstagram, FaTiktok } from 'react-icons/fa6';
import SEO from '../components/SEO';
import { imageUrl } from '../assets';

const Gallery = () => {
    const [activeCategory, setActiveCategory] = useState<string | null>(null);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [slideDirection, setSlideDirection] = useState<'none' | 'next' | 'previous'>('none');
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [touchEnd, setTouchEnd] = useState<number | null>(null);
    const [imageAspectRatio, setImageAspectRatio] = useState<number | null>(null);
    const lightboxImageRef = useRef<HTMLImageElement>(null);
    const imageAnimationRef = useRef<Animation | null>(null);

    // Categories Data
    const categories = [
        {
            id: 'SBP',
            title: 'Our Works',
            coverImg: 'latest1.jpg',
            images: ['latest1.jpg', 'latest20.jpg', 'latest21.jpg','latest2.jpg','latest3.jpg', 'latest19.jpg', 'latest18.jpg', 'new7.jpg', 'latest4.jpg','new3.jpg','new6.jpg','latest5.jpg', 'latest28.jpg', 'sai1.jpg','latest8.jpg', 'latest9.jpg', 'latest10.jpg', 'sai3.jpg', 'latest13.jpg', 'latest12.jpg', 'latest14.jpg', 'latest15.jpg', 'latest16.jpg', 'latest17.jpg', 'latest24.jpg','latest25.jpg', 'new4.jpg']
        },
        {
            id: 'MOT',
            title: 'Events & Memories',
            coverImg: 'team1.jpg',
            images: ['team1.jpg', 'team2.jpg', 'team3.jpg', 'team5.jpg','team37.jpg', 'team38.jpg', 'team16.jpg', 'team18.jpg', 'team19.jpg', 'team20.jpg', 'team24.jpg', 'team25.jpg', 'team26.jpg', 'team27.jpg', 'team29.jpg', 'team30.jpg', 'team31.jpg', 'team32.jpg', 'team33.jpg', 'team34.jpg', 'team35.jpg', 'team36.jpg', 'team39.jpg', 'team40.jpg', 'team41.jpg',  'team9.jpg', 'team10.jpg', 'team11.jpg', 'team12.jpg', 'team13.jpg', 'team14.jpg', 'team15.jpg',]
        }
    ];

    // Handle initial load and browser back/forward (hashchange)
    useEffect(() => {
        const handleHashChange = () => {
            const hash = window.location.hash.replace('#', '');
            if (hash && categories.some(c => c.id === hash)) {
                setActiveCategory(hash);
            } else {
                setActiveCategory(null);
            }
        };

        // Check hash on initial load
        handleHashChange();

        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    useLayoutEffect(() => {
        const image = lightboxImageRef.current;
        if (
            !lightboxOpen ||
            slideDirection === 'none' ||
            !image ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }

        const previousAnimation = imageAnimationRef.current;
        const computedStyle = window.getComputedStyle(image);
        const currentX = previousAnimation && computedStyle.transform !== 'none'
            ? new DOMMatrixReadOnly(computedStyle.transform).m41
            : (slideDirection === 'next' ? 24 : -24) *
                (window.getComputedStyle(document.documentElement).direction === 'rtl' ? -1 : 1);
        const currentOpacity = previousAnimation ? Number(computedStyle.opacity) : 0.75;
        previousAnimation?.cancel();

        const animation = image.animate(
            [
                { transform: `translateX(${currentX}px)`, opacity: currentOpacity },
                { transform: 'translateX(0)', opacity: 1 },
            ],
            { duration: 180, easing: 'cubic-bezier(0.2, 0.75, 0.25, 1)' }
        );
        imageAnimationRef.current = animation;
        animation.onfinish = () => {
            if (imageAnimationRef.current === animation) {
                imageAnimationRef.current = null;
            }
        };
    }, [currentImageIndex, lightboxOpen, slideDirection]);

    // Handle keyboard navigation
    useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (!lightboxOpen) return;

            if (e.key === 'Escape') {
                setLightboxOpen(false);
            } else if (e.key === 'ArrowLeft') {
                goToPreviousImage();
            } else if (e.key === 'ArrowRight') {
                goToNextImage();
            }
        };

        document.addEventListener('keydown', handleKeyPress);
        return () => document.removeEventListener('keydown', handleKeyPress);
    }, [lightboxOpen, currentImageIndex]);

    const openLightbox = (index: number) => {
        setCurrentImageIndex(index);
        setSlideDirection('none');
        setLightboxOpen(true);
    };

    const closeLightbox = () => {
        imageAnimationRef.current?.cancel();
        imageAnimationRef.current = null;
        setLightboxOpen(false);
    };

    const goToNextImage = () => {
        if (!activeData) return;
        setSlideDirection('next');
        const nextIndex = (currentImageIndex + 1) % activeData.images.length;
        setCurrentImageIndex(nextIndex);
    };

    const goToPreviousImage = () => {
        if (!activeData) return;
        setSlideDirection('previous');
        const prevIndex = currentImageIndex === 0 ? activeData.images.length - 1 : currentImageIndex - 1;
        setCurrentImageIndex(prevIndex);
    };

    // Touch handlers for swipe navigation
    const handleTouchStart = (e: React.TouchEvent) => {
        setTouchEnd(null);
        setTouchStart(e.targetTouches[0].clientX);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        setTouchEnd(e.targetTouches[0].clientX);
    };

    const handleTouchEnd = () => {
        if (!touchStart || !touchEnd) return;

        const distance = touchStart - touchEnd;
        const isLeftSwipe = distance > 50;
        const isRightSwipe = distance < -50;

        if (isLeftSwipe) {
            goToNextImage();
        } else if (isRightSwipe) {
            goToPreviousImage();
        }
    };

    const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        const img = e.currentTarget;
        const ratio = img.naturalWidth / img.naturalHeight;
        setImageAspectRatio(ratio);
    };

    const activeData = categories.find(c => c.id === activeCategory);

    const handleCategorySelect = (categoryId: string) => {
        window.location.hash = categoryId;
    };

    const handleBackToCategories = () => {
        // Clear hash without triggering navigation jump
        window.history.pushState('', document.title, window.location.pathname + window.location.search);
        setActiveCategory(null);
    };

    return (
        <div className="min-h-screen bg-gray-50 text-black font-sans">
            <SEO
                title="Photo Gallery | Sai Beauty Parlour"
                description="Explore photos of our bridal makeup transformations, hair styling creations, and student training lab at Sai Beauty Parlour in Simara."
                url="https://saibeautyparlour.com.np/gallery"
            />
            {/* Header */}
            <NavBar />


            {/* Main Content */}
            <main className="min-h-screen">
                {/* Hero */}
                <section className="relative w-full h-[70vh] min-h-[500px] bg-stone-900 flex items-center justify-start overflow-hidden">
                    <div className="absolute inset-0 bg-stone-800">
                        {/* Background Image Placeholder */}
                        <img src={imageUrl('parlour_frontimg.webp')}
                            srcSet={`${imageUrl('parlour_frontimg-mobile.webp')} 768w, ${imageUrl('parlour_frontimg.webp')} 1920w`}
                            sizes="100vw"
                            alt="Sai Beauty Parlour Front View"
                            className="absolute inset-0 w-full h-full object-cover"
                            loading="eager"
                            fetchPriority="high"
                            decoding="async"
                        />
                    </div>
                    {/* Dark Overlay */}
                    <div className="absolute inset-0 bg-gray-900/50 mix-blend-multiply" />

                    <div className="relative z-10 content-container">
                        <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold text-white mb-4 tracking-tight">Gallery</h1>
                        <p className="text-lg md:text-xl text-gray-200 font-medium">Gallery / Sai Beauty Parlour &amp; Training Center</p>
                    </div>
                </section>

                {/* Categories or Images */}
                <section className="py-20 content-container">
                    {!activeCategory ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
                            {categories.map((category) => (
                                <div
                                    key={category.id}
                                    onClick={() => handleCategorySelect(category.id)}
                                    className="group cursor-pointer rounded-xl overflow-hidden bg-stone-800 aspect-[16/10] relative shadow-lg hover:shadow-2xl transition-all duration-300 transform"
                                >
                                    {/* Cover Image */}
                                    <div className="absolute inset-0 transition-transform duration-700 group-hover:scale-102">
                                        <img src={imageUrl(category.coverImg)}
                                            alt={category.title}
                                            className="w-full h-full object-cover"
                                            width="640"
                                            height="400"
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </div>

                                    {/* Keep image overlay dark and reveal title on hover */}
                                    <div className="absolute inset-0 transition-colors duration-300 flex items-center justify-center bg-black/20 group-hover:bg-black/30">
                                        <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white z-10 tracking-wide text-center px-4 transition-opacity duration-300">
                                            {category.title}
                                        </h3>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : activeData ? (
                        <div className="animate-fade-in text-center md:text-left">
                            <button
                                onClick={handleBackToCategories}
                                className="mb-12 inline-flex items-center text-gray-600 hover:text-black font-semibold transition-colors group"
                            >
                                <svg className="w-5 h-5 mr-2 transform group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Back to Gallery Categories
                            </button>

                            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-16 text-gray-900">{activeData.title}</h2>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                                {activeData.images.map((imageName, idx) => (
                                    <div
                                        key={idx}
                                        className="aspect-square bg-stone-200 rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden group cursor-pointer"
                                        onClick={() => openLightbox(idx)}
                                    >
                                        <img src={imageUrl(imageName)}
                                            alt={`${activeData.title} ${idx + 1}`}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            width="400"
                                            height="400"
                                            loading={idx < 6 ? "eager" : "lazy"}
                                            decoding="async"
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* See More on Social Media Section */}
                            <section className="w-full bg-gradient-to-r from-yellow-50 to-green-50 py-16 px-4 sm:px-6 lg:px-8 rounded-lg mt-16">
                                <div className="max-w-4xl mx-auto text-center">
                                    <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                                        {activeCategory === 'MOT' ? 'Relive Our Special Moments' : 'See More of Our Services'}
                                    </h3>
                                    <p className="text-gray-600 text-lg mb-10 max-w-2xl mx-auto">
                                        {activeCategory === 'MOT' 
                                            ? 'Follow us on social media to see more exclusive event photos, team celebrations, and memorable moments'
                                            : 'Follow us on social media for more stunning transformations and exclusive behind-the-scenes content'
                                        }
                                    </p>

                                    <div className="flex flex-wrap justify-center items-center gap-3 sm:gap-3.5">
                                        <a href="https://www.facebook.com/saibeautiparlour.simara" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center justify-center gap-2.5 px-5 py-2.5 bg-white text-[#18181B] border border-[rgba(24,24,27,0.14)] hover:border-[rgba(24,24,27,0.35)] rounded-[6px] shadow-[0_1px_2px_rgba(24,24,27,0.05)] text-sm font-medium whitespace-nowrap transition-all duration-200 hover:-translate-y-[1px]">
                                            <FaFacebook className="w-4 h-4 text-[#18181B] transition-colors duration-200 group-hover:text-[#1877F2]" />
                                            <span>Facebook</span>
                                        </a>
                                        <a href="https://www.instagram.com/saibeautiparlour/?hl=en" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center justify-center gap-2.5 px-5 py-2.5 bg-white text-[#18181B] border border-[rgba(24,24,27,0.14)] hover:border-[rgba(24,24,27,0.35)] rounded-[6px] shadow-[0_1px_2px_rgba(24,24,27,0.05)] text-sm font-medium whitespace-nowrap transition-all duration-200 hover:-translate-y-[1px]">
                                            <FaInstagram className="w-4 h-4 text-[#18181B] transition-colors duration-200 group-hover:text-[#E4405F]" />
                                            <span>Instagram</span>
                                        </a>
                                        <a href="https://www.tiktok.com/@saibeautyparlour" target="_blank" rel="noopener noreferrer" className="group inline-flex items-center justify-center gap-2.5 px-5 py-2.5 bg-white text-[#18181B] border border-[rgba(24,24,27,0.14)] hover:border-[rgba(24,24,27,0.35)] rounded-[6px] shadow-[0_1px_2px_rgba(24,24,27,0.05)] text-sm font-medium whitespace-nowrap transition-all duration-200 hover:-translate-y-[1px]">
                                            <FaTiktok className="w-4 h-4 text-[#18181B] transition-colors duration-200 group-hover:text-black" />
                                            <span>TikTok</span>
                                        </a>
                                    </div>
                                </div>
                            </section>
                        </div>
                    ) : null}
                </section>
            </main>

            {/* Footer */}
            <Footer />

            {/* Lightbox Modal */}
            {lightboxOpen && activeData && (
                <div
                    className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
                    onClick={closeLightbox}
                >
                    {/* Close Button */}
                    <button
                        onClick={closeLightbox}
                        className="absolute top-4 right-4 z-10 w-10 h-10 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>

                    <div
                        className="relative max-w-6xl max-h-full w-full h-full flex items-center justify-center"
                        onTouchStart={handleTouchStart}
                        onTouchMove={handleTouchMove}
                        onTouchEnd={handleTouchEnd}
                    >
                        {/* Previous Button */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                goToPreviousImage();
                            }}
                            className="absolute left-2 md:-left-16 z-10 w-10 h-10 md:w-12 md:h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors cursor-pointer"
                        >
                            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>

                        {/* Main Image Container */}
                        <div
                            className={`${imageAspectRatio && imageAspectRatio < 1 ? 'max-w-lg max-h-[50vh]' : 'max-w-4xl max-h-[90vh]'} w-full flex items-center justify-center`}
                            onClick={(e) => e.stopPropagation()}
                            onTouchStart={handleTouchStart}
                            onTouchMove={handleTouchMove}
                            onTouchEnd={handleTouchEnd}
                        >
                            <img
                                ref={lightboxImageRef}
                                src={imageUrl(activeData.images[currentImageIndex])}
                                alt={`${activeData.title} ${currentImageIndex + 1}`}
                                onLoad={handleImageLoad}
                                className="w-auto h-auto max-w-full max-h-full object-contain rounded-lg shadow-2xl"
                                decoding="async"
                            />
                        </div>

                        {/* Next Button */}
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                goToNextImage();
                            }}
                            className="absolute right-2 md:-right-16 z-10 w-10 h-10 md:w-12 md:h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors cursor-pointer"
                        >
                            <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>

                    {/* Image Counter */}
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white/20 px-4 py-2 rounded-full text-white text-sm">
                        {currentImageIndex + 1} / {activeData.images.length}
                    </div>

                    {/* Mobile Swipe Hint */}
                    <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 text-white/70 text-xs md:hidden">
                        Swipe to navigate
                    </div>
                </div>
            )}
        </div>
    );
};

export default Gallery;