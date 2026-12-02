import { useEffect, useRef, useState } from "react";
import InnovationImg from "./assets/Innovation_img.jpg";
import DesignImg from "./assets/about_design.jpg";
import SafetyImg from "./assets/about_safety.jpg";
import SustainImg from "./assets/about_sustainability.jpg";
import "./About.scss";

const items = [
  {
    en: "INNOVATION",
    ko: "혁신",
    lines: ["1973년부터 축적된", "정교한 엔지니어링,", "미래의 기술이 되다."],
    image: InnovationImg,
    alt: "폭스바겐의 혁신적인 기술",
    position: "75% center",
  },
  {
    en: "DESIGN",
    ko: "디자인",
    lines: ["한 눈에 알아볼 수 있는", "실루엣, 시간이 지나도", "변하지 않는", "폭스바겐만의 디자인"],
    image: DesignImg,
    alt: "빛나는 선으로 그린 폭스바겐 전기 SUV의 실루엣",
    position: "center",
  },
  {
    en: "SAFETY",
    ko: "안전",
    lines: ["운전자부터 보행자까지,", "도로 위의 모든 순간을", "생각한 폭스바겐의", "안전 기술"],
    image: SafetyImg,
    alt: "보호막과 감지 신호에 둘러싸인 폭스바겐 전기 SUV",
    position: "center",
  },
  {
    en: "SUSTAINABILITY",
    ko: "지속 가능성",
    lines: ["전동화로 넓혀가는", "새로운 선택,", "오늘의 이동을 바꾸고", "내일의 길을 준비하다."],
    image: SustainImg,
    alt: "충전기와 풍력 발전기, 지구 사이의 폭스바겐 전기 SUV",
    position: "center",
  },
];

const lastIndex = items.length - 1;
const ordinal = (n) => (n === 1 ? "ST" : n === 2 ? "ND" : n === 3 ? "RD" : "TH");
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// 다음 항목으로 넘어가는 데 쓰는 스크롤 거리 (화면 높이 대비)
const SEGMENT = 0.8;
// 고정되지 않을 때(화면에 다 안 들어갈 때) 자동으로 넘기는 간격
const AUTO_DELAY = 4500;

export default function About() {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const pinRef = useRef(null);
  const stickyRef = useRef(null);
  const layerRefs = useRef([]);
  const geo = useRef({ segment: 0, top: 0 });

  // 스크롤에 따라 화면에 고정된 채로 다음 이미지가 아래에서 올라오며 덮는다 (참고: 고정 스크롤 전환)
  useEffect(() => {
    const pin = pinRef.current;
    const sticky = stickyRef.current;
    let frame = 0;

    const layout = () => {
      // 화면에 실제로 보이는 높이 (모바일 주소창 등을 뺀 값)
      const viewH = document.documentElement.clientHeight;
      const h = sticky.offsetHeight;
      const canPin = h <= viewH;
      setPinned(canPin);

      const section = pin.parentElement;
      if (!canPin) {
        pin.style.height = "";
        sticky.style.top = "";
        section.style.paddingBottom = "";
        return;
      }

      const segment = Math.round(viewH * SEGMENT);
      const top = Math.max(0, Math.round((viewH - h) / 2));
      geo.current = { segment, top };
      pin.style.height = `${h + lastIndex * segment}px`;
      sticky.style.top = `${top}px`;
      // 고정이 풀린 뒤 카드 아래 검은 여백 = 고정 중에 보이던 아래 여백
      // (원래 아래 여백을 그대로 두면 고정이 풀리면서 검은 배경이 아래로 늘어나 보였다)
      section.style.paddingBottom = `${Math.max(0, viewH - top - h)}px`;
      update();
    };

    const update = () => {
      frame = 0;
      const { segment, top } = geo.current;
      if (!segment) return;

      // 스크롤은 "몇 번째 항목인지"만 정한다. 사진·숫자·문구는 그 순간 같은 시간(0.8s)으로 함께 바뀐다
      const progress = clamp((top - pin.getBoundingClientRect().top) / segment, 0, lastIndex);
      setActive(Math.round(progress));
    };

    const onScroll = () => {
      if (!frame && geo.current.segment) frame = requestAnimationFrame(update);
    };

    layout();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", layout);
    // 글꼴·이미지가 늦게 적용되어 카드 높이가 바뀌어도 위치·여백을 다시 맞춘다
    const observer = new ResizeObserver(layout);
    observer.observe(sticky);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", layout);
      geo.current = { segment: 0, top: 0 };
    };
  }, []);

  // 현재 항목까지의 사진은 올라와 있고, 그 뒤는 아래에 숨어 있다
  useEffect(() => {
    layerRefs.current.forEach((layer, index) => {
      if (index > 0 && layer) layer.style.setProperty("--reveal", index <= active ? 1 : 0);
    });
  }, [active]);

  // 고정되지 않을 때(화면에 다 안 들어갈 때)는 자동으로 넘긴다
  useEffect(() => {
    if (pinned || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setActive((active + 1) % items.length), AUTO_DELAY);
    return () => clearTimeout(timer);
  }, [pinned, active]);

  // 점/번호를 누르면 해당 항목으로: 고정 중이면 그 위치로 스크롤
  const goTo = (index) => {
    if (!pinned) {
      setActive(index);
      return;
    }
    const { segment, top } = geo.current;
    const pinTop = pinRef.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: pinTop - top + index * segment + 2, behavior: "smooth" });
  };

  const current = items[active];

  return (
    <section className={`about ${pinned ? "about--pinned" : ""}`} aria-label="폭스바겐이 지켜온 가치">
      <div className="about__pin" ref={pinRef}>
        <div className="about__sticky" ref={stickyRef}>
          <div className="grid-container about__container d-flex">
            <div className="about__intro d-flex flex-column align-center justify-between">
              <div className="about__intro-text d-flex flex-column">
                <p className="about__eyebrow lh-100">WHO WE ARE</p>
                <h2 className="about__title lh-100">폭스바겐은</h2>
              </div>

              <div className="about__descriptions" aria-live="polite">
                {items.map((item, index) => (
                  <p
                    key={item.en}
                    className={`about__description lh-150 ${index === active ? "is-active" : ""}`}
                    aria-hidden={index !== active}
                  >
                    {item.lines.map((line) => (
                      <span key={line}>{line}</span>
                    ))}
                  </p>
                ))}
              </div>

              <div className="about__dots tablet-only d-flex align-center">
                {items.map((item, index) => (
                  <button
                    key={item.en}
                    type="button"
                    className={`about__dot ${index === active ? "about__dot--active" : ""}`}
                    aria-label={`${item.ko} 보기`}
                    aria-current={index === active}
                    onClick={() => goTo(index)}
                  />
                ))}
              </div>

              <div className="about__pagination desktop-only d-flex align-center" aria-label={`${items.length}개 중 ${active + 1}번째: ${current.ko}`}>
                <span className="about__current lh-100" key={active}>
                  {active + 1}
                </span>

                <div className="about__page-info" aria-hidden="true">
                  <span className="about__ordinal lh-100">{ordinal(active + 1)}</span>
                  <span className="about__line" />
                  <span className="about__total lh-100">{items.length}</span>
                </div>
              </div>
            </div>

            <div className="about__visual">
              {items.map((item, index) => (
                <div
                  key={item.en}
                  className="about__layer"
                  ref={(el) => (layerRefs.current[index] = el)}
                  style={{ zIndex: index + 1, "--len": item.en.length }}
                  aria-hidden={index !== active}
                >
                  <img
                    src={item.image}
                    alt={item.alt}
                    className="about__visual-img"
                    style={{ objectPosition: item.position }}
                  />

                  <div className="about__visual-text d-flex flex-column align-center">
                    <h3 className="about__visual-title lh-100">{item.en}</h3>
                    <p className="about__visual-label lh-100">{item.ko}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
