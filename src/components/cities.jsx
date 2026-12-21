import { useState, useEffect, useRef, useCallback } from "react";
import "./cities.css";

import defaultPhotos from "./photos.json";

const staticPhotos = [
    { src: "/images/about.jpg", caption: "Our Events" },
    { src: "/images/noble rain.webp", caption: "Noble Rain" },
    { src: "/images/background image.jpg", caption: "Live Experiences" },
    { src: "/images/audi.jpg", caption: "Brand Partnerships" },
    { src: "/images/lays.jpg", caption: "Sponsor Moments" },
    { src: "/images/adidas.png", caption: "Adidas Collab" },
    { src: "/images/puma.png", caption: "Puma Collab" },
    { src: "/images/zara.png", caption: "Zara Collab" },
    { src: "/images/mcd.png", caption: "McD Collab" },
];

const photos = defaultPhotos && defaultPhotos.length > 0 ? defaultPhotos : staticPhotos;

function Cities() {
    const [current, setCurrent] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const autoPlayRef = useRef(null);
    const thumbsRef = useRef(null);

    const goTo = useCallback((index) => {
        if (isTransitioning) return;
        setIsTransitioning(true);
        setCurrent((index + photos.length) % photos.length);
        setTimeout(() => setIsTransitioning(false), 200);
    }, [isTransitioning]);

    const prev = () => goTo(current - 1);
    const next = () => goTo(current + 1);

    useEffect(() => {
        autoPlayRef.current = setInterval(() => {
            goTo(current + 1);
        }, 3500);
        return () => clearInterval(autoPlayRef.current);
    }, [current, goTo]);

    useEffect(() => {
        if (thumbsRef.current) {
            const activeThumb = thumbsRef.current.querySelector(".active-thumb");
            if (activeThumb) {
                const container = thumbsRef.current;
                const thumbLeft = activeThumb.offsetLeft;
                const thumbWidth = activeThumb.offsetWidth;
                const containerWidth = container.offsetWidth;
                const scrollTarget = thumbLeft - containerWidth / 2 + thumbWidth / 2;
                container.scrollTo({ left: scrollTarget, behavior: "smooth" });
            }
        }
    }, [current]);

    return (
        <section className="gallery-section">
            <h2>Photo Gallery</h2>
            <p className="gallery-subtitle">
                A glimpse into our world of unforgettable events & collaborations.
            </p>

            <div className="carousel-wrapper">
                {/* Main Image */}
                <div className="carousel-main">
                    <img
                        src={photos[current].src}
                        alt={photos[current].caption}
                        className={`carousel-img ${isTransitioning ? "fade" : ""}`}
                    />

                    {/* Arrows */}
                    <button className="carousel-btn prev" onClick={prev}>&#8249;</button>
                    <button className="carousel-btn next" onClick={next}>&#8250;</button>
                </div>

                {/* Dot indicators */}
                {photos.length <= 15 && (
                    <div className="carousel-dots">
                        {photos.map((_, i) => (
                            <span
                                key={i}
                                className={`dot ${i === current ? "active" : ""}`}
                                onClick={() => goTo(i)}
                            />
                        ))}
                    </div>
                )}

                {/* Thumbnail strip */}
                <div className="carousel-thumbs" ref={thumbsRef}>
                    {photos.map((photo, i) => (
                        <div
                            key={i}
                            className={`thumb ${i === current ? "active-thumb" : ""}`}
                            onClick={() => goTo(i)}
                        >
                            <img src={photo.src} alt={photo.caption} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default Cities;