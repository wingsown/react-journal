import { useEffect, useState, useRef } from "react"
import Lightbox from "yet-another-react-lightbox"
import "yet-another-react-lightbox/styles.css"
import { getGalleryImages } from "../utils/getGalleryImages"
import "../assets/css/Photos.css"
import icon4 from "../assets/icons/Icon_4.png"
import { useNavigate, useLocation } from "react-router-dom"

const ALL_YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018]
const FILM_YEARS = [2023] // Update based on actual folder availability

const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5)
}

const Photos = () => {
  const [images, setImages] = useState<string[]>([])
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [lightboxIndex, setLightboxIndex] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const [loading, setLoading] = useState(true)
  const filterContainerRef = useRef<HTMLDivElement>(null)
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set())
  const [totalImages, setTotalImages] = useState(0)
  
  const navigate = useNavigate()
  const location = useLocation()

  const getFiltersFromPath = () => {
    const path = location.pathname
    
    const film = path.startsWith("/film")
    const yearMatch = path.match(/(?:photos|film)-(\d{4})/)

    return {
      filmMode: film,
      selectedYear: yearMatch ? Number(yearMatch[1]) : "all" as number | "all"
    }
  }

  const initialFilters = getFiltersFromPath()

  const [selectedYear, setSelectedYear] = useState<number | "all">(initialFilters.selectedYear)
  const [filmMode, setFilmMode] = useState(initialFilters.filmMode)

  const updateFilters = (year: number | "all", isFilm: boolean) => {
    setSelectedYear(year)
    setFilmMode(isFilm)

    const base = isFilm ? "film" : "photos"
    const path = year === "all" ? `/${base}` : `/${base}-${year}`

    navigate(path)
  }
  useEffect(() => {
    const sourceYears =
      selectedYear === "all"
        ? filmMode
          ? FILM_YEARS
          : ALL_YEARS
        : [selectedYear]

    setLoading(true)
    setLoadedImages(new Set()) // Reset loaded images
    getGalleryImages(sourceYears, 100, filmMode ? "Film" : "Photos").then(
      (fetchedImages) => {
        const shuffled = shuffleArray(fetchedImages)
        setImages(shuffled)
        setTotalImages(shuffled.length)
        if (shuffled.length === 0) {
          setLoading(false)
        }
      }
    )
  }, [selectedYear, filmMode])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        filterContainerRef.current &&
        !filterContainerRef.current.contains(e.target as Node)
      ) {
        setShowFilters(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const yearList = filmMode ? FILM_YEARS : ALL_YEARS

  // useEffect(() => {
  //   setSelectedYear("all")
  // }, [filmMode])

  useEffect(() => {
    if (loading) {
      const timeout = setTimeout(() => setLoading(false), 3500)
      return () => clearTimeout(timeout)
    }
  }, [loading])

  useEffect(() => {
    const filters = getFiltersFromPath()

    setSelectedYear(filters.selectedYear)
    setFilmMode(filters.filmMode)
  }, [location.pathname])

  return (
    <section className="photos-section">
      <div ref={filterContainerRef}>
        <div
          className={`filter-container ${showFilters ? "open" : ""}`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <div className="filter-icon">
            <i className="uil uil-filter"></i>
          </div>

          <div className={`filter-dropdown ${showFilters ? "visible" : ""}`}>
            <div
              onClick={(e) => {
                e.stopPropagation()
                updateFilters("all", filmMode)
                setShowFilters(false)
              }}
              className={`filter-item ${
                selectedYear === "all" ? "active" : ""
              }`}
            >
              All
            </div>
            {yearList.map((year) => (
              <div
                key={year}
                onClick={(e) => {
                  e.stopPropagation()
                  updateFilters(year, filmMode)
                  setShowFilters(false)
                }}
                className={`filter-item ${
                  selectedYear === year ? "active" : ""
                }`}
              >
                {year}
              </div>
            ))}
          </div>
        </div>

        <div
          onClick={() => updateFilters("all", !filmMode)}
          className={`film-toggle-icon ${filmMode ? "active" : ""}`}
        >
          {filmMode ? "📷" : "🎞️"}
        </div>
      </div>

      {loading ? (
        <div className="preloader-content">
          <img src={icon4} className="loading-icon" alt="Loading..." />
        </div>
      ) : images.length === 0 ? (
        <div className="photos-unavailable">
          <p
            style={{ textAlign: "center", padding: "2rem", fontSize: "1.2rem" }}
          >
            📸 Oops, I maxed out my photo bandwidth for now 😅
            <br />
            Images will be back online this August. Stay tuned!
          </p>
        </div>
      ) : (
        <div className={`masonry-gallery ${!loading ? "gallery-loaded" : ""}`}>
          {images.map((img, index) => (
            <img
              key={img}
              src={img}
              alt={`Photo ${index + 1}`}
              className={`masonry-photo ${
                loadedImages.has(img) ? "loaded" : ""
              } ${filmMode ? "film-frame" : ""}`}
              loading="lazy"
              onLoad={() => {
                setLoadedImages((prev) => {
                  const updated = new Set(prev).add(img)
                  if (updated.size === totalImages) setLoading(false)
                  return updated
                })
              }}
              onError={() => {
                setImages((prev) => prev.filter((i) => i !== img))
              }}
              onClick={() => {
                setLightboxIndex(index)
                setLightboxOpen(true)
              }}
            />
          ))}
        </div>
      )}

      {lightboxOpen && (
        <Lightbox
          open={lightboxOpen}
          close={() => setLightboxOpen(false)}
          slides={images.map((src) => ({ src }))}
          index={lightboxIndex}
          on={{ view: ({ index }) => setLightboxIndex(index) }}
        />
      )}
    </section>
  )
}

export default Photos
