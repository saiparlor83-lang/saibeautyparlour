import { useState, useEffect, useMemo, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import NavBar from '../components/NavBar';
import Footer from '../components/Footer';
import { courseData } from '../data/CourseData';
import SEO from '../components/SEO';
import { imageUrl } from '../assets';
import {
  FiBook, FiUsers, FiStar, FiActivity,
  FiBriefcase, FiCheckCircle, FiSearch,
  FiChevronRight, FiFilter, FiX
} from 'react-icons/fi';


// WhatsApp Message Handler
const openWhatsApp = (message: string) => {
  const phoneNumber = '9811168383';
  const encodedMessage = encodeURIComponent(message);
  window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
};

const parseDurationInDays = (durationStr: string): number => {
  const num = parseFloat(durationStr) || 0;
  const lower = durationStr.toLowerCase();
  if (lower.includes('month')) return num * 30;
  if (lower.includes('week')) return num * 7;
  if (lower.includes('day')) return num;
  return num;
};

const CoursePage = () => {
  // Course Filtering & Display States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseType, setSelectedCourseType] = useState('All');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedProgramLevel, setSelectedProgramLevel] = useState('All');
  const [sortBy, setSortBy] = useState('A to Z');
  const [visibleCount, setVisibleCount] = useState(9);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const courseResultsRef = useRef<HTMLDivElement>(null);
  const previousCoursePositions = useRef<Map<string, { left: number; top: number }> | null>(null);
  const courseAnimations = useRef(new Map<string, Animation>());

  // Derive complete course list directly from CourseData.ts (Single Source of Truth)
  const allCourses = Object.values(courseData);

  // Auto-scroll to courses if enroll parameter is set
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('enroll') === 'true') {
      setTimeout(() => {
        const coursesSection = document.getElementById('courses');
        if (coursesSection) {
          coursesSection.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  }, []);

  // Dynamic Counts for Sidebar Filters
  const courseTypeOptions = useMemo(() => [
    { name: 'All', value: 'All', count: allCourses.length },
    { name: 'Package Courses', value: 'Comprehensive', count: allCourses.filter(c => c.courseType === 'Comprehensive').length },
    { name: 'Individual Courses', value: 'Individual', count: allCourses.filter(c => c.courseType === 'Individual').length }
  ], [allCourses]);

  const categoryOptions = useMemo(() => [
    { name: 'All', value: 'All', count: allCourses.length },
    { name: 'Makeup Courses', value: 'Makeup', count: allCourses.filter(c => c.category === 'Makeup').length },
    { name: 'Hair Courses', value: 'Hair', count: allCourses.filter(c => c.category === 'Hair').length },
    { name: 'Skin Care Courses', value: 'Skin Care', count: allCourses.filter(c => c.category === 'Skin Care').length },
    { name: 'Nails Courses', value: 'Nails', count: allCourses.filter(c => c.category === 'Nails').length },
    { name: 'Salon Skills Courses', value: 'Salon Skills', count: allCourses.filter(c => c.category === 'Salon Skills').length }
  ], [allCourses]);

  const programLevelOptions = useMemo(() => [
    { name: 'All', value: 'All', count: allCourses.length },
    { name: 'Basic', value: 'Basic', count: allCourses.filter(c => c.programLevel === 'Basic').length },
    { name: 'Advanced', value: 'Advanced', count: allCourses.filter(c => c.programLevel === 'Advanced').length },
    { name: 'Diploma', value: 'Diploma', count: allCourses.filter(c => c.programLevel === 'Diploma').length }
  ], [allCourses]);

  // Filter and Sort Processing
  const filteredCourses = useMemo(() => {
    return allCourses
      .filter((course) => {
        const matchesCourseType = selectedCourseType === 'All' || course.courseType === selectedCourseType;
        const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
        const matchesProgramLevel = selectedProgramLevel === 'All' || course.programLevel === selectedProgramLevel;

        const locationsStr = Array.isArray(course.locations) ? course.locations.join(' ') : (course.location || '');
        const query = searchQuery.toLowerCase().trim();
        const matchesQuery = !query ||
          course.title.toLowerCase().includes(query) ||
          course.topic.toLowerCase().includes(query) ||
          (course.description && course.description.toLowerCase().includes(query)) ||
          (course.category && course.category.toLowerCase().includes(query)) ||
          (course.courseType && course.courseType.toLowerCase().includes(query)) ||
          (course.programLevel && course.programLevel.toLowerCase().includes(query)) ||
          locationsStr.toLowerCase().includes(query);

        return matchesCourseType && matchesCategory && matchesProgramLevel && matchesQuery;
      })
      .sort((a, b) => {
        if (sortBy === 'A to Z') return a.title.localeCompare(b.title);
        if (sortBy === 'Z to A') return b.title.localeCompare(a.title);
        if (sortBy === 'Duration') return parseDurationInDays(a.duration) - parseDurationInDays(b.duration);
        return 0;
      });
  }, [allCourses, searchQuery, selectedCourseType, selectedCategory, selectedProgramLevel, sortBy]);

  const visibleCourses = useMemo(() => filteredCourses.slice(0, visibleCount), [filteredCourses, visibleCount]);

  const captureCoursePositions = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const positions = new Map<string, { left: number; top: number }>();
    courseResultsRef.current?.querySelectorAll<HTMLElement>('[data-course-motion-key]').forEach((element) => {
      const key = element.dataset.courseMotionKey;
      const rect = element.getBoundingClientRect();
      if (key && rect.width && rect.height) {
        positions.set(key, { left: rect.left, top: rect.top });
      }
    });
    previousCoursePositions.current = positions;
  };

  useLayoutEffect(() => {
    const previousPositions = previousCoursePositions.current;
    previousCoursePositions.current = null;
    if (!previousPositions || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    courseResultsRef.current?.querySelectorAll<HTMLElement>('[data-course-motion-key]').forEach((element) => {
      const key = element.dataset.courseMotionKey;
      const previousPosition = key ? previousPositions.get(key) : undefined;
      if (!key || !previousPosition) return;

      const rect = element.getBoundingClientRect();
      const x = previousPosition.left - rect.left;
      const y = previousPosition.top - rect.top;
      if (x === 0 && y === 0) return;

      courseAnimations.current.get(key)?.cancel();
      const animation = element.animate(
        [
          { transform: `translate(${x}px, ${y}px)` },
          { transform: 'translate(0, 0)' },
        ],
        { duration: 220, easing: 'cubic-bezier(0.2, 0.75, 0.25, 1)' }
      );
      courseAnimations.current.set(key, animation);
      animation.onfinish = () => {
        if (courseAnimations.current.get(key) === animation) {
          courseAnimations.current.delete(key);
        }
      };
    });
  }, [visibleCourses]);

  // Reset all filters helper
  const resetFilters = () => {
    setSelectedCourseType('All');
    setSelectedCategory('All');
    setSelectedProgramLevel('All');
    setSearchQuery('');
  };

  const hasActiveFilters = selectedCourseType !== 'All' || selectedCategory !== 'All' || selectedProgramLevel !== 'All' || searchQuery !== '';


  // Why Choose Academy Data
  const whyChoose = [
    {
      icon: <FiBook className="w-8 h-8" />,
      title: "Practical training in a real working salon",
      desc: "Learn on actual clients in our active salon environment"
    },
    {
      icon: <FiUsers className="w-8 h-8" />,
      title: "Small batches for personal attention",
      desc: "Maximum 8-10 students per batch ensuring quality training"
    },
    {
      icon: <FiStar className="w-8 h-8" />,
      title: "Experienced instructor",
      desc: "Learn from 15+ years of industry experience"
    },
    {
      icon: <FiActivity className="w-8 h-8" />,
      title: "Strong focus on hands-on practice",
      desc: "70% practical, 30% theory for skill mastery"
    },
    {
      icon: <FiBriefcase className="w-8 h-8" />,
      title: "Career guidance and job placement support",
      desc: "Help finding employment or starting freelance work"
    },
    {
      icon: <FiCheckCircle className="w-8 h-8" />,
      title: "Professional certification upon completion",
      desc: "Recognized certificates valid across salons"
    }
  ];

  const instructor = {
    name: "Sanu Lama",
    role: "Business Owner & Instructor",
    exp: "15+ years",
    bio: "Specialist in bridal and fashion makeup with international experience.",
    image: imageUrl('sanu1.jpg')
  };

  // Gallery Items
  const galleryItems = [
    { id: 1, image: imageUrl('training1.jpg') },
    { id: 2, image: imageUrl('training2.jpg') },
    { id: 3, image: imageUrl('training3.jpg') },
    { id: 4, image: imageUrl('training4.jpg') },
    { id: 5, image: imageUrl('training5.jpg') },
    { id: 6, image: imageUrl('training7.jpg') },
    { id: 7, image: imageUrl('new1.jpg') },
    { id: 8, image: imageUrl('new2.jpg') }
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-pink-100 selection:text-pink-900">
      <SEO
        title="Beauty & Beautician Training Courses | Sai Beauty Academy"
        description="Enroll in professional beautician courses at Sai Beauty Academy in Simara. Basic & Advanced beauty, HD makeup, bridal hair styling, skincare, nail art, and diploma programs."
        url="https://saibeautyparlour.com.np/courses"
      />
      {/* Header */}
      <NavBar />


      <main>
        {/* ========== HERO SECTION ========== */}
        <section className="relative flex h-[70vh] min-h-[500px] w-full items-center justify-start overflow-hidden bg-stone-900">
          <div className="absolute inset-0 bg-stone-800">
            <img
              src={imageUrl('parlour_frontimg.webp')}
              srcSet={`${imageUrl('parlour_frontimg-mobile.webp')} 768w, ${imageUrl('parlour_frontimg.webp')} 1920w`}
              sizes="100vw"
              alt="Beauty Training Academy"
              className="absolute inset-0 h-full w-full object-cover"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>

          <div className="absolute inset-0 bg-gray-900/50 mix-blend-multiply" />

          <div className="content-container relative z-10">
            <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-7xl">
              Our Courses
            </h1>

            <p className="mb-4 text-lg font-medium text-gray-200 md:text-xl">
              Courses / Sai Beauty Parlour &amp; Training Center
            </p>
          </div>
        </section>

        {/* ========== WHY CHOOSE SECTION ========== */}
        <section className="w-full py-16 bg-white border-b border-gray-100">
          <div className="content-container">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3 text-gray-900">Why Choose Our Beauty Academy</h2>
              <p className="text-gray-600 text-sm font-light max-w-xl mx-auto">Warm, inviting training with a focus on real-world skills and career growth</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {whyChoose.map((item, idx) => (
                <div key={idx} className="p-6 bg-gray-50 rounded-sm border border-gray-200 hover:border-black transition-all">
                  <div className="mb-4 text-gray-900">{item.icon}</div>
                  <h3 className="font-bold text-gray-900 mb-2 text-base">{item.title}</h3>
                  <p className="text-xs text-gray-600 font-light leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ========== COURSES SECTION ========== */}
        <section id="courses" className="w-full py-12 bg-white">
          <div className="content-container">

            {/* TOP BAR / CONTROLS */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">

              {/* Search Bar */}
              <div className="relative flex-1 max-w-xl">
                <input
                  type="text"
                  placeholder="Search by course title, category, skill..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-4 pr-10 py-3 bg-white border border-gray-300 text-sm focus:outline-none focus:border-black placeholder-gray-500"
                />
                <FiSearch className="absolute right-3.5 top-3.5 text-gray-500 w-4 h-4" />
              </div>

              {/* Mobile Filter Toggle & Sort Header Controls */}
              <div className="flex items-center justify-between gap-4">
                {/* Mobile Filter Button (<1024px) */}
                <button
                  onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
                  className="lg:hidden flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <FiFilter className="w-4 h-4" />
                  <span>Filters</span>
                  {hasActiveFilters && (
                    <span className="w-2 h-2 rounded-full bg-pink-600"></span>
                  )}
                </button>

                {/* Sort By Dropdown */}
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-bold text-gray-500 tracking-wider whitespace-nowrap">Sort By</span>
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      if (e.target.value === sortBy) return;
                      captureCoursePositions();
                      setSortBy(e.target.value);
                    }}
                    className="border border-gray-300 px-3 py-2 text-sm bg-white focus:outline-none focus:border-black cursor-pointer"
                  >
                    <option value="A to Z">Course: A to Z</option>
                    <option value="Z to A">Course: Z to A</option>
                    <option value="Duration">Duration</option>
                  </select>
                </div>
              </div>
            </div>

            {/* MAIN CONTENT GRID LAYOUT */}
            <div className="flex flex-col lg:flex-row gap-8 items-start">

              {/* SIDEBAR FILTERS */}
              <aside className={`
                fixed inset-0 z-50 bg-white p-6 overflow-y-auto transition-transform duration-300
                lg:static lg:z-0 lg:px-1 lg:py-0 lg:w-64 lg:block lg:translate-x-0 lg:overflow-visible
                ${mobileFilterOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
              `}>
                {/* Mobile Drawer Close Header */}
                <div className="flex items-center justify-between lg:hidden mb-6 border-b pb-4">
                  <h3 className="text-lg font-bold">Filters</h3>
                  <button onClick={() => setMobileFilterOpen(false)} className="p-1">
                    <FiX className="w-6 h-6" />
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-gray-900">Filters</h3>
                      {hasActiveFilters && (
                        <button
                          onClick={resetFilters}
                          className="text-xs uppercase text-gray-500 hover:text-black font-semibold underline tracking-wider"
                        >
                          Clear All
                        </button>
                      )}
                    </div>

                    {/* Course Type Filter */}
                    <div className="border-t border-gray-200 pt-4 mb-5">
                      <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Course Type</h4>
                      <div className="space-y-2">
                        {courseTypeOptions.map((opt) => (
                          <label
                            key={opt.name}
                            className="flex items-center justify-between text-sm text-gray-700 hover:text-black cursor-pointer py-1"
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="radio"
                                name="courseType"
                                checked={selectedCourseType === opt.value}
                                onChange={() => {
                                  setSelectedCourseType(opt.value);
                                  setMobileFilterOpen(false);
                                }}
                                className="w-4 h-4 shrink-0 border-gray-300 text-black focus:ring-black cursor-pointer"
                              />
                              <span className={selectedCourseType === opt.value ? 'font-bold text-black' : 'font-normal'}>
                                {opt.name}
                              </span>
                            </div>
                            <span className="text-xs text-gray-400 font-light">{opt.count}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Category Filter */}
                    <div className="border-t border-gray-200 pt-4 mb-5">
                      <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Category</h4>
                      <div className="space-y-2">
                        {categoryOptions.map((cat) => (
                          <label
                            key={cat.name}
                            className="flex items-center justify-between text-sm text-gray-700 hover:text-black cursor-pointer py-1"
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="radio"
                                name="category"
                                checked={selectedCategory === cat.value}
                                onChange={() => {
                                  setSelectedCategory(cat.value);
                                  setMobileFilterOpen(false);
                                }}
                                className="w-4 h-4 shrink-0 border-gray-300 text-black focus:ring-black cursor-pointer"
                              />
                              <span className={selectedCategory === cat.value ? 'font-bold text-black' : 'font-normal'}>
                                {cat.name}
                              </span>
                            </div>
                            <span className="text-xs text-gray-400 font-light">{cat.count}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Course Level Filter */}
                    <div className="border-t border-gray-200 pt-4">
                      <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3">Course Level</h4>
                      <div className="space-y-2">
                        {programLevelOptions.map((prog) => (
                          <label
                            key={prog.name}
                            className="flex items-center justify-between text-sm text-gray-700 hover:text-black cursor-pointer py-1"
                          >
                            <div className="flex items-center gap-2.5">
                              <input
                                type="radio"
                                name="programLevel"
                                checked={selectedProgramLevel === prog.value}
                                onChange={() => {
                                  setSelectedProgramLevel(prog.value);
                                  setMobileFilterOpen(false);
                                }}
                                className="w-4 h-4 shrink-0 border-gray-300 text-black focus:ring-black cursor-pointer"
                              />
                              <span className={selectedProgramLevel === prog.value ? 'font-bold text-black' : 'font-normal'}>
                                {prog.name}
                              </span>
                            </div>
                            <span className="text-xs text-gray-400 font-light">{prog.count}</span>
                          </label>
                        ))}
                      </div>
                    </div>


                  </div>
                </div>
              </aside>

              {/* RESULTS CONTAINER */}
              <div ref={courseResultsRef} className="flex-1 w-full">
                {/* Section Header */}
                <div className="mb-6 pb-2 border-b-2 border-black flex items-baseline justify-between">
                  <h2 className="text-3xl font-bold text-gray-900">
                    Results ({filteredCourses.length})
                  </h2>
                </div>

                {filteredCourses.length === 0 ? (
                  <div className="py-16 text-center border border-dashed border-gray-300">
                    <p className="text-gray-500 text-base">No courses matched your search and filter criteria.</p>
                    <button
                      onClick={resetFilters}
                      className="mt-4 px-4 py-2 bg-black text-white text-xs uppercase tracking-wider rounded-lg hover:bg-pink-600 transition-colors"
                    >
                      Reset All Filters
                    </button>
                  </div>
                ) : (
                  <>
                    {/* MOBILE VIEW (<768px): Ref 3 Horizontal Row Design */}
                    <div className="block md:hidden divide-y divide-gray-200 border-t border-b border-gray-200">
                      {visibleCourses.map((course) => (
                        <div key={course.id} data-course-motion-key={`${course.id}-mobile`}>
                          <Link
                            to={`/courses/${course.slug}`}
                            className="py-4 flex items-center gap-4 group cursor-pointer hover:bg-gray-50 transition-colors"
                          >
                            {/* Left Square Thumbnail */}
                            <div className="w-20 h-20 flex-shrink-0 overflow-hidden bg-gray-100">
                              <img
                                src={course.image}
                                alt={course.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>

                            {/* Center Metadata */}
                            <div className="flex-1 min-w-0 pr-2">
                              <h3 className="text-base font-bold text-gray-900 truncate mb-1">
                                {course.title}
                              </h3>
                              <p className="text-xs text-gray-700 line-clamp-2 leading-relaxed">
                                <span className="font-semibold">Topic:</span> {course.topic}<br />
                                <span className="font-semibold">Location:</span> {Array.isArray(course.locations) ? course.locations.join(", ") : (course.location || "Academy")}
                              </p>
                            </div>

                            {/* Right Arrow Icon */}
                            <div className="text-gray-400 group-hover:text-black group-hover:translate-x-1 transition-all pr-2">
                              <FiChevronRight className="w-5 h-5" />
                            </div>
                          </Link>
                        </div>
                      ))}
                    </div>

                    {/* TABLET AND DESKTOP VIEW (≥768px): Responsive Card Grid */}
                    <div className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {visibleCourses.map((course) => (
                        <div
                          key={course.id}
                          data-course-motion-key={`${course.id}-desktop`}
                          className="relative group bg-black aspect-[3/4] overflow-hidden rounded-sm flex flex-col justify-end p-6 text-white border border-gray-200"
                        >
                          {/* Background Image */}
                          <img
                            src={course.image}
                            alt={course.title}
                            className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:opacity-95 group-hover:scale-105 transition-all duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/20"></div>

                          {/* Content Details Overlay */}
                          <div className="relative z-10 space-y-2">
                            <div className="text-[12px] text-gray-200 leading-relaxed font-light">
                              <p><span className="font-normal text-gray-300">Topic:</span> {course.topic}</p>
                              <p className="line-clamp-2"><span className="font-normal text-gray-300">Location:</span> {Array.isArray(course.locations) ? course.locations.join(", ") : (course.location || "Academy")}</p>
                              <p><span className="font-normal text-gray-300">Duration:</span> {course.duration}</p>
                            </div>

                            <h3 className="text-xl font-bold text-white tracking-wide leading-tight pt-1">
                              {course.title}
                            </h3>

                            {/* CTA Button */}
                            <Link
                              to={`/courses/${course.slug}`}
                              className="w-full mt-3 py-3 bg-[#2d2d2d] hover:bg-black text-white font-semibold text-xs uppercase tracking-widest rounded-lg transition-all border border-gray-700 hover:border-white flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <span>Learn More</span>
                              <span>&rarr;</span>
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* SHOW MORE / SHOW LESS BUTTON */}
                    {filteredCourses.length > 9 && (
                      <div className="mt-12 text-center">
                        {visibleCount < filteredCourses.length ? (
                          <button
                            onClick={() => setVisibleCount(filteredCourses.length)}
                            className="px-8 py-3.5 bg-black text-white text-xs font-bold uppercase tracking-widest rounded-lg border border-black hover:bg-pink-600 hover:border-pink-600 transition-all cursor-pointer shadow-md"
                          >
                            Show More Courses ({filteredCourses.length - visibleCount} Remaining)
                          </button>
                        ) : (
                          <button
                            onClick={() => setVisibleCount(9)}
                            className="px-8 py-3.5 border border-black text-black text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-black hover:text-white transition-all cursor-pointer"
                          >
                            Show Less
                          </button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </section>


        {/* ========== MEET INSTRUCTOR SECTION ========== */}
        <section className="w-full py-20 bg-gray-50">
          <div className="content-container">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3 text-gray-900">Meet Your Instructor</h2>
              <p className="text-gray-600 text-sm font-light">Learn directly from business owner Sanu Lama</p>
            </div>

            <div className="mx-auto max-w-md">
              <div className="bg-white border border-gray-200 rounded-sm overflow-hidden">
                <div className="h-64 overflow-hidden bg-gray-200">
                  <img
                    src={instructor.image}
                    alt={instructor.name}
                    className="w-full h-full object-cover"
                    width="400"
                    height="256"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-1">{instructor.name}</h3>
                  <p className="text-xs text-pink-600 font-bold mb-1 uppercase tracking-wider">{instructor.role}</p>
                  <p className="text-xs text-gray-500 font-light mb-3">Experience: {instructor.exp}</p>
                  <p className="text-xs text-gray-700 font-light leading-relaxed">{instructor.bio}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ========== GALLERY SECTION ========== */}
        <section className="w-full py-20 bg-white border-t border-b border-gray-100">
          <div className="content-container">
            <div className="text-center mb-12">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold mb-3 text-gray-900">Gallery – Training in Action</h2>
              <p className="text-gray-600 text-sm font-light">Real moments from our training sessions and student achievements</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {galleryItems.map((item) => (
                <div key={item.id} className="aspect-square bg-gray-200 overflow-hidden group cursor-pointer">
                  <img
                    src={item.image}
                    alt={`Training moment ${item.id}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    width="300"
                    height="300"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>


      </main>

      <Footer />
    </div>
  );
};

export default CoursePage;