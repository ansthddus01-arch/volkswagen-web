import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import MainVisual from "./assets/Main_hero_img.jpg";
import MainVisualMobile from "./assets/Main_hero_img_mobile.png";
import AboutVisual from "./assets/hero_02_about.jpg";
import LineUpVisual from "./assets/hero_03_lineup.jpg";
import YourOwnVisual from "./assets/hero_04_yourown.jpg";
import NewsVisual from "./assets/hero_05_news.jpg";
import "./Hero.scss";

// 아래 인디케이터 순서 = 슬라이드 순서
const slides = [
  {
    label: "ID.5",
    title: ["For every drive,", "every life"],
    desc: ["모든 일상 위에,", "더 정제된 드라이빙"],
    image: MainVisual,
    mobileImage: MainVisualMobile,
    alt: "Volkswagen ID.5",
    link: "/id5",
  },
  {
    label: "About us",
    title: ["Built on heritage,", "driven by tomorrow"],
    desc: ["오랜 시간이 쌓아온 기술로,", "다음 세대의 이동을 준비하다."],
    image: AboutVisual,
    alt: "로봇 팔이 폭스바겐 차체를 조립하는 생산 라인",
    position: "68% center",
  },
  {
    label: "Model Line Up",
    title: ["Find your next", "Volkswagen"],
    desc: ["서로 다른 라이프스타일,", "당신에게 맞는 드라이빙을 발견하다."],
    image: LineUpVisual,
    alt: "어두운 전시장에 나란히 선 폭스바겐 SUV 라인업",
    position: "62% center",
  },
  {
    label: "Your Own Best",
    title: ["Make it yours,", "make it distinct"],
    desc: ["컬러부터 디테일까지,", "나의 취향으로 완성하는 드라이빙"],
    image: YourOwnVisual,
    alt: "블루 컬러 폭스바겐 ID.4와 다른 컬러의 차량들",
    position: "65% center",
  },
  {
    label: "Brand News",
    title: ["Discover", "what's next"],
    desc: ["새로운 변화와 이야기,", "폭스바겐 지금을 만나보다."],
    image: NewsVisual,
    alt: "붉은 조명 아래의 폭스바겐 골프 GTI",
    position: "72% center",
  },
];

export default function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // 자동 넘김은 인디케이터 막대 애니메이션이 끝날 때 한다 (Hero.scss $slide-hold).
  // 그래서 마우스를 올려 막대가 멈추면 넘김도 같이 멈추고, 동작 줄이기 설정이면 막대가 없어 자동으로 넘기지 않는다.
  const next = () => setActive((index) => (index + 1) % slides.length);
  const prev = () => setActive((index) => (index - 1 + slides.length) % slides.length);

  // 마우스로 끌거나 손가락으로 밀어서 넘기기: 왼쪽으로 밀면 다음, 오른쪽으로 밀면 이전
  const drag = useRef({ x: 0, y: 0, id: null, moved: false });
  const SWIPE = 50;

  const onPointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.target.closest(".hero__indicator, .hero__actions")) return;
    drag.current = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false };
  };

  const onPointerUp = (event) => {
    const start = drag.current;
    if (start.id !== event.pointerId) return;
    drag.current.id = null;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    // 세로 스크롤 동작은 넘기기로 보지 않는다
    if (Math.abs(dx) < SWIPE || Math.abs(dx) < Math.abs(dy)) return;

    drag.current.moved = true;
    if (dx < 0) next();
    else prev();
  };

  // 끌어서 넘긴 직후의 클릭은 막는다 (01번 사진의 ID.5 링크로 이동하지 않게)
  const onClickCapture = (event) => {
    if (!drag.current.moved) return;
    drag.current.moved = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <section
      className={`hero ${paused ? "hero--paused" : ""}`}
      aria-roledescription="carousel"
      aria-label="폭스바겐 주요 소식"
      // 마우스를 올렸을 때만 멈춤 (터치 기기에서 한 번 누르면 계속 멈춰 있는 일이 없게)
      onPointerEnter={(event) => event.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && setPaused(false)}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => (drag.current.id = null)}
      onClickCapture={onClickCapture}
    >
      <div className="hero__slides">
        {slides.map((slide, index) => {
          const picture = (
            <picture>
              {slide.mobileImage && <source media="(max-width: 600px)" srcSet={slide.mobileImage} />}
              <img
                src={slide.image}
                alt={slide.alt}
                className="hero__image"
                draggable={false}
                style={slide.position ? { objectPosition: slide.position } : undefined}
                fetchPriority={index === 0 ? "high" : undefined}
                loading={index === 0 ? "eager" : "lazy"}
              />
            </picture>
          );

          return (
            <div
              key={slide.label}
              className={`hero__slide ${index === active ? "hero__slide--active" : ""}`}
              aria-hidden={index !== active}
              aria-roledescription="slide"
              aria-label={`${index + 1} / ${slides.length}`}
            >
              {slide.link ? (
                <Link
                  to={slide.link}
                  className="hero__link"
                  tabIndex={index === active ? 0 : -1}
                  aria-label="ID.5 상세 페이지로 이동"
                  // 마우스로 끌 때 브라우저가 링크 자체를 끌어 옮기지 않게 (그래야 끌어서 넘기기가 됨)
                  draggable={false}
                >
                  {picture}
                </Link>
              ) : (
                picture
              )}
            </div>
          );
        })}
      </div>

      <div className="container hero__content">
        <div className="grid">
          <div className="hero__texts">
            {slides.map((slide, index) => {
              const Title = index === 0 ? "h1" : "h2";
              return (
                <div
                  key={slide.label}
                  className={`hero__text d-flex flex-column ${index === active ? "hero__text--active" : ""}`}
                  aria-hidden={index !== active}
                  style={index > 0 ? { "--fit": Math.max(...slide.title.map((line) => line.length)) * 0.64 } : undefined}
                >
                  <Title className="lh-125">
                    {slide.title[0]}
                    <br />
                    {slide.title[1]}
                  </Title>

                  <p className="lh-125">
                    {slide.desc[0]}
                    <br />
                    {slide.desc[1]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="hero__actions tablet-only d-flex align-center">
        <a href="#" className="hero__button hero__button--fill d-flex align-center justify-center lh-100">
          더 알아보기
        </a>
        <a href="#" className="hero__button d-flex align-center justify-center lh-100">
          이벤트 보기
        </a>
      </div>

      <ul className="hero__indicator d-flex">
        {slides.map((slide, index) => (
          <li key={slide.label} className={`hero__indicator-item ${index === active ? "hero__indicator-item--active" : ""}`}>
            <button
              type="button"
              className="hero__indicator-button lh-100"
              aria-label={`${index + 1}번 슬라이드: ${slide.label}`}
              aria-current={index === active}
              onClick={() => setActive(index)}
            >
              {slide.label}
              {/* 지금 장에 머무는 시간만큼 차오르는 막대 (key로 장이 바뀔 때마다 처음부터) */}
              {index === active && (
                <span className="hero__indicator-fill" key={active} aria-hidden="true" onAnimationEnd={next} />
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
